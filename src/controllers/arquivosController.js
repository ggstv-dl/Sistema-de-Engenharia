const arquivosService = require('../services/arquivosService');
const ErroHttp = require('../lib/erroHttp');
const fs = require('node:fs/promises');

async function verificarProjeto(req, res, next) {
  await arquivosService.verificarProjeto(req.params.id, req.usuario.sub);
  return next();
}

async function enviar(req, res) {
  const { temporario, loteId } = req.query;
  if ((temporario !== undefined && temporario !== 'true') || (loteId !== undefined && (typeof loteId !== 'string' || !/^[a-zA-Z0-9-]{16,100}$/.test(loteId)))) {
    await fs.unlink(req.file.path).catch(() => {});
    throw new ErroHttp(400, 'Parâmetros de upload inválidos.');
  }
  const arquivo = await arquivosService.criar(req.params.id, req.file, { temporario: temporario === 'true', loteId });
  return res.status(201).json(arquivo);
}

async function listar(req, res) {
  const arquivos = await arquivosService.listar(req.params.id);
  return res.json(arquivos);
}

module.exports = { verificarProjeto, enviar, listar };
