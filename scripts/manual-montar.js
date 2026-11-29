'use strict';

// Sem dependências: não acessa serviços, não executa Markdown nem altera os prints.
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const ROOT = path.resolve(__dirname, '..');
const SOURCE = path.join(ROOT, 'docs/manual/manual-usuario.md');
const OUTPUT = path.join(ROOT, 'docs/manual/manual-usuario.html');
const PNG_SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

function inline(value) {
  // Escapa antes de adicionar apenas as tags controladas de negrito.
  return escapeHtml(value).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
}

function tableCells(line) {
  return line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((s) => s.trim());
}

function parseMarkdown(markdown) {
  const lines = markdown.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').trimEnd().split('\n');
  if (!/^# [^#]/.test(lines[0] || '')) throw new Error('O manual precisa começar com um único título #.');
  const blocks = [];
  let titles = 0;
  const special = (line) => /^(#{1,3} |!\[|\||- |\d+\. )/.test(line);
  for (let i = 0; i < lines.length;) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }
    const heading = /^(#{1,3}) (.+)$/.exec(line);
    if (heading) {
      if (heading[1].length === 1 && ++titles > 1) throw new Error('Use apenas um título # no início.');
      blocks.push({ type: 'heading', level: heading[1].length, text: heading[2] });
      i++; continue;
    }
    if (line.startsWith('![')) {
      const match = /^!\[([^\]]+)\]\((prints\/[^/\\]+\.png)\)$/.exec(line);
      if (!match || match[2].includes('..')) throw new Error(`Imagem inválida na linha ${i + 1}: use prints/NN-nome.png.`);
      blocks.push({ type: 'image', caption: match[1], file: match[2] });
      i++; continue;
    }
    if (line.startsWith('|')) {
      const header = tableCells(line);
      const separator = tableCells(lines[i + 1] || '');
      if (separator.length !== header.length || !separator.every((s) => /^:?-{3,}:?$/.test(s))) {
        throw new Error(`Tabela sem separador válido na linha ${i + 1}.`);
      }
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].startsWith('|')) {
        const row = tableCells(lines[i]);
        if (row.length !== header.length) throw new Error(`Tabela com número diferente de colunas na linha ${i + 1}.`);
        rows.push(row); i++;
      }
      blocks.push({ type: 'table', header, rows });
      continue;
    }
    if (/^(- |\d+\. )/.test(line)) {
      const ordered = /^\d+\. /.test(line);
      const pattern = ordered ? /^\d+\. (.+)$/ : /^- (.+)$/;
      const items = [];
      while (i < lines.length && pattern.test(lines[i])) {
        items.push(pattern.exec(lines[i])[1]); i++;
      }
      if (!items.length) throw new Error(`Lista vazia na linha ${i + 1}.`);
      blocks.push({ type: 'list', ordered, items });
      continue;
    }
    const paragraph = [line]; i++;
    while (i < lines.length && lines[i].trim() && !special(lines[i])) paragraph.push(lines[i++]);
    blocks.push({ type: 'paragraph', text: paragraph.join(' ') });
  }
  return blocks;
}

function countWords(blocks) {
  const parts = blocks.flatMap((b) => {
    if (b.type === 'image') return [];
    if (b.type === 'table') return [b.header.join(' '), ...b.rows.map((r) => r.join(' '))];
    if (b.type === 'list') return b.items;
    return [b.text];
  });
  return parts.join(' ').replace(/\*\*/g, '').trim().split(/\s+/u).filter(Boolean).length;
}

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function inspectPng(buffer) {
  if (buffer.length < 33 || !buffer.subarray(0, 8).equals(PNG_SIGNATURE)) throw new Error('assinatura PNG inválida');
  if (buffer.readUInt32BE(8) !== 13 || buffer.toString('ascii', 12, 16) !== 'IHDR') throw new Error('IHDR inválido');
  const width = buffer.readUInt32BE(16);
  const height = buffer.readUInt32BE(20);
  if (!width || !height) throw new Error('dimensões PNG inválidas');
  let offset = 8;
  let ended = false;
  const imageData = [];
  while (offset + 12 <= buffer.length) {
    const length = buffer.readUInt32BE(offset);
    const end = offset + 12 + length;
    if (end > buffer.length) throw new Error('bloco PNG truncado');
    const type = buffer.toString('ascii', offset + 4, offset + 8);
    if (crc32(buffer.subarray(offset + 4, end - 4)) !== buffer.readUInt32BE(end - 4)) throw new Error('CRC32 PNG inválido');
    if (type === 'IDAT') imageData.push(buffer.subarray(offset + 8, end - 4));
    offset = end;
    if (type === 'IEND') { ended = length === 0 && offset === buffer.length; break; }
  }
  if (!ended || !imageData.length) throw new Error('PNG sem IDAT/IEND válido');
  // Confere a integridade dos dados comprimidos; não modifica o arquivo.
  try {
    if (!zlib.inflateSync(Buffer.concat(imageData), { maxOutputLength: 128 * 1024 * 1024 }).length) throw new Error('vazio');
  } catch {
    throw new Error('dados PNG corrompidos ou imagem descomprimida acima de 128 MB');
  }
  return { width, height };
}

function inspectManual(markdown, blocks, printsDir) {
  const rows = [];
  const alerts = [];
  const add = (label, result, alert = false) => {
    rows.push([label, `${alert ? 'ALERTA: ' : ''}${result}`]);
    if (alert) alerts.push(`${label}: ${result}`);
  };
  const words = countWords(blocks);
  add('Palavras (sem legendas)', String(words), words < 600 || words > 1000);
  const refs = blocks.filter((b) => b.type === 'image');
  const images = new Map();
  const missing = [];
  let existing = 0;
  for (const ref of refs) {
    const file = path.join(printsDir, path.basename(ref.file));
    const badName = /[^a-z0-9._/-]/.test(ref.file);
    add(`Nome ${ref.file}`, badName ? 'contém acento, espaço, maiúscula ou caractere fora do padrão' : 'OK', badName);
    let buffer;
    try { buffer = fs.readFileSync(file); }
    catch (err) {
      if (err.code !== 'ENOENT') throw new Error(`Não foi possível ler ${ref.file} (${err.code || 'erro de leitura'}).`);
      missing.push(ref.file); add(ref.file, 'arquivo faltante', true); continue;
    }
    existing++;
    const kb = buffer.length / 1024;
    add(`Tamanho ${ref.file}`, `${kb.toFixed(1)} KB`, kb > 700);
    try {
      const dimensions = inspectPng(buffer);
      add(`PNG ${ref.file}`, `assinatura/CRC32/dados OK; IHDR ${dimensions.width} × ${dimensions.height} px`, dimensions.width < 1000);
      images.set(ref.file, { uri: `data:image/png;base64,${buffer.toString('base64')}`, ...dimensions });
    } catch (err) {
      add(`PNG ${ref.file}`, err.message, true);
    }
  }
  add('Imagens citadas / existentes / válidas', `${refs.length} / ${existing} / ${images.size}`);
  const placeholders = markdown.match(/\[(?:preencher|confirmar)(?::[^\]\r\n]*)?\]/gi) || [];
  add('Lacunas e confirmações', placeholders.length ? placeholders.join('; ') : 'nenhuma', placeholders.length > 0);
  const pages = words / 450 + 0.4 * refs.length;
  add('Estimativa de páginas (palavras/450 + 0,4 × imagens)', pages.toFixed(2), pages < 3 || pages > 4.5);
  return { rows, alerts, words, refs, images, missing, placeholders, pages };
}

function renderBlocks(blocks, images = new Map()) {
  return blocks.map((b) => {
    if (b.type === 'heading') return `<h${b.level}>${inline(b.text)}</h${b.level}>`;
    if (b.type === 'paragraph') return `<p>${inline(b.text)}</p>`;
    if (b.type === 'list') {
      const tag = b.ordered ? 'ol' : 'ul';
      return `<${tag}>${b.items.map((item) => `<li>${inline(item)}</li>`).join('')}</${tag}>`;
    }
    if (b.type === 'table') {
      return `<table><thead><tr>${b.header.map((cell) => `<th scope="col">${inline(cell)}</th>`).join('')}</tr></thead><tbody>${b.rows.map((row) => `<tr>${row.map((cell) => `<td>${inline(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    }
    if (b.type === 'image') {
      const image = images.get(b.file);
      return `<figure>${image
        ? `<img src="${escapeHtml(image.uri)}" alt="${escapeHtml(b.caption)}" width="${image.width}" height="${image.height}">`
        : `<div class="missing">[INSERIR PRINT: ${escapeHtml(b.caption)}]</div>`
      }<figcaption>${inline(b.caption)}</figcaption></figure>`;
    }
    throw new Error('Bloco Markdown desconhecido.');
  }).join('\n');
}

function makeHtml(blocks, report, date = new Date()) {
  const version = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo' }).format(date);
  return `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(blocks[0].text)}</title>
<style>
@page { size: A4; margin: 2cm; }
* { box-sizing: border-box; }
body { margin: 0 auto; max-width: 17cm; font: 11pt/1.3 Arial, Helvetica, sans-serif; color: #202020; }
h1 { color: #8a1f1f; font-size: 21pt; margin: 0 0 12pt; }
h2 { font-size: 14pt; margin: 14pt 0 6pt; break-after: avoid; page-break-after: avoid; }
h3 { font-size: 12pt; margin: 10pt 0 5pt; break-after: avoid; }
p { margin: 0 0 7pt; orphans: 3; widows: 3; }
ul, ol { padding-left: 18pt; margin: 5pt 0 8pt; }
li { margin: 2pt 0; }
figure { margin: 8pt 0; break-inside: avoid; page-break-inside: avoid; text-align: center; }
img { display: block; max-width: 100%; max-height: 9cm; width: auto; height: auto; object-fit: contain; margin: 0 auto; }
figcaption { font-size: 9pt; margin-top: 4pt; }
table { border-collapse: collapse; width: 100%; margin: 8pt 0; font-size: 11pt; }
thead { display: table-header-group; background: #f0f0f0; }
th, td { border: 1px solid #bbb; text-align: left; vertical-align: top; padding: 5pt; overflow-wrap: anywhere; }
tr { break-inside: avoid; }
.missing { background: #fff3b0; border: 2px dashed #9b7300; padding: 18pt 10pt; color: #503d00; }
footer { border-top: 1px solid #bbb; margin-top: 14pt; padding-top: 6pt; font-size: 9pt; break-inside: avoid; }
@media screen { body { margin: 24px auto; padding: 0 12px; } }
@media print { * { print-color-adjust: exact; -webkit-print-color-adjust: exact; } }
</style></head><body><main>
${renderBlocks(blocks, report.images)}
</main><footer>CRM para Engenharia Civil - Manual simplificado do usuário - versão ${escapeHtml(version)}</footer></body></html>
`;
}

function main(args = process.argv.slice(2)) {
  if (args.some((arg) => !['--verificar', '--estrito'].includes(arg))) throw new Error('Use manual:montar -- [--verificar] [--estrito].');
  const markdown = fs.readFileSync(SOURCE, 'utf8');
  const blocks = parseMarkdown(markdown);
  const printsDir = path.resolve(process.env.MANUAL_PRINTS_DIR || path.join(ROOT, 'docs/manual/prints'));
  const report = inspectManual(markdown, blocks, printsDir);
  console.log('Verificação | Resultado');
  console.log('--- | ---');
  for (const [label, result] of report.rows) console.log(`${label} | ${result}`);
  if (report.missing.length) console.log(`\nArquivos faltantes:\n${report.missing.map((file) => `- ${file}`).join('\n')}`);
  if (args.includes('--estrito') && report.alerts.length) {
    console.log(`\nModo estrito: ${report.alerts.length} alerta(s); saída 1. HTML não alterado.`);
    return 1;
  }
  if (args.includes('--verificar')) console.log('\nSomente verificação: HTML não alterado.');
  else {
    const html = makeHtml(blocks, report);
    fs.writeFileSync(OUTPUT, html, 'utf8');
    console.log(`\nHTML gerado: docs/manual/manual-usuario.html (${Buffer.byteLength(html)} bytes).`);
    if (report.alerts.length) console.log('Prévia com pendências; confira os alertas antes de imprimir.');
  }
  return 0;
}

if (require.main === module) {
  try { process.exitCode = main(); }
  catch (err) {
    console.error(`Manual: ${err.code ? `falha de arquivo (${err.code})` : err.message}`);
    process.exitCode = 1;
  }
}

module.exports = { escapeHtml, parseMarkdown, countWords, crc32, inspectPng, inspectManual, renderBlocks, makeHtml, main };
