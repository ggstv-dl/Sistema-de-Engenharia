'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

function git(raiz, args) {
  return execFileSync('git', args, { cwd: raiz, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 15000, maxBuffer: 16 * 1024 * 1024 });
}
function proibido(arquivo) {
  const nome = path.posix.basename(arquivo);
  return (/^\.env(?:\..+)?$/i.test(nome) && nome !== '.env.example') ||
    /(^|\/)(node_modules|uploads|backups?|dumps?)(\/|$)/i.test(arquivo) ||
    /\.(sql(?:\.(?:gz|bz2|xz|zip))?|mp4|mkv|webm|bak|backup|dump)$/i.test(nome) ||
    /^(backup|dump)([._-]|$)/i.test(nome) ||
    /^docs\/validacao\/dados\/(respostas|observacoes).*\.csv$/i.test(arquivo);
}
function editor(arquivo) {
  const nome = path.posix.basename(arquivo);
  return /\.swp$|~$/.test(nome) || nome.startsWith('.#');
}
function situacaoGit(saida) {
  const partes = saida.split('\0');
  const entradas = [];
  for (let i = 0; i < partes.length; i += 1) {
    if (!partes[i]) continue;
    const estado = partes[i].slice(0, 2);
    const arquivo = partes[i].slice(3);
    const origem = /[RC]/.test(estado) ? partes[++i] : null;
    entradas.push({ estado, arquivo, origem });
  }
  return entradas;
}
function segredos(texto, arquivo) {
  const achados = new Map();
  const sensivel = /^(?:[\w$]+\.)?(?:senha[\w$]*|password|passwd|pwd|token|access[_-]?token|refresh[_-]?token|jwt[_-]?secret|api[_-]?key|client[_-]?secret|private[_-]?key|access[_-]?key|[A-Z][A-Z0-9]*_(?:PASSWORD|TOKEN|SECRET|KEY))$/i;
  const exemploArquivo = /(^|\/)\.env\.example$|^prisma\/seed\.js$|^scripts\/(smoke|prints-preparar|validacao-preparar)\.js$|^docs\/postman\//.test(arquivo);
  function guardar(campo, valor, linha, forte = false) {
    if (/^(?:errors?|erros?)\./i.test(campo) || (/_KEY$/i.test(campo) && /^se_[a-z_]+$/i.test(valor))) return;
    if (!valor || !valor.trim() || /\$\{|\{\{|<[^>]+>|^undefined$|^null$/i.test(valor)) return;
    const exemplo = !forte && (exemploArquivo || /exemplo|example|troque|changeme|placeholder|mock|fict[ií]ci|desenvolvimento.local|^teste$/i.test(valor) || (campo === 'CREDENCIAL_EM_TABELA' && arquivo === 'README.md' && /## Usuários do seed/.test(texto)));
    const chave = `${linha}:${campo}`;
    achados.set(chave, { arquivo, linha, campo, exemplo });
  }
  const linhas = texto.split(/\r?\n/);
  let colunas = null;
  for (let i = 0; i < linhas.length; i += 1) {
    const linha = linhas[i];
    const atribuicao = /["'`]?([\w.-]+)["'`]?\s*[:=]\s*(["'`])((?:\\.|(?!\2)[^\\\r\n])*)\2/g;
    for (const m of linha.matchAll(atribuicao)) if (sensivel.test(m[1])) guardar(m[1], m[3], i + 1);
    const env = linha.match(/^\s*([A-Z][A-Z0-9_]*)\s*=\s*([^#\r\n]+)/);
    if (env && sensivel.test(env[1])) guardar(env[1], env[2].trim().replace(/^["']|["']$/g, ''), i + 1);
    for (const m of linha.matchAll(/\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b/g)) guardar('JWT_LITERAL', m[0], i + 1, true);
    for (const m of linha.matchAll(/\bBearer\s+[A-Za-z0-9._-]{16,}/g)) guardar('BEARER_LITERAL', m[0], i + 1, true);
    if (/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/.test(linha)) guardar('PRIVATE_KEY', 'material privado', i + 1, true);
    for (const m of linha.matchAll(/\b(?:AIza[A-Za-z0-9_-]{30,}|(?:sk|ghp|github_pat)[-_][A-Za-z0-9_-]{20,})\b/g)) guardar('API_KEY', m[0], i + 1, true);
    for (const m of linha.matchAll(/postgres(?:ql)?:\/\/[^\s/:]+:([^\s/@]+)@/g)) guardar('DATABASE_URL', m[1], i + 1);
    if (/\.md$/i.test(arquivo) && linha.trim().startsWith('|')) {
      const celulas = linha.split('|').slice(1, -1).map(c => c.trim());
      const cabecalho = celulas.map((c, n) => /^(?:senha|password|token)$/i.test(c.replace(/[*`]/g, '')) ? n : -1).filter(n => n >= 0);
      if (cabecalho.length) colunas = cabecalho;
      else if (colunas && !celulas.every(c => /^[-: ]+$/.test(c))) {
        for (const n of colunas) if (celulas[n] && /`[^`]+`|\b\d{4,}\b/.test(celulas[n])) guardar('CREDENCIAL_EM_TABELA', celulas[n], i + 1);
      }
    } else colunas = null;
  }
  if (/\.json$/i.test(arquivo)) {
    let objeto;
    try { objeto = JSON.parse(texto); } catch { return [...achados.values()]; }
    const visitar = valor => {
      if (!valor || typeof valor !== 'object') return;
      if (typeof valor.key === 'string' && sensivel.test(valor.key) && typeof valor.value === 'string' && valor.value.trim()) {
        const inicioCampo = texto.indexOf(JSON.stringify(valor.key));
        const local = texto.indexOf(JSON.stringify(valor.value), Math.max(0, inicioCampo));
        guardar(valor.key, valor.value, local < 0 ? 1 : texto.slice(0, local).split('\n').length);
      }
      for (const filho of Object.values(valor)) if (filho && typeof filho === 'object') visitar(filho);
    };
    visitar(objeto);
  }
  return [...achados.values()];
}
function scriptsReadme(texto, pacotes) {
  const encontrados = [];
  let escopo = 'raiz';
  for (const [indice, linha] of texto.split(/\r?\n/).entries()) {
    if (/^#{1,6}\s/.test(linha)) escopo = /front/i.test(linha) ? 'front-login' : 'raiz';
    if (/^\s*cd\s+front-login\s*$/.test(linha) || /^No front,/.test(linha)) escopo = 'front-login';
    if (/^Na raiz,/.test(linha)) escopo = 'raiz';
    const definicao = linha.match(/^\| `([\w:-]+)` \| `[^`]+` \|$/);
    if (definicao) encontrados.push({ linha: indice + 1, pacote: escopo, nome: definicao[1], existe: Boolean(pacotes[escopo]?.scripts?.[definicao[1]]) });
    for (const m of linha.matchAll(/\bnpm\s+(?:--prefix\s+([\w./-]+)\s+)?(?:run\s+([\w:-]+)|(start)\b)/g)) {
      const pacote = m[1] || (/docker\s+compose\s+exec\s+api\s*$/.test(linha.slice(0, m.index)) ? 'raiz' : escopo);
      const nome = m[2] || m[3];
      encontrados.push({ linha: indice + 1, pacote, nome, existe: Boolean(pacotes[pacote]?.scripts?.[nome]) });
    }
  }
  return encontrados;
}
function listarPdf(pasta, raiz = pasta) {
  if (!fs.existsSync(pasta)) return [];
  return fs.readdirSync(pasta, { withFileTypes: true }).flatMap(item => {
    const caminho = path.join(pasta, item.name);
    if (item.isDirectory()) return listarPdf(caminho, raiz);
    return item.isFile() && /\.pdf$/i.test(item.name) ? [caminho] : [];
  });
}
function conferir(raiz) {
  const tabela = [];
  const adicionar = (item, situacao, acao) => tabela.push({ item, situacao, acao });
  let arquivos;
  try {
    arquivos = git(raiz, ['ls-files', '-z']).split('\0').filter(Boolean);
    const branch = git(raiz, ['branch', '--show-current']).trim();
    adicionar('Branch atual', branch === 'main' ? 'OK' : 'ATENÇÃO', branch === 'main' ? 'main.' : `Atual: ${branch || 'HEAD destacado'}; integrar em main pelo roteiro.`);
    const estado = situacaoGit(git(raiz, ['status', '--porcelain=v1', '-z', '--untracked-files=all']));
    const alteracoes = estado.filter(e => !editor(e.arquivo) || (e.origem && !editor(e.origem)));
    adicionar('Árvore de trabalho', alteracoes.length ? 'ATENÇÃO' : 'OK', alteracoes.length ? alteracoes.map(e => `${e.estado.trim()} ${e.arquivo}${e.origem ? ' (origem: ' + e.origem + ')' : ''}`).join('; ') : 'Sem alterações além dos arquivos de troca ignorados pelo verificador.');
    let referencia;
    try { referencia = git(raiz, ['rev-parse', '--verify', 'refs/tags/v1.0^{commit}']).trim(); }
    catch (erro) {
      if (![1, 128].includes(erro.status)) throw erro;
      adicionar('Tag v1.0 local', 'FALHA', 'Ausente; criar somente após integrar e revisar, conforme docs/entrega.md.');
    }
    if (referencia) {
      const head = git(raiz, ['rev-parse', 'HEAD']).trim();
      adicionar('Tag v1.0 local', referencia === head ? 'OK' : 'ATENÇÃO', referencia === head ? 'Aponta para HEAD.' : 'Aponta para outro commit; revisar a versão sem sobrescrever automaticamente.');
    }
  } catch (erro) {
    adicionar('Leitura do Git', 'FALHA', `NÃO VERIFICADO: Git indisponível (${erro.code || 'saída ' + erro.status}); executar dentro do repositório com Git acessível.`);
  }
  if (arquivos) {
    const proibidos = arquivos.filter(proibido);
    adicionar('Arquivos rastreados proibidos', proibidos.length ? 'FALHA' : 'OK', proibidos.length ? proibidos.join('; ') + '. Regra literal: SQL de migration e CSV de modelo também são sinalizados; confirmar política sem apagar fontes.' : 'Nenhum padrão proibido no índice atual.');
    const achados = [];
    for (const arquivo of arquivos) {
      const caminho = path.join(raiz, arquivo);
      if (!fs.existsSync(caminho)) continue;
      const conteudo = fs.readFileSync(caminho);
      if (!conteudo.includes(0)) achados.push(...segredos(conteudo.toString('utf8'), arquivo));
    }
    const reais = achados.filter(a => !a.exemplo);
    const exemplos = achados.filter(a => a.exemplo);
    adicionar('Literais sensíveis suspeitos', reais.length ? 'FALHA' : 'OK', reais.length ? reais.map(a => `${a.arquivo}:${a.linha} — ${a.campo}`).join('; ') + '. Revisar sem expor valores; a classificação é heurística.' : 'Nenhum literal suspeito fora dos exemplos reconhecidos; inspeção heurística, não cobre histórico nem detecta todo segredo possível.');
    adicionar('Exemplos e credenciais fictícias', exemplos.length ? 'ATENÇÃO' : 'OK', exemplos.length ? exemplos.map(a => `${a.arquivo}:${a.linha} — ${a.campo}`).join('; ') + '. Conferir que continuam fictícios; valores omitidos.' : 'Nenhum literal de exemplo detectado.');
  }
  const ler = arquivo => fs.readFileSync(path.join(raiz, arquivo), 'utf8');
  const obrigatorios = ['README.md', 'docs/contrato-api.md', 'docs/postman/crm-engenharia.postman_collection.json', 'docs/manual/manual-usuario.md', 'docs/video/roteiro-video.md', 'docs/documento-final/secoes-26-31.md', 'docs/ux/auditoria-ui-ux.md'];
  for (const arquivo of obrigatorios) adicionar(arquivo, fs.existsSync(path.join(raiz, arquivo)) ? 'OK' : 'ATENÇÃO', fs.existsSync(path.join(raiz, arquivo)) ? 'Arquivo presente; conteúdo e revisão final exigem conferência.' : 'Providenciar o material real antes da entrega.');
  const pdfs = listarPdf(path.join(raiz, 'docs')).map(f => path.relative(raiz, f).split(path.sep).join('/'));
  adicionar('PDF em docs/', pdfs.length ? 'OK' : 'ATENÇÃO', pdfs.length ? pdfs.join('; ') + '. A amostra Postman não substitui Documento Técnico ou manual final.' : 'Exportar e revisar os PDFs dos entregáveis.');
  if (fs.existsSync(path.join(raiz, 'README.md'))) {
    const readme = ler('README.md');
    for (const marcador of ['[preencher', 'TODO']) {
      const linhas = readme.split(/\r?\n/).flatMap((linha, n) => linha.includes(marcador) ? [n + 1] : []);
      adicionar(`README: ${marcador}`, linhas.length ? 'ATENÇÃO' : 'OK', linhas.length ? `Linhas ${linhas.join(', ')}; resolver com dados reais, sem ocultar pendências.` : 'Nenhuma ocorrência.');
    }
    const pacotes = { raiz: JSON.parse(ler('package.json')), 'front-login': JSON.parse(ler('front-login/package.json')) };
    const faltantes = scriptsReadme(readme, pacotes).filter(e => !e.existe);
    adicionar('Scripts npm do README', faltantes.length ? 'FALHA' : 'OK', faltantes.length ? faltantes.map(e => `README.md:${e.linha} — ${e.pacote}/${e.nome}`).join('; ') : 'Todos os scripts npm citados existem no pacote correspondente.');
  }
  return tabela;
}
function imprimir(tabela) {
  const seguro = s => String(s).replace(/\|/g, '/').replace(/[\r\n\t]/g, ' ');
  console.log('Item | Situação (OK / ATENÇÃO / FALHA) | O que fazer');
  console.log('--- | --- | ---');
  for (const linha of tabela) console.log(`${seguro(linha.item)} | ${linha.situacao} | ${seguro(linha.acao)}`);
  console.log(`Resumo: ${tabela.filter(l => l.situacao === 'OK').length} OK; ${tabela.filter(l => l.situacao === 'ATENÇÃO').length} ATENÇÃO; ${tabela.filter(l => l.situacao === 'FALHA').length} FALHA.`);
}
if (require.main === module) {
  try {
    const tabela = conferir(path.resolve(__dirname, '..'));
    imprimir(tabela);
    process.exitCode = tabela.some(l => l.situacao === 'FALHA') ? 1 : 0;
  } catch (erro) {
    imprimir([{ item: 'Execução do verificador', situacao: 'FALHA', acao: `Não foi possível concluir (${erro.code || 'arquivo inválido'}). Confira arquivos, JSON dos pacotes e permissões; nenhum conteúdo sensível foi exibido.` }]);
    process.exitCode = 1;
  }
}
module.exports = { conferir, imprimir, proibido, editor, situacaoGit, segredos, scriptsReadme };
