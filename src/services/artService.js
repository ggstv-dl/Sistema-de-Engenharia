const prisma = require("../lib/prisma");
const ErroHttp = require("../lib/erroHttp");
const { parametros } = require("../lib/listagem");
const statusPermitidos = [
  "rascunho",
  "protocolada",
  "registrada",
  "baixada",
  "cancelada",
];
const include = {
  projeto: {
    select: {
      id: true,
      titulo: true,
      localizacao: true,
      cliente: { select: { nome: true, email: true, telefone: true } },
    },
  },
  engenheiro: { select: { nome: true } },
  anexo: { select: { id: true, nome: true, caminho: true } },
};
function texto(v, nome, max, min = 1) {
  if (typeof v !== "string" || v.trim().length < min || v.trim().length > max)
    throw new ErroHttp(400, `${nome}: use entre ${min} e ${max} caracteres.`);
  return v.trim();
}
function data(v, nome) {
  if (typeof v !== "string" || !v)
    throw new ErroHttp(400, `${nome}: data inválida.`);
  parametros({ de: v });
  return v;
}
async function validar(dados, engenheiroId) {
  if (!dados || typeof dados.projetoId !== "string")
    throw new ErroHttp(400, "Selecione o projeto.");
  const projeto = await prisma.projeto.findFirst({
    where: { id: dados.projetoId, engenheiroId },
  });
  if (!projeto) throw new ErroHttp(404, "Projeto não encontrado.");
  if (
    !statusPermitidos.includes(dados.status) ||
    !"AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO"
      .split(" ")
      .includes(dados.uf)
  )
    throw new ErroHttp(400, "Situação ou UF inválida.");
  if (
    !["string", "number"].includes(typeof dados.valorContrato) ||
    !/^\d+(?:\.\d{1,2})?$/.test(String(dados.valorContrato)) ||
    Number(dados.valorContrato) > 999999999.99
  )
    throw new ErroHttp(400, "Valor do contrato inválido.");
  const dataInicio = data(dados.dataInicio, "Início");
  const dataFim = dados.dataFim ? data(dados.dataFim, "Fim") : null;
  if (dataFim && dataFim < dataInicio)
    throw new ErroHttp(400, "O fim deve ser posterior ou igual ao início.");
  const numero = dados.numero ? texto(dados.numero, "Número", 100) : null;
  const dataRegistro = dados.dataRegistro
    ? data(dados.dataRegistro, "Registro")
    : null;
  if (dataRegistro && dataRegistro > new Date().toISOString().slice(0, 10))
    throw new ErroHttp(400, "A data de registro não pode ser futura.");
  let anexoId = dados.anexoId || null;
  if (anexoId) {
    if (typeof anexoId !== "string") throw new ErroHttp(400, "Anexo inválido.");
    const anexo = await prisma.arquivo.findFirst({
      where: {
        id: anexoId,
        projetoId: projeto.id,
        tipo: "pdf",
        temporario: false,
        projeto: { engenheiroId },
      },
    });
    if (!anexo)
      throw new ErroHttp(
        400,
        "Escolha um PDF deste projeto na aba Documentos.",
      );
  }
  if (
    ["registrada", "baixada"].includes(dados.status) &&
    (!numero || !dataRegistro || !anexoId)
  )
    throw new ErroHttp(
      400,
      "Para informar registro ou baixa, preencha número, data de registro e anexe o PDF do CREA.",
    );
  return {
    projetoId: projeto.id,
    registroProfissional: texto(
      dados.registroProfissional,
      "Registro profissional",
      100,
      3,
    ),
    uf: dados.uf,
    atividade: texto(dados.atividade, "Atividade", 300, 3),
    objeto: texto(dados.objeto, "Objeto", 2000, 3),
    valorContrato: String(dados.valorContrato),
    dataInicio,
    dataFim,
    status: dados.status,
    numero,
    dataRegistro,
    anexoId,
    observacoes: dados.observacoes
      ? texto(dados.observacoes, "Observações", 2000)
      : null,
  };
}
async function obter(id, engenheiroId) {
  const a = await prisma.art.findFirst({
    where: { id, engenheiroId, projeto: { engenheiroId } },
    include,
  });
  if (!a) throw new ErroHttp(404, "Ficha de ART não encontrada.");
  return a;
}
async function salvar(id, dados, engenheiroId) {
  if (id) await obter(id, engenheiroId);
  const validado = await validar(dados, engenheiroId);
  if (!id)
    return prisma.art.create({ data: { ...validado, engenheiroId }, include });
  if (!Number.isInteger(dados.revisao) || dados.revisao < 1)
    throw new ErroHttp(400, "Informe a revisão da ficha.");
  return prisma.$transaction(async (db) => {
    const r = await db.art.updateMany({
      where: { id, engenheiroId, revisao: dados.revisao },
      data: { ...validado, revisao: { increment: 1 } },
    });
    if (!r.count)
      throw new ErroHttp(
        409,
        "A ficha foi alterada. Atualize a lista antes de editar.",
      );
    return db.art.findUnique({ where: { id }, include });
  });
}
module.exports = { obter, salvar, include };
