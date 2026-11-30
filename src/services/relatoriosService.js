const prisma = require("../lib/prisma");
const ErroHttp = require("../lib/erroHttp");
const { parametros } = require("../lib/listagem");
const titulos = {
  projetos: "Andamento dos projetos",
  diarios: "Diário de obra consolidado",
  orcamentos: "Orçamentos emitidos",
};
const campos = {
  id: true,
  tipo: true,
  titulo: true,
  projeto: true,
  de: true,
  ate: true,
  formato: true,
  criadoEm: true,
};
async function gerar(dados, engenheiroId) {
  if (
    !dados ||
    !titulos[dados.tipo] ||
    !["csv", "pdf"].includes(dados.formato || "csv")
  )
    throw new ErroHttp(400, "Tipo ou formato de relatório inválido.");
  const { de, ate } = parametros({
    de: dados.de || undefined,
    ate: dados.ate || undefined,
  });
  const projetoId = dados.projeto;
  if (projetoId != null && (typeof projetoId !== "string" || !projetoId))
    throw new ErroHttp(400, "Projeto inválido.");
  const projeto = projetoId
    ? await prisma.projeto.findFirst({ where: { id: projetoId, engenheiroId } })
    : null;
  if (projetoId && !projeto) throw new ErroHttp(404, "Projeto não encontrado.");
  const datas = {
    ...(de ? { gte: new Date(de) } : {}),
    ...(ate ? { lt: new Date(new Date(ate).getTime() + 86400000) } : {}),
  };
  const porData = Object.keys(datas).length > 0;
  const whereProjeto = {
    engenheiroId,
    ...(projetoId ? { id: projetoId } : {}),
  };
  const data = (v) => (v ? v.toISOString().slice(0, 10) : "");
  let cabecalho, linhas;
  // Limite explícito: o usuário refina o período, nunca recebe um relatório truncado.
  const take = 10001;
  if (dados.tipo === "projetos") {
    const registros = await prisma.projeto.findMany({
      where: { ...whereProjeto, ...(porData ? { dataInicio: datas } : {}) },
      include: { cliente: true },
      orderBy: [{ titulo: "asc" }, { id: "asc" }],
      take,
    });
    cabecalho = [
      "Projeto",
      "Cliente",
      "Situação",
      "Prioridade",
      "Localização",
      "Início",
    ];
    linhas = registros.map((p) => [
      p.titulo,
      p.cliente.nome,
      p.status,
      p.prioridade,
      p.localizacao,
      data(p.dataInicio),
    ]);
  } else if (dados.tipo === "diarios") {
    const registros = await prisma.diarioObra.findMany({
      where: {
        engenheiroId,
        projeto: whereProjeto,
        ...(porData ? { data: datas } : {}),
      },
      include: { projeto: true },
      orderBy: [{ data: "asc" }, { id: "asc" }],
      take,
    });
    cabecalho = [
      "Data",
      "Projeto",
      "Atividade",
      "Clima",
      "Relato",
      "Observações",
      "Fotos",
    ];
    linhas = registros.map((d) => [
      data(d.data),
      d.projeto.titulo,
      d.atividade,
      d.clima,
      d.descricao,
      d.observacoes,
      d.fotos.length,
    ]);
  } else {
    const registros = await prisma.orcamento.findMany({
      where: {
        projeto: whereProjeto,
        ...(porData ? { dataCriacao: datas } : {}),
      },
      include: { projeto: { include: { cliente: true } } },
      orderBy: [{ dataCriacao: "asc" }, { id: "asc" }],
      take,
    });
    cabecalho = [
      "Nome",
      "Projeto",
      "Cliente",
      "Emissão",
      "Itens",
      "Subtotal (R$)",
      "BDI (%)",
      "Total (R$)",
    ];
    linhas = registros.map((o) => [
      o.nome,
      o.projeto.titulo,
      o.projeto.cliente.nome,
      data(o.dataCriacao),
      o.itens.length,
      Number(o.subtotal ?? o.valor).toFixed(2),
      String(o.bdi),
      o.valor.toFixed(2),
    ]);
  }
  if (linhas.length > 10000)
    throw new ErroHttp(
      422,
      "Mais de 10.000 registros. Selecione um projeto ou reduza o período.",
    );
  return prisma.relatorio.create({
    data: {
      engenheiroId,
      tipo: dados.tipo,
      titulo: titulos[dados.tipo],
      projeto: projeto?.titulo || "Todos os projetos",
      de: de || null,
      ate: ate || null,
      formato: dados.formato || "csv",
      conteudo: { cabecalho, linhas },
    },
    select: campos,
  });
}
async function obter(id, engenheiroId) {
  const r = await prisma.relatorio.findFirst({ where: { id, engenheiroId } });
  if (!r) throw new ErroHttp(404, "Relatório não encontrado.");
  return r;
}
async function listar(engenheiroId) {
  return prisma.relatorio.findMany({
    where: { engenheiroId },
    select: campos,
    orderBy: [{ criadoEm: "desc" }, { id: "desc" }],
  });
}
module.exports = { gerar, obter, listar };
