const { Router } = require("express");
const autenticarToken = require("../middlewares/autenticarToken");
const orcamentosController = require("../controllers/orcamentosController");

const porProjeto = Router();
porProjeto.use(autenticarToken);
porProjeto.post("/:id/orcamentos", orcamentosController.criar);
porProjeto.get("/:id/orcamentos", orcamentosController.listarDoProjeto);

const geral = Router();
geral.use(autenticarToken);
geral.get("/", orcamentosController.listar);
geral.get("/:id/pdf", async (req, res) => {
  const o = await require("../services/orcamentosService").obter(
    req.params.id,
    req.usuario.sub,
  );
  const exp = require("../lib/exportacao");
  return exp.enviar(res, await exp.orcamentoPdf(o), "pdf", "orcamento");
});
geral.put("/:id", orcamentosController.atualizar);
geral.delete("/:id", orcamentosController.excluir);

module.exports = { porProjeto, geral };
