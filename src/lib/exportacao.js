const PDFDocument = require("pdfkit");
const moeda = (valor) =>
  Number(valor).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
function csv(cabecalho, linhas) {
  const celula = (valor) => {
    let v = String(valor ?? "");
    // Evita execução de fórmulas em planilhas, inclusive após espaços iniciais.
    if (/^[\s]*[=+@-]/.test(v)) v = "'" + v;
    return '"' + v.replace(/"/g, '""') + '"';
  };
  return Buffer.from(
    "\ufeff" +
      [cabecalho, ...linhas].map((l) => l.map(celula).join(";")).join("\r\n"),
    "utf8",
  );
}
function pdf(titulo, linhas, subtitulo = "") {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: "A4",
      margin: 48,
      info: { Title: titulo, Author: "Sistema de Engenharia" },
    });
    const chunks = [];
    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
    doc.font("Helvetica-Bold").fontSize(18).fillColor("#1a2238").text(titulo);
    doc.moveDown().font("Helvetica").fontSize(10).fillColor("#222222");
    if (subtitulo) doc.text(subtitulo).moveDown();
    for (const linha of linhas)
      doc.text(String(linha ?? ""), { paragraphGap: 7, lineGap: 2 });
    doc.end();
  });
}
async function orcamentoPdf(o) {
  return pdf(o.nome, [
    `Projeto: ${o.projeto.titulo}`,
    `Cliente: ${o.projeto.cliente.nome}`,
    `Emissão: ${o.dataCriacao.toLocaleDateString("pt-BR", { timeZone: "UTC" })} | Revisão ${o.revisao}`,
    o.descricao || "",
    ...o.itens.flatMap((i, n) => [
      `${n + 1}. ${i.descricao}`,
      `${i.qtd} ${i.unidade} x ${moeda(i.preco)} = ${moeda(i.total)}`,
      ...(i.referencia ? [`Referência: ${i.codigo} | ${i.referencia}`] : []),
    ]),
    `Subtotal: ${moeda(o.subtotal ?? o.valor)}`,
    `BDI: ${o.bdi}%`,
    `TOTAL: ${moeda(o.valor)}`,
  ]);
}
function enviar(res, buffer, formato, nome) {
  res.set({
    "Content-Type":
      formato === "pdf" ? "application/pdf" : "text/csv; charset=utf-8",
    "Content-Disposition": `attachment; filename="${nome}.${formato}"`,
    "Cache-Control": "private, no-store",
  });
  return res.send(buffer);
}
module.exports = { csv, pdf, orcamentoPdf, enviar, moeda };
