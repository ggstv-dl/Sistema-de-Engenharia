const limites = require('../../shared/limites.json');
const clientesService = require('../services/clientesService');
const ErroHttp = require('../lib/erroHttp');

const REGEX_EMAIL = new RegExp(limites.email.pattern);

async function listar(req, res) {
  if (req.query.pagina !== undefined) return res.json(await clientesService.listarPaginado(req.usuario.sub, require('../lib/listagem').parametros(req.query)));
  const clientes = await clientesService.listar(req.usuario.sub);
  return res.json(clientes);
}

function validarDados(corpo) {
  const { nome, email, telefone } = corpo || {};

  if (
    typeof nome !== 'string' ||
    typeof email !== 'string' ||
    typeof telefone !== 'string'
  ) {
    throw new ErroHttp(400, 'Informe nome, e-mail e telefone válidos.');
  }

  const nomeNormalizado = nome.trim();
  const emailNormalizado = email.trim().toLowerCase();
  const telefoneInformado = telefone.trim();

  if (nomeNormalizado.length < limites.nome.min || nomeNormalizado.length > limites.nome.max) {
    throw new ErroHttp(400, 'O nome deve ter entre 2 e 100 caracteres.');
  }

  if (emailNormalizado.length > limites.email.max || !REGEX_EMAIL.test(emailNormalizado)) {
    throw new ErroHttp(400, 'Informe um endereço de e-mail válido.');
  }

  const digitosTelefone = telefoneInformado.replace(/\D/g, '');
  if (digitosTelefone.length < limites.telefone.min || digitosTelefone.length > limites.telefone.max) {
    throw new ErroHttp(400, 'O telefone deve conter de 10 a 13 dígitos.');
  }

  return {
    nome: nomeNormalizado,
    email: emailNormalizado,
    telefone: telefoneInformado,
  };
}

async function criar(req, res) {
  const cliente = await clientesService.criar(validarDados(req.body), req.usuario.sub);
  return res.status(201).json(cliente);
}

async function atualizar(req, res) {
  const cliente = await clientesService.atualizar(req.params.id, validarDados(req.body), req.usuario.sub);
  return res.json(cliente);
}

async function excluir(req, res) {
  await clientesService.excluir(req.params.id, req.usuario.sub);
  return res.status(204).end();
}

module.exports = { listar, criar, atualizar, excluir };
