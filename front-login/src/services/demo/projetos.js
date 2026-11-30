const STORAGE_KEY = "se_mock_projetos";
const EXEMPLO = [
  { id: 1, clienteId: 1, titulo: "Residencial Flora", cliente: "Construtora Flora", engenheiro: "Eng. Carlos", localizacao: "São Paulo, SP", status: "em_andamento", prioridade: "alta", progresso: 65, dataInicio: "2026-01-12" },
  { id: 2, clienteId: 2, titulo: "Edifício Alpha", cliente: "Grupo Alpha", engenheiro: "Eng. Maria", localizacao: "Curitiba, PR", status: "planejamento", prioridade: "media", progresso: 10, dataInicio: "2026-03-05" },
  { id: 3, clienteId: 3, titulo: "Condomínio Porto Belo", cliente: "Porto Belo Empreendimentos", engenheiro: "Eng. Maria", localizacao: "Itajaí, SC", status: "em_andamento", prioridade: "alta", progresso: 45, dataInicio: "2025-11-22" },
  { id: 4, titulo: "Reforma Central Park", cliente: "Central Park Administradora", engenheiro: "Eng. Carlos", localizacao: "São Paulo, SP", status: "concluido", prioridade: "baixa", progresso: 100, dataInicio: "2025-10-10" },
  { id: 5, titulo: "Galpão Norte", cliente: "Logística Norte", engenheiro: "Eng. Ricardo", localizacao: "Balsas, MA", status: "em_andamento", prioridade: "media", progresso: 30, dataInicio: "2026-02-02" },
  { id: 6, titulo: "Ponte Rio Verde", cliente: "Prefeitura de Rio Verde", engenheiro: "Eng. Ricardo", localizacao: "Rio Verde, GO", status: "em_andamento", prioridade: "alta", progresso: 80, dataInicio: "2025-12-01" },
  { id: 7, titulo: "Shopping Aurora", cliente: "Aurora Shopping S.A.", engenheiro: "Eng. Carlos", localizacao: "Goiânia, GO", status: "planejamento", prioridade: "alta", progresso: 5, dataInicio: "2026-04-15" },
  { id: 8, titulo: "Escola Municipal Vila Nova", cliente: "Prefeitura de Balsas", engenheiro: "Eng. Maria", localizacao: "Balsas, MA", status: "concluido", prioridade: "media", progresso: 100, dataInicio: "2025-08-18" },
  { id: 9, titulo: "Residencial Bela Vista", cliente: "Bela Vista Incorporadora", engenheiro: "Eng. Ricardo", localizacao: "Teresina, PI", status: "cancelado", prioridade: "baixa", progresso: 20, dataInicio: "2025-09-09" },
  { id: 10, titulo: "Clínica São Lucas", cliente: "Clínica São Lucas", engenheiro: "Eng. Carlos", localizacao: "Imperatriz, MA", status: "em_andamento", prioridade: "media", progresso: 55, dataInicio: "2026-01-26" },
  { id: 11, titulo: "Armazém Cerrado", cliente: "Agro Cerrado", engenheiro: "Eng. Ricardo", localizacao: "Uruçuí, PI", status: "planejamento", prioridade: "baixa", progresso: 0, dataInicio: "2026-05-04" },
  { id: 12, titulo: "Centro Esportivo Municipal", cliente: "Prefeitura de Balsas", engenheiro: "Eng. Maria", localizacao: "Balsas, MA", status: "em_andamento", prioridade: "media", progresso: 70, dataInicio: "2025-10-30" },
];

export function lerProjetosDemo() {
  try {
    const salvo = localStorage.getItem(STORAGE_KEY);
    if (salvo) { const lista = JSON.parse(salvo); if (Array.isArray(lista)) return lista; }
  } catch {
    // sem armazenamento: usa os dados originais
  }
  return EXEMPLO.map((p) => ({ ...p }));
}

export function gravarProjetosDemo(lista) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lista));
  } catch {
    throw new Error("Não foi possível salvar a demonstração no navegador. Libere espaço e tente novamente.");
  }
}
