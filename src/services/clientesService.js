const prisma = require('../lib/prisma');
const ErroHttp = require('../lib/erroHttp');
const acesso = (engenheiroId) => ({ acessos: { some: { engenheiroId } } });
const campos = { id: true, nome: true, email: true, telefone: true, _count: { select: { acessos: true } } };
const publico = ({ _count, ...cliente }) => ({ ...cliente, compartilhado: _count.acessos > 1 });
async function listar(engenheiroId) {
  return (await prisma.cliente.findMany({ where: acesso(engenheiroId), select: campos, orderBy: [{ nome: 'asc' }, { id: 'asc' }] })).map(publico);
}
async function obter(id, engenheiroId, db = prisma) {
  const cliente = await db.cliente.findFirst({ where: { id, ...acesso(engenheiroId) }, include: { acessos: true } });
  if (!cliente) throw new ErroHttp(404, 'Cliente não encontrado.');
  return cliente;
}
async function verificarEmail(db, email, engenheiros, id) {
  // Serializa a verificação inclusive quando um cliente legado é compartilhado.
  await db.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${email}))`;
  if (await db.cliente.findFirst({ where: { email, ...(id ? { id: { not: id } } : {}), acessos: { some: { engenheiroId: { in: engenheiros } } } } })) {
    throw new ErroHttp(409, 'Já existe um cliente com este e-mail nesta carteira.');
  }
}
async function criar(dados, engenheiroId) {
  return prisma.$transaction(async db => {
    await verificarEmail(db, dados.email, [engenheiroId]);
    return publico(await db.cliente.create({ data: { ...dados, donoId: engenheiroId, acessos: { create: { engenheiroId } } }, select: campos }));
  });
}
async function atualizar(id, dados, engenheiroId) {
  return prisma.$transaction(async db => {
    const cliente = await obter(id, engenheiroId, db);
    await verificarEmail(db, dados.email, cliente.acessos.map(a => a.engenheiroId), id);
    return publico(await db.cliente.update({ where: { id }, data: dados, select: campos }));
  });
}
async function excluir(id, engenheiroId) {
  const cliente = await obter(id, engenheiroId);
  if (cliente.acessos.length > 1) throw new ErroHttp(409, 'Cliente compartilhado: a exclusão exige revisão dos vínculos por um administrador.');
  try { await prisma.cliente.delete({ where: { id } }); }
  catch (erro) {
    if (erro.code === 'P2025') throw new ErroHttp(404, 'Cliente não encontrado.');
    if (erro.code === 'P2003') throw new ErroHttp(409, 'Este cliente possui projetos vinculados e não pode ser excluído.');
    throw erro;
  }
}
async function listarPaginado(id, filtros) {
  const resultado = await require('../lib/listagem').listarPagina('clientes', id, filtros, campos);
  resultado.itens = resultado.itens.map(publico);
  return resultado;
}
module.exports = { listarPaginado, listar, obter, criar, atualizar, excluir, acesso };
