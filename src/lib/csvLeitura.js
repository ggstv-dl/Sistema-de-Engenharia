const ErroHttp = require("./erroHttp");
// CSV com ; ou ,; aspas escapadas e quebras de linha dentro de campos.
function lerCsv(buffer) {
  const texto = buffer.toString("utf8").replace(/^\ufeff/, "");
  const cab = texto.split(/\r?\n/, 1)[0];
  const separador = cab.includes(";") ? ";" : ",";
  const linhas = [];
  let linha = [],
    campo = "",
    aspas = false;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (c === '"') {
      if (aspas && texto[i + 1] === '"') {
        campo += '"';
        i++;
      } else if (!aspas && campo) {
        throw new ErroHttp(400, "Aspas inválidas no CSV.");
      } else aspas = !aspas;
    } else if (c === separador && !aspas) {
      linha.push(campo);
      campo = "";
    } else if ((c === "\n" || c === "\r") && !aspas) {
      if (c === "\r" && texto[i + 1] === "\n") i++;
      linha.push(campo);
      if (linha.some((v) => v.trim())) linhas.push(linha);
      linha = [];
      campo = "";
    } else campo += c;
  }
  if (aspas) throw new ErroHttp(400, "CSV com aspas não fechadas.");
  linha.push(campo);
  if (linha.some((v) => v.trim())) linhas.push(linha);
  return linhas;
}
module.exports = lerCsv;
