const fs = require('node:fs/promises');
const { createReadStream } = require('node:fs');
const path = require('node:path');
const env = require('../config/env');
const ErroHttp = require('../lib/erroHttp');

const tipos = { pdf: 'application/pdf', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png' };

// A autorização por projeto ocorre na API; o bucket nunca é exposto ao navegador.
function criarClienteSupabase({ url, chave, bucket }) {
  const base = `${url.replace(/\/$/, '')}/storage/v1`;
  const headers = { apikey: chave, Authorization: `Bearer ${chave}` };
  let verificacao;

  async function requisitar(rota, opcoes = {}, permiteAusente = false) {
    let resposta;
    try {
      resposta = await fetch(base + rota, { ...opcoes, headers: { ...headers, ...opcoes.headers }, redirect: 'error', signal: AbortSignal.timeout(30000) });
    } catch {
      throw new ErroHttp(503, 'Armazenamento indisponível. Tente novamente.');
    }
    if (resposta.ok) return resposta;
    const erro = await resposta.json().catch(() => ({}));
    const ausente = resposta.status === 404 || Number(erro.statusCode) === 404;
    if (ausente && permiteAusente) return null;
    if (ausente) throw new ErroHttp(404, 'Arquivo indisponível.');
    throw new ErroHttp(503, 'Não foi possível acessar o armazenamento. Confira a configuração e a cota do serviço.');
  }

  async function verificarBucket() {
    if (!verificacao) {
      verificacao = (async () => {
        const resposta = await requisitar(`/bucket/${encodeURIComponent(bucket)}`);
        const dados = await resposta.json();
        if (dados.public !== false) throw new ErroHttp(503, 'O bucket de arquivos deve ser privado.');
      })().catch(erro => { verificacao = null; throw erro; });
    }
    await verificacao;
  }
  function objeto(nome) {
    if (nome !== path.basename(nome) || nome === '.' || nome === '..') throw new ErroHttp(404, 'Arquivo não encontrado.');
    return `${encodeURIComponent(bucket)}/${encodeURIComponent(nome)}`;
  }
  return {
    verificarBucket,
    async salvar(arquivo) {
      await verificarBucket();
      const corpo = createReadStream(arquivo.path);
      try {
        const resposta = await requisitar(`/object/${objeto(arquivo.filename)}`, {
          method: 'POST', body: corpo, duplex: 'half',
          headers: { 'Content-Type': tipos[path.extname(arquivo.filename).slice(1)] || 'application/octet-stream', 'x-upsert': 'false' },
        });
        await resposta.arrayBuffer();
      } finally { corpo.destroy(); }
    },
    async baixar(nome) {
      await verificarBucket();
      return requisitar(`/object/authenticated/${objeto(nome)}`);
    },
    async remover(nome) {
      await verificarBucket();
      const resposta = await requisitar(`/object/${objeto(nome)}`, { method: 'DELETE' }, true);
      if (resposta) await resposta.arrayBuffer();
    },
  };
}

let cliente;
function remoto() {
  if (env.storageDriver !== 'supabase') throw new ErroHttp(503, 'Configure o armazenamento Supabase para acessar este arquivo.');
  return cliente ||= criarClienteSupabase(env.supabase);
}
async function salvar(arquivo) {
  if (env.storageDriver === 'supabase') await remoto().salvar(arquivo);
  return env.storageDriver;
}
async function remover(driver, nome) {
  if (driver === 'supabase') return remoto().remover(nome);
  if (driver !== 'local') throw new ErroHttp(503, 'Armazenamento desconhecido.');
  await fs.unlink(path.join(env.uploadDir, path.basename(nome))).catch(erro => { if (erro.code !== 'ENOENT') throw erro; });
}
module.exports = { criarClienteSupabase, salvar, remover, baixarRemoto: nome => remoto().baixar(nome), verificar: async () => { if (env.storageDriver === 'supabase') await remoto().verificarBucket(); } };
