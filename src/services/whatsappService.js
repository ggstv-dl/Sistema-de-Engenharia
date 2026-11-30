const prisma = require("../lib/prisma");
const ErroHttp = require("../lib/erroHttp");
const { moeda } = require("../lib/exportacao");
function configuracao() {
  return {
    pronto: !!(
      process.env.WHATSAPP_TOKEN &&
      /^\d+$/.test(process.env.WHATSAPP_PHONE_ID || "") &&
      /^v\d+\.\d+$/.test(process.env.WHATSAPP_API_VERSION || "") &&
      process.env.WHATSAPP_TEMPLATE_NAME
    ),
    webhook: !!(
      process.env.WHATSAPP_APP_SECRET && process.env.WHATSAPP_VERIFY_TOKEN
    ),
    template: process.env.WHATSAPP_TEMPLATE_NAME || null,
  };
}
function telefone(v) {
  const n = String(v || "").replace(/\D/g, "");
  if (/^\d{10,11}$/.test(n)) return "55" + n;
  if (/^55\d{10,11}$/.test(n)) return n;
  throw new ErroHttp(
    400,
    "O cliente precisa ter um telefone brasileiro válido.",
  );
}
const publico = {
  id: true,
  orcamentoId: true,
  destinatario: true,
  revisao: true,
  status: true,
  erro: true,
  criadoEm: true,
  atualizadoEm: true,
};
async function enviar(orcamentoId, chave, revisao, engenheiroId) {
  if (typeof chave !== "string" || !/^[a-zA-Z0-9-]{16,100}$/.test(chave))
    throw new ErroHttp(400, "Informe uma chave de envio válida.");
  const anterior = await prisma.whatsappEnvio.findUnique({
    where: { engenheiroId_chave: { engenheiroId, chave } },
    select: { ...publico, mensagem: true },
  });
  if (anterior) {
    if (anterior.orcamentoId !== orcamentoId || anterior.revisao !== revisao)
      throw new ErroHttp(409, "Esta chave pertence a outro envio.");
    const { mensagem, ...dados } = anterior;
    return dados;
  }
  if (!configuracao().pronto)
    throw new ErroHttp(
      503,
      "A integração de mensagens ainda não foi configurada pelo responsável pelo sistema.",
    );
  const o = await require("./orcamentosService").obter(
    orcamentoId,
    engenheiroId,
  );
  if (o.revisao !== revisao)
    throw new ErroHttp(
      409,
      "O orçamento foi alterado. Abra novamente antes de enviar.",
    );
  const destinatario = telefone(o.projeto.cliente.telefone);
  const parametros = [
    o.projeto.cliente.nome,
    o.nome,
    o.projeto.titulo,
    moeda(o.valor),
  ];
  const mensagem = parametros.join(" | ");
  const envio = await prisma.$transaction(async (db) => {
    await db.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${engenheiroId + chave}))`;
    const anterior = await db.whatsappEnvio.findUnique({
      where: { engenheiroId_chave: { engenheiroId, chave } },
    });
    if (anterior) return { novo: false, envio: anterior };
    return {
      novo: true,
      envio: await db.whatsappEnvio.create({
        data: {
          engenheiroId,
          orcamentoId: o.id,
          chave,
          destinatario,
          mensagem,
          revisao: o.revisao,
        },
      }),
    };
  });
  if (!envio.novo)
    return prisma.whatsappEnvio.findUnique({
      where: { id: envio.envio.id },
      select: publico,
    });
  let response;
  try {
    response = await fetch(
      `https://graph.facebook.com/${process.env.WHATSAPP_API_VERSION}/${process.env.WHATSAPP_PHONE_ID}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`,
          "Content-Type": "application/json",
        },
        signal: AbortSignal.timeout(20000),
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: destinatario,
          type: "template",
          template: {
            name: process.env.WHATSAPP_TEMPLATE_NAME,
            language: { code: process.env.WHATSAPP_TEMPLATE_LANG || "pt_BR" },
            components: [
              {
                type: "body",
                parameters: parametros.map((text) => ({ type: "text", text })),
              },
            ],
          },
        }),
      },
    );
  } catch {
    return prisma.whatsappEnvio.update({
      where: { id: envio.envio.id },
      data: {
        status: "incerto",
        erro: "Sem confirmação do provedor. Confira o WhatsApp antes de iniciar outro envio.",
      },
      select: publico,
    });
  }
  let dados;
  try {
    dados = await response.json();
  } catch {
    dados = {};
  }
  if (!response.ok || !dados.messages?.[0]?.id) {
    return prisma.whatsappEnvio.update({
      where: { id: envio.envio.id },
      data: {
        status: response.status >= 500 ? "incerto" : "falhou",
        erro:
          response.status >= 500
            ? "O provedor não confirmou o envio. Confira antes de reenviar."
            : `Envio recusado pelo provedor (código ${Number(dados.error?.code) || response.status}). Confira o modelo aprovado, destinatário e permissões.`,
      },
      select: publico,
    });
  }
  const provedorId = dados.messages[0].id;
  return prisma.$transaction(async (db) => {
    await db.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${provedorId}))`;
    const evento = await db.whatsappEvento.findUnique({
      where: { id: provedorId },
    });
    return db.whatsappEnvio.update({
      where: { id: envio.envio.id },
      data: {
        provedorId,
        status: evento?.status || "aceito",
        erro: evento?.erro || null,
      },
      select: publico,
    });
  });
}
const pesos = { aceito: 0, sent: 1, delivered: 2, read: 3, failed: 1 };
async function evento(status) {
  if (
    typeof status.id !== "string" ||
    status.id.length > 300 ||
    !["sent", "delivered", "read", "failed"].includes(status.status) ||
    !/^\d{1,15}$/.test(String(status.timestamp))
  )
    return;
  await prisma.$transaction(async (db) => {
    await db.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${status.id}))`;
    const antigo = await db.whatsappEvento.findUnique({
      where: { id: status.id },
    });
    if (
      antigo &&
      (pesos[antigo.status] > pesos[status.status] ||
        antigo.timestamp > BigInt(status.timestamp))
    )
      return;
    const erro =
      status.status === "failed"
        ? `Falha de entrega (código ${Number(status.errors?.[0]?.code) || "não informado"}).`
        : null;
    await db.whatsappEvento.upsert({
      where: { id: status.id },
      create: {
        id: status.id,
        status: status.status,
        timestamp: BigInt(status.timestamp),
        erro,
      },
      update: {
        status: status.status,
        timestamp: BigInt(status.timestamp),
        erro,
      },
    });
    await db.whatsappEnvio.updateMany({
      where: { provedorId: status.id },
      data: { status: status.status, erro },
    });
  });
}
async function listar(engenheiroId, orcamentoId) {
  return prisma.whatsappEnvio.findMany({
    where: { engenheiroId, ...(orcamentoId ? { orcamentoId } : {}) },
    select: publico,
    orderBy: { criadoEm: "desc" },
    take: 100,
  });
}
module.exports = { configuracao, enviar, evento, listar };

async function revisar(id, engenheiroId) {
  const r = await prisma.whatsappEnvio.updateMany({
    where: {
      id,
      engenheiroId,
      OR: [
        { status: "incerto" },
        {
          status: "processando",
          criadoEm: { lt: new Date(Date.now() - 60000) },
        },
      ],
    },
    data: {
      status: "revisado",
      erro: "O usuário informou que conferiu o WhatsApp e que a mensagem não foi enviada.",
    },
  });
  if (!r.count)
    throw new ErroHttp(
      409,
      "Este envio não pode ser liberado agora. Atualize as entregas ou aguarde um minuto.",
    );
  return prisma.whatsappEnvio.findFirst({
    where: { id, engenheiroId },
    select: publico,
  });
}
module.exports.revisar = revisar;
