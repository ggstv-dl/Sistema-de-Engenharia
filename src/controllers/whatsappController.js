const service = require("../services/whatsappService");
const ErroHttp = require("../lib/erroHttp");
const { createHmac, timingSafeEqual } = require("node:crypto");
async function enviarOrcamento(req, res) {
  if (
    req.body?.consentimento !== true ||
    !Number.isInteger(req.body.revisao) ||
    typeof req.body.orcamentoId !== "string"
  )
    throw new ErroHttp(
      400,
      "Confirme a autorização do cliente e o orçamento a enviar.",
    );
  res
    .status(202)
    .json(
      await service.enviar(
        req.body.orcamentoId,
        req.body.chave,
        req.body.revisao,
        req.usuario.sub,
      ),
    );
}
function verificar(req, res) {
  const token = process.env.WHATSAPP_VERIFY_TOKEN;
  if (
    !token ||
    req.query["hub.mode"] !== "subscribe" ||
    req.query["hub.verify_token"] !== token ||
    typeof req.query["hub.challenge"] !== "string"
  )
    throw new ErroHttp(403, "Verificação recusada.");
  res.type("text/plain").send(req.query["hub.challenge"]);
}
async function webhook(req, res) {
  const secret = process.env.WHATSAPP_APP_SECRET;
  const assinatura = req.get("x-hub-signature-256") || "";
  if (!secret || !req.rawBody || !/^sha256=[a-f0-9]{64}$/.test(assinatura))
    throw new ErroHttp(403, "Assinatura inválida.");
  const esperado = Buffer.from(
    "sha256=" + createHmac("sha256", secret).update(req.rawBody).digest("hex"),
  );
  if (!timingSafeEqual(esperado, Buffer.from(assinatura)))
    throw new ErroHttp(403, "Assinatura inválida.");
  if (req.body?.object !== "whatsapp_business_account")
    throw new ErroHttp(400, "Evento inválido.");
  for (const entry of req.body.entry || [])
    for (const change of entry.changes || []) {
      if (
        change.value?.metadata?.phone_number_id !==
        process.env.WHATSAPP_PHONE_ID
      )
        continue;
      for (const status of change.value?.statuses || [])
        await service.evento(status);
    }
  res.json({ recebido: true });
}
module.exports = { enviarOrcamento, verificar, webhook };
