import { lerProjetosDemo, gravarProjetosDemo } from "./demo/projetos";
import { buscarPagina, paginaLocal } from "./paginacao";
import { matchesSearch } from "../hooks/useFormUX";
import { ApiError, request } from "./api";
import { getToken } from "./authService";

const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";
const CLIENTES_PATH = "/api/clientes";
const STORAGE_KEY = "se_mock_clientes";

const EXEMPLO = [
  { id: 1, nome: "Construtora Flora", email: "contato@flora.example.com", telefone: "11999991111" },
  { id: 2, nome: "Grupo Alpha", email: "contato@alpha.example.com", telefone: "41999992222" },
  { id: 3, nome: "Porto Belo Empreendimentos", email: "contato@portobelo.example.com", telefone: "47999993333" },
];

function normalizar({ id, nome, email, telefone, compartilhado = false }) {
  return { id, nome, email, telefone, compartilhado };
}

function lerExemplo() {
  try {
    const salvo = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(salvo)) return salvo;
  } catch {
    // sem dados válidos no armazenamento: usa a lista inicial
  }
  return EXEMPLO.map(normalizar);
}

const esperar = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function listarClientes() {
  if (USE_MOCK) {
    await esperar(400);
    return lerExemplo().map(normalizar);
  }
  const resposta = await request(CLIENTES_PATH, { token: getToken() });
  const lista = Array.isArray(resposta) ? resposta : resposta?.clientes ?? [];
  return lista.map(normalizar);
}

export async function criarCliente({ nome, email, telefone }) {
  const dados = {
    nome: nome.trim(),
    email: email.trim().toLowerCase(),
    telefone: telefone.trim(),
  };
  if (USE_MOCK) {
    await esperar(400);
    const lista = lerExemplo();
    if (lista.some((cliente) => cliente.email.toLowerCase() === dados.email)) {
      throw new ApiError("Já existe um cliente com este e-mail.", 409);
    }
    const cliente = { ...dados, id: Math.max(0, ...lista.map((item) => item.id)) + 1 };
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...lista, cliente]));
    return normalizar(cliente);
  }
  const resposta = await request(CLIENTES_PATH, {
    method: "POST",
    body: dados,
    token: getToken(),
  });
  return normalizar(resposta);
}

export async function atualizarCliente(id, { nome, email, telefone }) {
  const dados = { nome: nome.trim(), email: email.trim().toLowerCase(), telefone: telefone.trim() };
  if (USE_MOCK) {
    await esperar(400);
    const lista = lerExemplo();
    const indice = lista.findIndex((cliente) => String(cliente.id) === String(id));
    if (indice < 0) throw new ApiError("Cliente não encontrado.", 404);
    if (lista.some((cliente, i) => i !== indice && cliente.email.toLowerCase() === dados.email)) {
      throw new ApiError("Já existe um cliente com este e-mail.", 409);
    }
    const anterior = lista[indice];
    lista[indice] = { ...anterior, ...dados };
    const projetos = lerProjetosDemo();
    if (Array.isArray(projetos)) {
      localStorage.setItem("se_mock_projetos", JSON.stringify(projetos.map((projeto) =>
        String(projeto.clienteId) === String(id) || projeto.cliente === anterior.nome
          ? { ...projeto, clienteId: id, cliente: dados.nome } : projeto
      )));
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lista));
    return normalizar(lista[indice]);
  }
  return normalizar(await request(`${CLIENTES_PATH}/${encodeURIComponent(id)}`, {
    method: "PUT", body: dados, token: getToken(),
  }));
}

export async function excluirCliente(id) {
  if (USE_MOCK) {
    await esperar(400);
    const lista = lerExemplo();
    const cliente = lista.find((item) => String(item.id) === String(id));
    if (!cliente) throw new ApiError("Cliente não encontrado.", 404);
    const projetos = lerProjetosDemo();
    if (projetos.some((projeto) => String(projeto.clienteId) === String(id) || projeto.cliente === cliente.nome)) {
      throw new ApiError("Este cliente possui projetos vinculados e não pode ser excluído.", 409);
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lista.filter((item) => String(item.id) !== String(id))));
    return;
  }
  await request(`${CLIENTES_PATH}/${encodeURIComponent(id)}`, { method: "DELETE", token: getToken() });
}

export async function listarClientesPaginados(filtros, signal) {
  if (!USE_MOCK) return buscarPagina('/api/clientes', filtros, normalizar, signal);
  const todos = await listarClientes();
  const lista = todos.filter(item => matchesSearch(filtros.busca || '', ...Object.values(item).filter(v => typeof v === 'string'))
    && (!filtros.status || item.status === filtros.status)
    && (!filtros.prioridade || item.prioridade === filtros.prioridade)
    && (!filtros.engenheiro || item.engenheiro === filtros.engenheiro)
    && (!filtros.projetoId || String(item.projetoId) === String(filtros.projetoId))
    && (!filtros.de || item.data >= filtros.de) && (!filtros.ate || item.data <= filtros.ate));
  if (filtros.ordem === 'nome') lista.sort((a,b) => (a.titulo || a.nome).localeCompare(b.titulo || b.nome, 'pt-BR'));
  if (filtros.ordem === 'data') lista.sort((a,b) => (b.dataInicio || '').localeCompare(a.dataInicio || ''));
  if (filtros.ordem === 'prioridade') { const peso = { alta: 0, media: 1, baixa: 2 }; lista.sort((a,b) => peso[a.prioridade] - peso[b.prioridade]); }
  const resultado = paginaLocal(lista, filtros);
  resultado.totalGeral = todos.length;
  return resultado;
}
