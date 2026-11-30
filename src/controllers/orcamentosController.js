const orcamentosService = require("../services/orcamentosService");
const ErroHttp = require("../lib/erroHttp");

const validarDadosOrcamento = require("../lib/orcamentoCalculo").calcular;

async function criar(req, res) {
  const dados = validarDadosOrcamento(req.body);
  const orcamento = await orcamentosService.criar(
    req.params.id,
    dados,
    req.usuario.sub,
  );
  return res.status(201).json(orcamento);
}

async function listarDoProjeto(req, res) {
  const orcamentos = await orcamentosService.listarDoProjeto(
    req.params.id,
    req.usuario.sub,
  );
  return res.json(orcamentos);
}

async function listar(req, res) {
  if (req.query.pagina !== undefined)
    return res.json(
      await orcamentosService.listarPaginado(
        req.usuario.sub,
        require("../lib/listagem").parametros(req.query),
      ),
    );
  const { projetoId } = req.query;

  if (
    projetoId !== undefined &&
    (typeof projetoId !== "string" || !projetoId.trim())
  ) {
    throw new ErroHttp(400, "Informe um projetoId válido.");
  }

  const orcamentos = await orcamentosService.listar(
    req.usuario.sub,
    projetoId?.trim(),
  );
  return res.json(orcamentos);
}

async function atualizar(req, res) {
  if (!Number.isInteger(req.body.revisao) || req.body.revisao < 1)
    throw new ErroHttp(400, "Informe a revisão do orçamento.");
  return res.json(
    await orcamentosService.atualizar(
      req.params.id,
      validarDadosOrcamento(req.body),
      req.body.revisao,
      req.usuario.sub,
    ),
  );
}
async function excluir(req, res) {
  const revisao = Number(req.query.revisao);
  if (!Number.isInteger(revisao) || revisao < 1)
    throw new ErroHttp(400, "Informe a revisão do orçamento.");
  await orcamentosService.excluir(req.params.id, revisao, req.usuario.sub);
  return res.status(204).end();
}
module.exports = { criar, listarDoProjeto, listar, atualizar, excluir };
