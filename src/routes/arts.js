const router = require("express").Router();
const prisma = require("../lib/prisma");
const service = require("../services/artService");
const exp = require("../lib/exportacao");
const ErroHttp = require("../lib/erroHttp");
router.use(require("../middlewares/autenticarToken"));
router.get("/", async (req, res) =>
  res.json(
    await prisma.art.findMany({
      where: {
        engenheiroId: req.usuario.sub,
        projeto: { engenheiroId: req.usuario.sub },
      },
      include: service.include,
      orderBy: [{ criadoEm: "desc" }, { id: "desc" }],
    }),
  ),
);
router.post("/", async (req, res) =>
  res.status(201).json(await service.salvar(null, req.body, req.usuario.sub)),
);
router.put("/:id", async (req, res) =>
  res.json(await service.salvar(req.params.id, req.body, req.usuario.sub)),
);
router.delete("/:id", async (req, res) => {
  const a = await service.obter(req.params.id, req.usuario.sub);
  if (a.status !== "rascunho")
    throw new ErroHttp(
      409,
      "Somente rascunhos podem ser excluídos. Atualize a situação para manter o histórico.",
    );
  if (!/^\d+$/.test(req.query.revisao || ""))
    throw new ErroHttp(400, "Informe a revisão.");
  const r = await prisma.art.deleteMany({
    where: {
      id: a.id,
      engenheiroId: req.usuario.sub,
      status: "rascunho",
      revisao: Number(req.query.revisao),
    },
  });
  if (!r.count)
    throw new ErroHttp(409, "A ficha foi alterada. Atualize a lista.");
  res.status(204).end();
});
router.get("/:id/pdf", async (req, res) => {
  const a = await service.obter(req.params.id, req.usuario.sub);
  const linhas = [
    "FICHA AUXILIAR — NÃO É UMA ART REGISTRADA.",
    "Este documento organiza informações para conferência e preenchimento no CREA. A situação abaixo foi informada pelo usuário e não foi verificada junto ao conselho.",
    `Profissional: ${a.engenheiro.nome}`,
    `Registro profissional: ${a.registroProfissional} | UF: ${a.uf}`,
    `Projeto: ${a.projeto.titulo}`,
    `Local: ${a.projeto.localizacao || "Não informado"}`,
    `Contratante: ${a.projeto.cliente.nome}`,
    `Atividade: ${a.atividade}`,
    `Objeto: ${a.objeto}`,
    `Valor do contrato: ${exp.moeda(a.valorContrato)}`,
    `Período: ${a.dataInicio} a ${a.dataFim || "Não informado"}`,
    `Situação informada: ${a.status}`,
    `Número informado: ${a.numero || "Não informado"}`,
    `Data de registro informada: ${a.dataRegistro || "Não informada"}`,
    `Observações: ${a.observacoes || ""}`,
    `Revisão ${a.revisao} | Atualizado em ${a.atualizadoEm.toISOString()}`,
  ];
  exp.enviar(
    res,
    await exp.pdf("Ficha de conferência de ART", linhas),
    "pdf",
    "ficha-art",
  );
});
module.exports = router;
