import { donoAtual, guardarCache, lerCache } from './offlineStore';
// Cliente HTTP único do front. Nenhuma tela chama fetch direto:
// isso facilita reaproveitar no React Native depois.

const BASE_URL = new URL(import.meta.env.VITE_API_URL || "http://localhost:3000", window.location.origin).href.replace(/\/$/, '');
let callbackNaoAutorizado = null;

export function onNaoAutorizado(callback) {
  callbackNaoAutorizado = callback;
}

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

function tratarNaoAutorizado(status, token) {
  if (status === 401 && token && localStorage.getItem("se_token") === token) {
    callbackNaoAutorizado?.();
  }
}

// body pode ser um objeto (vai como JSON) ou um FormData (envio de arquivos).
export async function request(path, { method = "GET", body, token, signal, headers: extraHeaders = {} } = {}) {
  const dono = donoAtual();
  if (method === 'GET' && !navigator.onLine) { const cache = await lerCache(path); if (cache !== undefined) { window.dispatchEvent(new CustomEvent("se-cache", { detail: { path, cache: true } })); return cache; } }
  const isForm = typeof FormData !== "undefined" && body instanceof FormData;

  // Com FormData o navegador define o Content-Type sozinho (com o "boundary").
  const headers = { ...(isForm ? {} : { "Content-Type": "application/json" }), ...extraHeaders };
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      signal: signal || AbortSignal.timeout(60000),
      headers,
      body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
    });
  } catch {
    if (method === 'GET') { const cache = await lerCache(path); if (cache !== undefined) { window.dispatchEvent(new CustomEvent("se-cache", { detail: { path, cache: true } })); return cache; } }
    throw new ApiError(
      "Não foi possível conectar ao servidor. Verifique sua internet.",
      0
    );
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    // resposta sem corpo JSON
  }

  if (!response.ok) {
    tratarNaoAutorizado(response.status, token);
    if (response.status === 401 && token) throw new ApiError("Confirme seu acesso e tente salvar novamente. Seus dados foram preservados.", 401);
    // O back-end do grupo responde com "mensagem"; aceitamos também "message" e "error".
    const message =
      data?.mensagem ||
      data?.message ||
      data?.error ||
      "Algo deu errado. Tente novamente.";
    throw new ApiError(message, response.status);
  }

  if (method === 'GET') { await guardarCache(path, data, dono).catch(() => {}); window.dispatchEvent(new CustomEvent('se-cache', { detail: { path, cache: false } })); }
  return data;
}

// Baixa um arquivo (PDF, CSV...) e devolve um Blob. Usado pelos relatórios.
export async function requestBlob(path, { token, signal } = {}) {
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, { headers, signal: signal || AbortSignal.timeout(60000) });
  } catch {
    throw new ApiError("Não foi possível conectar ao servidor. Verifique sua internet.", 0);
  }
  if (!response.ok) {
    tratarNaoAutorizado(response.status, token);
    throw new ApiError("Não foi possível baixar o arquivo.", response.status);
  }
  return response.blob();
}

export function caminhoProtegido(url) {
  try {
    const parsed = new URL(url, BASE_URL);
    return parsed.origin === new URL(BASE_URL).origin && parsed.pathname.startsWith('/uploads/') ? parsed.pathname : null;
  } catch { return null; }
}
