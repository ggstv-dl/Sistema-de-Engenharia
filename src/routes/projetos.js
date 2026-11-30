const { Router } = require("express");
const autenticarToken = require("../middlewares/autenticarToken");
const projetosController = require("../controllers/projetosController");

const router = Router();
router.use(autenticarToken);

router.get("/", projetosController.listar);
router.post("/", projetosController.criar);
router.put("/:id/status", async (req, res) => {
  const { status, statusAnterior } = req.body || {};
  const { statusProjeto } = require("../lib/constantesProjeto");
  const ErroHttp = require("../lib/erroHttp");
  if (
    !statusProjeto.includes(status) ||
    !statusProjeto.includes(statusAnterior)
  )
    throw new ErroHttp(400, "Etapa inválida.");
  const prisma = require("../lib/prisma");
  const p = await prisma.projeto.findFirst({
    where: { id: req.params.id, engenheiroId: req.usuario.sub },
  });
  if (!p) throw new ErroHttp(404, "Projeto não encontrado.");
  const resultado = await prisma.projeto.updateMany({
    where: { id: p.id, engenheiroId: req.usuario.sub, status: statusAnterior },
    data: { status },
  });
  if (!resultado.count)
    throw new ErroHttp(
      409,
      "O projeto mudou de etapa em outra aba. O quadro será atualizado.",
    );
  res.json({ id: p.id, status });
});
router.put("/:id", projetosController.atualizar);

module.exports = router;
