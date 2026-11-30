const { test } = require("node:test");
const assert = require("node:assert/strict");
const { calcular } = require("../src/lib/orcamentoCalculo");
const base = {
  nome: "Orçamento de teste",
  itens: [{ descricao: "Serviço", unidade: "m²", qtd: "1", preco: "0.10" }],
};
test("cálculo financeiro arredonda cada item e BDI em centavos", () => {
  const o = calcular({
    ...base,
    itens: [
      ...base.itens,
      { descricao: "Serviço adicional", unidade: "un", qtd: 1, preco: 0.2 },
    ],
    bdi: 10,
  });
  assert.equal(o.subtotal, "0.30");
  assert.equal(o.valor, 0.33);
  const meio = calcular({
    ...base,
    itens: [{ ...base.itens[0], qtd: "0.005", preco: "1.00" }],
  });
  assert.equal(meio.valor, 0.01);
});
test("limites financeiros rejeitam totais nulos, excedentes e precisão inválida", () => {
  for (const dados of [
    { ...base, bdi: 100.01 },
    { ...base, bdi: -1 },
    { ...base, itens: [{ ...base.itens[0], qtd: "0.0001" }] },
    { ...base, itens: [{ ...base.itens[0], preco: "0.001" }] },
    { ...base, itens: [{ ...base.itens[0], preco: 0 }] },
    {
      ...base,
      itens: [{ ...base.itens[0], qtd: 1000000, preco: 1000 }],
      bdi: 1,
    },
  ])
    assert.throws(() => calcular(dados));
  const limite = calcular({ nome: base.nome, valor: "999999999.99" });
  assert.equal(limite.valor, 999999999.99);
});
test("orçamento legado mantém valor e descrição opcional sem impor itens", () => {
  const o = calcular({ nome: "Orçamento antigo", valor: 120.5 });
  assert.equal(o.valor, 120.5);
  assert.equal(o.subtotal, "120.50");
  assert.equal(o.descricao, null);
  assert.deepEqual(o.itens, []);
  assert.throws(() =>
    calcular({ nome: "Orçamento antigo", valor: 120.5, bdi: 10 }),
  );
});
