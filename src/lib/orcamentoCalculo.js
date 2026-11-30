const ErroHttp = require("./erroHttp");

// Valores monetários em centavos e quantidades em milésimos, sem ponto flutuante.
function decimal(valor, casas, nome, maximo, permiteZero = false) {
  if (
    !["string", "number"].includes(typeof valor) ||
    !new RegExp(`^\\d+(?:\\.\\d{1,${casas}})?$`).test(String(valor))
  ) {
    throw new ErroHttp(
      400,
      `${nome}: informe um número positivo com até ${casas} casas decimais.`,
    );
  }
  const [inteira, fracao = ""] = String(valor).split(".");
  const unidades =
    BigInt(inteira) * 10n ** BigInt(casas) + BigInt(fracao.padEnd(casas, "0"));
  if (unidades < (permiteZero ? 0n : 1n) || unidades > maximo)
    throw new ErroHttp(400, `${nome}: valor fora do limite.`);
  return unidades;
}
const fixo = (n, casas) =>
  `${n / 10n ** BigInt(casas)}.${String(n % 10n ** BigInt(casas)).padStart(casas, "0")}`;
function texto(v, nome, max, minimo = 1) {
  if (
    typeof v !== "string" ||
    v.trim().length < minimo ||
    v.trim().length > max
  )
    throw new ErroHttp(400, `${nome}: use de ${minimo} a ${max} caracteres.`);
  return v.trim();
}
function calcular(corpo) {
  const nome = texto(corpo?.nome, "Nome", 150, 3);
  const descricao =
    corpo.descricao == null
      ? null
      : texto(corpo.descricao, "Descrição", 2000, 0) || null;
  if (
    corpo.itens !== undefined &&
    (!Array.isArray(corpo.itens) || corpo.itens.length > 200)
  )
    throw new ErroHttp(400, "Informe até 200 itens.");
  const bdi = decimal(corpo.bdi ?? 0, 2, "BDI", 10000n, true);
  let subtotal = 0n;
  const itens = (corpo.itens || []).map((item, i) => {
    const qtd = decimal(
      item.qtd,
      3,
      `Quantidade do item ${i + 1}`,
      1000000000n,
    );
    const preco = decimal(
      item.preco,
      2,
      `Preço do item ${i + 1}`,
      99999999999n,
      true,
    );
    const total = (qtd * preco + 500n) / 1000n;
    subtotal += total;
    return {
      descricao: texto(item.descricao, `Descrição do item ${i + 1}`, 300),
      unidade: texto(item.unidade, "Unidade", 15),
      codigo: texto(item.codigo ?? "", "Código", 60, 0),
      qtd: fixo(qtd, 3),
      preco: fixo(preco, 2),
      total: fixo(total, 2),
      referencia: item.referencia
        ? texto(item.referencia, "Referência", 200)
        : null,
    };
  });
  if (!itens.length) {
    if (bdi !== 0n) throw new ErroHttp(400, "Adicione itens para aplicar BDI.");
    subtotal = decimal(corpo.valor, 2, "Valor", 99999999999n);
  }
  const acrescimo = (subtotal * bdi + 5000n) / 10000n;
  const total = subtotal + acrescimo;
  if (total <= 0n || total > 99999999999n)
    throw new ErroHttp(
      400,
      "O total deve estar entre R$ 0,01 e R$ 999.999.999,99.",
    );
  return {
    nome,
    descricao,
    itens,
    bdi: fixo(bdi, 2),
    subtotal: fixo(subtotal, 2),
    valor: Number(total) / 100,
  };
}
module.exports = { calcular };
