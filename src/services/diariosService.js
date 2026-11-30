const { Prisma } = require('@prisma/client');
const prisma = require('../lib/prisma');
const ErroHttp = require('../lib/erroHttp');

const camposDiario = {
  id: true,
  projetoId: true,
  data: true,
  atividade: true,
  clima: true,
  descricao: true,
  observacoes: true,
  maoDeObra: true,
  equipamentos: true,
  fotos: true,
  criadoEm: true,
  projeto: { select: { id: true, titulo: true } },
  engenheiro: { select: { id: true, nome: true } },
};

/**
 * Cria um diário em um projeto pertencente ao engenheiro autenticado.
 * @param {object} dados - Campos validados pelo controller
 * @param {string} engenheiroId - Identificador do token autenticado
 * @returns {Promise<object>} Diário com projeto e engenheiro embutidos
 * @throws {ErroHttp} 404 se o projeto não existir ou pertencer a outro engenheiro
 */
async function criar(dados, engenheiroId) {
  const projeto = await prisma.projeto.findFirst({
    where: { id: dados.projetoId, engenheiroId },
    select: { id: true },
  });

  if (!projeto) {
    throw new ErroHttp(404, 'Projeto não encontrado.');
  }

  return prisma.$transaction(async db => {
    if (dados.chaveRequisicao) { const lock = `${engenheiroId}:${dados.chaveRequisicao}`; await db.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${lock}))`; }
    await db.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${dados.projetoId}))`;
    if (dados.chaveRequisicao) {
      const existente = await db.diarioObra.findFirst({ where: { engenheiroId, chaveRequisicao: dados.chaveRequisicao }, select: camposDiario });
      if (existente) {
        const assinatura = d => JSON.stringify([d.projetoId, new Date(d.data).getTime(), d.descricao, d.atividade ?? null, d.clima ?? null, d.observacoes ?? null, d.maoDeObra ?? null, d.equipamentos ?? null, [...new Set(d.fotos || [])]]);
        if (assinatura(existente) !== assinatura(dados)) throw new ErroHttp(409, 'Esta chave já foi usada para outro conteúdo. Atualize a chave e tente novamente.');
        return existente;
      }
    }
    const caminhos = [...new Set(dados.fotos || [])];
    if (caminhos.length) {
      const fotos = await db.arquivo.findMany({ where: { caminho: { in: caminhos }, projetoId: dados.projetoId, tipo: { in: ['jpg', 'jpeg', 'png'] } } });
      if (fotos.length !== caminhos.length) throw new ErroHttp(400, 'Envie novamente as fotos: algum arquivo expirou ou não pertence ao projeto.');
      await db.arquivo.updateMany({ where: { id: { in: fotos.map(f => f.id) } }, data: { temporario: false } });
    }
    return db.diarioObra.create({ data: { ...dados, fotos: caminhos, engenheiroId, maoDeObra: dados.maoDeObra ?? Prisma.DbNull, equipamentos: dados.equipamentos ?? Prisma.DbNull }, select: camposDiario });
  });
}

/**
 * Lista até 200 diários do engenheiro autenticado, dos mais recentes aos mais antigos.
 * @param {string} engenheiroId - Identificador do token autenticado
 * @param {string} [projetoId] - Filtro opcional por projeto do mesmo engenheiro
 * @returns {Promise<object[]>} Diários com projeto e engenheiro embutidos
 */
async function listar(engenheiroId, projetoId) {
  return prisma.diarioObra.findMany({
    where: {
      engenheiroId,
      ...(projetoId ? { projetoId, projeto: { engenheiroId } } : {}),
    },
    select: camposDiario,
    orderBy: [{ data: 'desc' }, { criadoEm: 'desc' }],
  });
}

async function listarPaginado(id, filtros) { return require('../lib/listagem').listarPagina('diarios', id, filtros, camposDiario); }

module.exports = { listarPaginado, criar, listar };
