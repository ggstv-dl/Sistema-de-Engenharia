import { request } from './api';
import { getToken } from './authService';
export async function buscarPagina(path, filtros, normalizar = v => v, signal) {
  const query = new URLSearchParams();
  for (const [campo, valor] of Object.entries(filtros)) if (valor !== '' && valor !== undefined && valor !== null) query.set(campo, String(valor));
  const resposta = await request(`${path}?${query}`, { token: getToken(), signal });
  return { ...resposta, itens: resposta.itens.map(normalizar) };
}
export function paginaLocal(itens, filtros) {
  const limite = filtros.limite || 20, paginas = Math.max(1, Math.ceil(itens.length / limite)), pagina = Math.min(filtros.pagina || 1, paginas);
  return { itens: itens.slice((pagina - 1) * limite, pagina * limite), total: itens.length, totalGeral: itens.length, pagina, paginas, limite };
}
