const { Prisma } = require('@prisma/client');
const prisma = require('./prisma');
const ErroHttp = require('./erroHttp');
const { statusProjeto, prioridadesProjeto } = require('./constantesProjeto');
const modelos = {
  clientes: { model: 'cliente', from: Prisma.sql`"Cliente" t`, acesso: id => Prisma.sql`EXISTS (SELECT 1 FROM "ClienteAcesso" a WHERE a."clienteId" = t.id AND a."engenheiroId" = ${id})`, busca: Prisma.sql`t.nome, t.email, t.telefone, regexp_replace(t.telefone, '[^0-9]', '', 'g')`, ordem: Prisma.sql`t.nome ASC, t.id ASC` },
  projetos: { model: 'projeto', from: Prisma.sql`"Projeto" t JOIN "Cliente" c ON c.id = t."clienteId" LEFT JOIN "Engenheiro" e ON e.id = t."engenheiroId"`, acesso: id => Prisma.sql`t."engenheiroId" = ${id}`, busca: Prisma.sql`t.titulo, t.descricao, t.localizacao, c.nome, e.nome`, ordem: Prisma.sql`t."atualizadoEm" DESC, t.id DESC` },
  diarios: { model: 'diarioObra', from: Prisma.sql`"DiarioObra" t JOIN "Projeto" p ON p.id = t."projetoId" LEFT JOIN "Engenheiro" e ON e.id = t."engenheiroId"`, acesso: id => Prisma.sql`t."engenheiroId" = ${id} AND p."engenheiroId" = ${id}`, busca: Prisma.sql`p.titulo, t.atividade, t.descricao, t.observacoes, e.nome`, ordem: Prisma.sql`t.data DESC, t."criadoEm" DESC, t.id DESC` },
  orcamentos: { model: 'orcamento', from: Prisma.sql`"Orcamento" t JOIN "Projeto" p ON p.id = t."projetoId" JOIN "Cliente" c ON c.id = p."clienteId"`, acesso: id => Prisma.sql`p."engenheiroId" = ${id}`, busca: Prisma.sql`t.nome, t.descricao, p.titulo, c.nome`, ordem: Prisma.sql`t."dataCriacao" DESC, t.id DESC` },
};
function texto(valor, campo, max = 200) {
  if (valor === undefined) return '';
  if (typeof valor !== 'string' || valor.length > max) throw new ErroHttp(400, `Filtro ${campo} inválido.`);
  return valor.trim();
}
function parametros(query) {
  const pagina = query.pagina === undefined ? 1 : Number(query.pagina);
  const limite = query.limite === undefined ? 20 : Number(query.limite);
  if ((query.pagina !== undefined && !/^\d+$/.test(query.pagina)) || (query.limite !== undefined && !/^\d+$/.test(query.limite)) || !Number.isSafeInteger(pagina) || pagina < 1 || pagina > 1000000 || !Number.isInteger(limite) || limite < 1 || limite > 100) throw new ErroHttp(400, 'Página e limite devem ser inteiros positivos; limite máximo de 100.');
  const filtros = { pagina, limite };
  for (const campo of ['busca', 'projetoId', 'status', 'prioridade', 'engenheiro', 'ordem', 'de', 'ate']) filtros[campo] = texto(query[campo], campo);
  if (filtros.status && !statusProjeto.includes(filtros.status)) throw new ErroHttp(400, 'Status inválido.');
  if (filtros.prioridade && !prioridadesProjeto.includes(filtros.prioridade)) throw new ErroHttp(400, 'Prioridade inválida.');
  if (filtros.ordem && !['original', 'nome', 'data', 'prioridade', 'maior', 'menor'].includes(filtros.ordem)) throw new ErroHttp(400, 'Ordenação inválida.');
  for (const campo of ['de', 'ate']) if (filtros[campo] && (!/^\d{4}-\d{2}-\d{2}$/.test(filtros[campo]) || Number.isNaN(new Date(filtros[campo]).getTime()) || new Date(filtros[campo]).toISOString().slice(0, 10) !== filtros[campo])) throw new ErroHttp(400, 'Data de filtro inválida.');
  if (filtros.de && filtros.ate && filtros.de > filtros.ate) throw new ErroHttp(400, 'A data inicial deve ser anterior ou igual à final.');
  return filtros;
}
async function listarPagina(tipo, engenheiroId, filtros, select) {
  const config = modelos[tipo];
  const base = config.acesso(engenheiroId);
  const condicoes = [base];
  const termos = filtros.busca.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().split(/\s+/).filter(Boolean);
  for (const termo of termos) {
    const pattern = '%' + termo.replace(/[\\%_]/g, '\\$&') + '%';
    condicoes.push(Prisma.sql`translate(lower(concat_ws(' ', ${config.busca})), 'áàâãäéèêëíìîïóòôõöúùûüçñ', 'aaaaaeeeeiiiiooooouuuucn') LIKE ${pattern}`);
  }
  if (filtros.projetoId && ['diarios', 'orcamentos'].includes(tipo)) condicoes.push(Prisma.sql`t."projetoId" = ${filtros.projetoId}`);
  if (tipo === 'projetos') {
    if (filtros.status) condicoes.push(Prisma.sql`t.status = ${filtros.status}`);
    if (filtros.prioridade) condicoes.push(Prisma.sql`t.prioridade = ${filtros.prioridade}`);
    if (filtros.engenheiro) condicoes.push(Prisma.sql`e.nome = ${filtros.engenheiro}`);
  }
  if (tipo === 'diarios') {
    if (filtros.de) condicoes.push(Prisma.sql`t.data >= ${new Date(filtros.de + 'T00:00:00Z')}`);
    if (filtros.ate) condicoes.push(Prisma.sql`t.data < ${new Date(new Date(filtros.ate + 'T00:00:00Z').getTime() + 86400000)}`);
  }
  const where = Prisma.join(condicoes, ' AND ');
  let ordem = config.ordem;
  if (tipo === 'projetos') {
    if (filtros.ordem === 'nome') ordem = Prisma.sql`t.titulo ASC, t.id ASC`;
    if (filtros.ordem === 'data') ordem = Prisma.sql`t."dataInicio" DESC NULLS LAST, t.id ASC`;
    if (filtros.ordem === 'prioridade') ordem = Prisma.sql`CASE t.prioridade WHEN 'alta' THEN 0 WHEN 'media' THEN 1 ELSE 2 END, t.id ASC`;
  }
  if (tipo === 'orcamentos' && ['maior', 'menor'].includes(filtros.ordem)) ordem = filtros.ordem === 'maior' ? Prisma.sql`t.valor DESC, t.id ASC` : Prisma.sql`t.valor ASC, t.id ASC`;
  return prisma.$transaction(async db => {
    const [contagem] = await db.$queryRaw(Prisma.sql`SELECT count(*) AS total FROM ${config.from} WHERE ${where}`);
    const [todos] = await db.$queryRaw(Prisma.sql`SELECT count(*) AS total FROM ${config.from} WHERE ${base}`);
    const total = Number(contagem.total), totalGeral = Number(todos.total);
    const paginas = Math.max(1, Math.ceil(total / filtros.limite));
    const pagina = Math.min(filtros.pagina, paginas);
    const ids = await db.$queryRaw(Prisma.sql`SELECT t.id FROM ${config.from} WHERE ${where} ORDER BY ${ordem} LIMIT ${filtros.limite} OFFSET ${(pagina - 1) * filtros.limite}`);
    const registros = await db[config.model].findMany({ where: { id: { in: ids.map(r => r.id) } }, select });
    const mapa = new Map(registros.map(r => [r.id, r]));
    const resultado = { itens: ids.map(r => mapa.get(r.id)), total, totalGeral, pagina, limite: filtros.limite, paginas };
    if (tipo === 'orcamentos') {
      const [soma] = await db.$queryRaw(Prisma.sql`SELECT coalesce(sum(t.valor), 0) AS valor FROM ${config.from} WHERE ${where}`);
      resultado.soma = Number(soma.valor);
    }
    return resultado;
  }, { isolationLevel: 'RepeatableRead' });
}
module.exports = { parametros, listarPagina };
