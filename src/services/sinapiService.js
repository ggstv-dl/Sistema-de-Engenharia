const prisma = require("../lib/prisma");
const ErroHttp = require("../lib/erroHttp");
const { createHash } = require("node:crypto");
const lerCsv = require("../lib/csvLeitura");
const ufs =
  "AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO".split(
    " ",
  );
async function importar(arquivo, dados, engenheiroId) {
  if (!arquivo || !arquivo.originalname.toLowerCase().endsWith(".csv"))
    throw new ErroHttp(400, "Envie um arquivo CSV UTF-8 no campo arquivo.");
  if (
    !ufs.includes(dados.uf) ||
    !/^\d{4}-(0[1-9]|1[0-2])$/.test(dados.competencia || "") ||
    !["desonerado", "nao_desonerado"].includes(dados.regime)
  )
    throw new ErroHttp(
      400,
      "Informe UF, competência (AAAA-MM) e regime válidos.",
    );
  let fonte;
  try {
    fonte = new URL(dados.fonte);
  } catch {
    throw new ErroHttp(400, "Informe a URL de origem na CAIXA.");
  }
  if (
    fonte.protocol !== "https:" ||
    !["caixa.gov.br", "www.caixa.gov.br"].includes(fonte.hostname) ||
    fonte.username ||
    fonte.password ||
    fonte.href.length > 500
  )
    throw new ErroHttp(400, "A origem deve ser uma URL HTTPS da CAIXA.");
  const hash = createHash("sha256").update(arquivo.buffer).digest("hex");
  const where = {
    engenheiroId_uf_competencia_regime_hash: {
      engenheiroId,
      uf: dados.uf,
      competencia: dados.competencia,
      regime: dados.regime,
      hash,
    },
  };
  const existente = await prisma.sinapiTabela.findUnique({ where });
  if (existente) return existente;
  const linhas = lerCsv(arquivo.buffer),
    cab = (linhas.shift() || []).map((s) => s.trim().toLowerCase());
  if (
    cab.join(",") !== "codigo,descricao,unidade,preco" ||
    !linhas.length ||
    linhas.length > 50000
  )
    throw new ErroHttp(
      400,
      "Use o cabeçalho codigo;descricao;unidade;preco e de 1 a 50.000 itens.",
    );
  const codigos = new Set();
  const itens = linhas.map((l, i) => {
    const [codigo, descricao, unidade, preco] = l.map((v) => v.trim());
    if (
      l.length !== 4 ||
      !codigo ||
      codigo.length > 60 ||
      codigos.has(codigo) ||
      !descricao ||
      descricao.length > 300 ||
      !unidade ||
      unidade.length > 15
    )
      throw new ErroHttp(
        400,
        `Linha ${i + 2}: código duplicado ou campos inválidos.`,
      );
    codigos.add(codigo);
    const n = preco.replace(/\.(?=\d{3}(?:\D|$))/g, "").replace(",", ".");
    if (preco && (!/^\d+(?:\.\d{1,2})?$/.test(n) || Number(n) > 999999999.99))
      throw new ErroHttp(400, `Linha ${i + 2}: preço inválido.`);
    return {
      codigo,
      descricao,
      unidade,
      preco: !preco || Number(n) === 0 ? null : n,
    };
  });
  return prisma.$transaction(
    async (db) => {
      await db.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${engenheiroId + hash}))`;
      const anterior = await db.sinapiTabela.findUnique({ where });
      if (anterior) return anterior;
      const tabela = await db.sinapiTabela.create({
        data: {
          engenheiroId,
          uf: dados.uf,
          competencia: dados.competencia,
          regime: dados.regime,
          fonte: fonte.href,
          hash,
        },
      });
      for (let i = 0; i < itens.length; i += 1000)
        await db.sinapiItem.createMany({
          data: itens
            .slice(i, i + 1000)
            .map((item) => ({ ...item, tabelaId: tabela.id })),
        });
      return tabela;
    },
    { timeout: 30000 },
  );
}
async function listar(engenheiroId) {
  return prisma.sinapiTabela.findMany({
    where: { engenheiroId },
    include: { _count: { select: { itens: true } } },
    orderBy: [{ competencia: "desc" }, { criadoEm: "desc" }],
  });
}
async function buscar(query, engenheiroId) {
  if (typeof query.tabelaId !== "string")
    throw new ErroHttp(400, "Selecione a referência SINAPI.");
  if (
    query.busca !== undefined &&
    (typeof query.busca !== "string" || query.busca.length > 200)
  )
    throw new ErroHttp(400, "Busca inválida.");
  const tabela = await prisma.sinapiTabela.findFirst({
    where: { id: query.tabelaId, engenheiroId },
  });
  if (!tabela) throw new ErroHttp(404, "Referência não encontrada.");
  const termos = (query.busca || "").trim().split(/\s+/).filter(Boolean);
  return prisma.sinapiItem.findMany({
    where: {
      tabelaId: tabela.id,
      AND: termos.map((contains) => ({
        OR: [
          { descricao: { contains, mode: "insensitive" } },
          { codigo: { contains, mode: "insensitive" } },
        ],
      })),
    },
    take: 30,
    orderBy: { codigo: "asc" },
  });
}
module.exports = { importar, listar, buscar };
