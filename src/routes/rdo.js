const { Router } = require("express");
const autenticarToken = require("../middlewares/autenticarToken");
const rdoController = require("../controllers/rdoController");

const router = Router();
router.use(autenticarToken);

router.get("/sync/:chave", async (req, res) => {
  const r = await require("../lib/prisma").diarioObra.findFirst({
    where: {
      engenheiroId: req.usuario.sub,
      chaveRequisicao: req.params.chave,
      projeto: { engenheiroId: req.usuario.sub },
    },
    select: { id: true },
  });
  if (!r)
    throw new (require("../lib/erroHttp"))(404, "Registro ainda não recebido.");
  res.json(r);
});
router.post("/sync", rdoController.sincronizar);

module.exports = router;
