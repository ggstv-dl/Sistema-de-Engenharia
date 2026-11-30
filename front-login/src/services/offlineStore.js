const API = import.meta.env.VITE_API_URL || "http://localhost:3000";
export function donoAtual() {
  try {
    const u = JSON.parse(localStorage.getItem("se_user"));
    return u?.id ? `${API}|${u.id}` : null;
  } catch {
    return null;
  }
}
export function offlineAtivo() {
  const dono = donoAtual();
  return !!dono && localStorage.getItem("se_offline_" + dono) === "1";
}
export function definirOffline(ativo) {
  const dono = donoAtual();
  if (!dono) throw Error("Entre novamente para identificar a conta.");
  localStorage.setItem("se_offline_" + dono, ativo ? "1" : "0");
  window.dispatchEvent(new Event("se-offline"));
}
async function abrir() {
  return new Promise((resolve, reject) => {
    const r = indexedDB.open("engenharia-offline", 1);
    r.onupgradeneeded = () => {
      r.result.createObjectStore("dados", { keyPath: "id" });
    };
    r.onsuccess = () => resolve(r.result);
    r.onerror = () =>
      reject(
        Error("Não foi possível abrir o armazenamento deste dispositivo."),
      );
  });
}
async function executar(modo, operacao) {
  const db = await abrir();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction("dados", modo);
      const r = operacao(tx.objectStore("dados"));
      let valor;
      r.onsuccess = () => {
        valor = r.result;
      };
      tx.oncomplete = () => resolve(valor);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () =>
        reject(tx.error || Error("Armazenamento cheio ou indisponível."));
    });
  } finally {
    db.close();
  }
}
export async function guardar(registro) {
  await executar("readwrite", (store) => store.put(registro));
  window.dispatchEvent(new Event("se-offline"));
}
export async function remover(id) {
  const r = await executar("readonly", (s) => s.get(id));
  if (r?.dono !== donoAtual()) throw Error("Registro de outra conta.");
  await executar("readwrite", (s) => s.delete(id));
  window.dispatchEvent(new Event("se-offline"));
}
export async function listarFila() {
  const dono = donoAtual();
  if (!dono) return [];
  const registros = await executar("readonly", (s) => s.getAll());
  if (dono !== donoAtual()) return [];
  return registros
    .filter((r) => r.dono === dono && r.tipo === "diario")
    .sort((a, b) => a.criadoEm - b.criadoEm);
}
export async function limparConta() {
  const dono = donoAtual();
  for (const r of await executar("readonly", (s) => s.getAll()))
    if (r.dono === dono) await remover(r.id);
}
const cacheavel = (path) => /^\/api\/(projetos|diarios)(\?|$)/.test(path);
export async function guardarCache(path, data, dono) {
  if (!cacheavel(path) || !offlineAtivo() || dono !== donoAtual()) return;
  await guardar({
    id: `cache|${dono}|${path}`,
    dono,
    tipo: "cache",
    data,
    criadoEm: Date.now(),
  });
}
export async function lerCache(path) {
  const dono = donoAtual();
  if (!cacheavel(path) || !offlineAtivo()) return undefined;
  const r = await executar("readonly", (s) => s.get(`cache|${dono}|${path}`));
  return r?.data;
}
export async function enfileirar(dados, opcoes = {}) {
  if (!offlineAtivo())
    throw Error(
      "Ative o uso offline em Sincronização antes de guardar registros no dispositivo.",
    );
  const dono = donoAtual();
  const chave = opcoes.requisicao?.chave || crypto.randomUUID();
  const lista = await listarFila();
  if (lista.length >= 50 && !lista.some((r) => r.chave === chave))
    throw Error(
      "A fila tem 50 registros. Sincronize ou remova pendências antes de adicionar outras.",
    );
  const fotos = (dados.fotos || []).map((f) => ({
    id: f.id || crypto.randomUUID(),
    file: f.file || f,
  }));
  const lotes = fotos.map((f) => ({
    id: f.id,
    loteId: opcoes.fotosEnviadas?.get(f.id)?.loteId || crypto.randomUUID(),
  }));
  if (dono !== donoAtual())
    throw Error("A conta mudou. Entre novamente antes de guardar o diário.");
  await guardar({
    id: `diario|${dono}|${chave}`,
    tipo: "diario",
    dono,
    chave,
    dados: { ...dados, fotos },
    lotes,
    criadoEm: Date.now(),
    erro: "",
  });
  return { pendente: true };
}
