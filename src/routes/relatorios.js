const router = require("express").Router();
const prisma = require("../lib/prisma");
const service = require("../services/relatoriosService");
const exportacao = require("../lib/exportacao");
router.use(require("../middlewares/autenticarToken"));
router.get("/", async (req, res) =>
  res.json(await service.listar(req.usuario.sub)),
);
router.post("/", async (req, res) =>
  res.status(201).json(await service.gerar(req.body, req.usuario.sub)),
);
router.get("/:id/download", async (req, res) => {
  const r = await service.obter(req.params.id, req.usuario.sub);
  const { cabecalho, linhas } = r.conteudo;
  const buffer =
    r.formato === "pdf"
      ? await exportacao.pdf(
          r.titulo,
          linhas.length
            ? linhas.map(
                (linha, i) =>
                  `Registro ${i + 1}\n` +
                  cabecalho.map((c, n) => `${c}: ${linha[n] ?? ""}`).join("\n"),
              )
            : ["Nenhum registro neste período."],
          `${r.projeto} | ${r.de || "Início"} a ${r.ate || "Hoje"} | Gerado em ${r.criadoEm.toISOString().slice(0, 10)}`,
        )
      : exportacao.csv(cabecalho, linhas);
  exportacao.enviar(res, buffer, r.formato, "relatorio-" + r.tipo);
});
router.delete("/:id", async (req, res) => {
  await service.obter(req.params.id, req.usuario.sub);
  await prisma.relatorio.deleteMany({
    where: { id: req.params.id, engenheiroId: req.usuario.sub },
  });
  res.status(204).end();
});
module.exports = router;
