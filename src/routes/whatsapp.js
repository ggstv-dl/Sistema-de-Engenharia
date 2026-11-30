const { Router } = require("express");
const autenticarToken = require("../middlewares/autenticarToken");
const whatsappController = require("../controllers/whatsappController");

const router = Router();
router.get("/webhook", whatsappController.verificar);
router.post("/webhook", whatsappController.webhook);
router.use(autenticarToken);
router.get("/configuracao", (req, res) =>
  res.json(require("../services/whatsappService").configuracao()),
);
router.get("/envios", async (req, res) => {
  if (
    req.query.orcamentoId !== undefined &&
    typeof req.query.orcamentoId !== "string"
  )
    throw new (require("../lib/erroHttp"))(400, "Orçamento inválido.");
  res.json(
    await require("../services/whatsappService").listar(
      req.usuario.sub,
      req.query.orcamentoId,
    ),
  );
});

router.post("/envios/:id/revisar", async (req, res) => {
  if (req.body?.confirmacao !== "nao_enviado")
    throw new (require("../lib/erroHttp"))(
      400,
      "Confirme que verificou o WhatsApp e que a mensagem não foi enviada.",
    );
  res.json(
    await require("../services/whatsappService").revisar(
      req.params.id,
      req.usuario.sub,
    ),
  );
});
router.post("/enviar-orcamento", whatsappController.enviarOrcamento);

module.exports = router;
