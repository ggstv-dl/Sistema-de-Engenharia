import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { listarProjetosPaginados, STATUS, PRIORIDADES } from '../services/projetosService';
import { useListaPaginada } from '../hooks/useListaPaginada';
import { Paginacao, ResultStatus, SuccessNotice } from '../components/UX';
import { IconPlus, IconSearch, IconPencil } from '../components/icons';
import Kanban from '../components/projetos/Kanban';
import ProjetoModal from '../components/projetos/ProjetoModal';
import { formatarData } from '../utils/datas';
const POR_PAGINA = 6;
const rotuloStatus = Object.fromEntries(STATUS.map(s => [s.valor, s.rotulo]));
const rotuloPrioridade = Object.fromEntries(PRIORIDADES.map(s => [s.valor, s.rotulo]));
function Progresso({ valor, nome }) {
  if (valor == null) return <span className="cell-sub">—</span>;
  return (
    <div className="prog">
      <div
        className="meter"
        role="progressbar"
        aria-label={`Progresso de ${nome}`}
        aria-valuenow={valor}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <span style={{ width: `${valor}%` }} />
      </div>
      <span className="prog-num">{valor}%</span>
    </div>
  );
}

export default function Projetos() {
  const [quadro, setQuadro] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const [aviso, setAviso] = useState("");
  const [ordem, setOrdem] = useState("original");

  const [busca, setBusca] = useState("");
  const [status, setStatus] = useState("todos");
  const [prioridade, setPrioridade] = useState("todas");
  const [engenheiro, setEngenheiro] = useState("todos");

  const [modal, setModal] = useState(null); // null | { projeto } (projeto vazio = novo)

  useEffect(() => {
    if (location.state?.novoProjeto) {
      setModal({ projeto: null });
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location, navigate]);

  const { itens: projetos, carregando, erro, carregar, total, totalGeral, pagina: paginaAtual, paginas: totalPaginas, setPagina } = useListaPaginada(listarProjetosPaginados, { busca, status: status === "todos" ? "" : status, prioridade: prioridade === "todas" ? "" : prioridade, engenheiro: engenheiro === "todos" ? "" : engenheiro, ordem }, POR_PAGINA);
  const filtrados = projetos, visiveis = projetos;
  const engenheiros = useMemo(
    () =>
      [...new Set(projetos.map((p) => p.engenheiro).filter(Boolean))].sort(
        (a, b) => a.localeCompare(b, "pt-BR")
      ),
    [projetos]
  );

  const temFiltro =
    busca.trim() !== "" ||
    status !== "todos" ||
    prioridade !== "todas" ||
    engenheiro !== "todos" || ordem !== "original";

  function limparFiltros() {
    setBusca("");
    setStatus("todos");
    setPrioridade("todas");
    setEngenheiro("todos");
    setOrdem("original");
    setPagina(1);
  }

  function aoSalvar() {
    setAviso(modal?.projeto ? "Projeto atualizado com sucesso." : "Projeto cadastrado com sucesso.");
    setModal(null);
    carregar();
  }

  return (
    <>
      <header className="page-header">
        <div>
          <h1>Projetos</h1>
          <p className="page-subtitle">Consulte e gerencie os seus projetos</p>
        </div>
        <div className="page-actions">
          <div className="search">
            <label htmlFor="busca" className="sr-only">
              Buscar projetos
            </label>
            <span className="search-icon">
              <IconSearch size={18} />
            </span>
            <input
              id="busca"
              type="search"
              placeholder="Buscar projetos"
              value={busca}
              onChange={(e) => {
                setBusca(e.target.value);
                setPagina(1);
              }}
            />
          </div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setModal({ projeto: null })}
          >
            <IconPlus size={18} />
            Novo Projeto
          </button>
        </div>
      </header>

      <div className="page-actions projetos-visualizacao" role="group" aria-label="Visualização de projetos"><button type="button" className="btn" aria-pressed={!quadro} onClick={()=>setQuadro(false)}>Lista</button><button type="button" className="btn" aria-pressed={quadro} onClick={()=>setQuadro(true)}>Quadro Kanban</button></div>
      <SuccessNotice message={aviso} onDismiss={() => setAviso("")} />
      <div className="toolbar">
        <div className="chips" role="group" aria-label="Filtrar por status">
          {[{ valor: "todos", rotulo: "Todos" }, ...STATUS].map((s) => (
            <button
              key={s.valor}
              type="button"
              className="chip"
              aria-pressed={status === s.valor}
              onClick={() => {
                setStatus(s.valor);
                setPagina(1);
              }}
            >
              {s.rotulo}
            </button>
          ))}
        </div>

        <div className="selects">
          <label className="select-label">
            <span>Prioridade</span>
            <select
              className="select"
              value={prioridade}
              onChange={(e) => {
                setPrioridade(e.target.value);
                setPagina(1);
              }}
            >
              <option value="todas">Todas</option>
              {PRIORIDADES.map((p) => (
                <option key={p.valor} value={p.valor}>
                  {p.rotulo}
                </option>
              ))}
            </select>
          </label>
          <label className="select-label">
            <span>Engenheiro</span>
            <select
              className="select"
              value={engenheiro}
              onChange={(e) => {
                setEngenheiro(e.target.value);
                setPagina(1);
              }}
            >
              <option value="todos">Todos</option>
              {engenheiros.map((nome) => (
                <option key={nome} value={nome}>
                  {nome}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="ux-filter"><label className="select-label">Ordenar por <select className="select" value={ordem} onChange={e => {setOrdem(e.target.value);setPagina(1);}}><option value="original">Ordem padrão</option><option value="nome">Nome A–Z</option><option value="data">Início mais recente</option><option value="prioridade">Maior prioridade</option></select></label></div>
      {quadro ? <Kanban key={aviso} filtros={{ busca, prioridade: prioridade==='todas'?'':prioridade, engenheiro: engenheiro==='todos'?'':engenheiro, ordem }} status={status} onEditar={p=>setModal({projeto:p})} onMudou={carregar} /> : <>
      <ResultStatus count={total} total={totalGeral} noun="projetos" loading={carregando} error={erro} onClear={temFiltro && filtrados.length > 0 ? limparFiltros : undefined} />
      {carregando && (
        <div className="card" aria-busy="true" aria-label="Carregando projetos">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="skeleton skeleton-row" />
          ))}
        </div>
      )}

      {!carregando && erro && (
        <div className="card state state-error" role="alert">
          <p>{erro}</p>
          <button type="button" className="btn" onClick={carregar}>
            Tentar novamente
          </button>
        </div>
      )}

      {!carregando && !erro && totalGeral === 0 && (
        <div className="card state">
          <p>Nenhum projeto cadastrado.</p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setModal({ projeto: null })}
          >
            Criar primeiro projeto
          </button>
        </div>
      )}

      {!carregando && !erro && totalGeral > 0 && total === 0 && (
        <div className="card state">
          <p>Nenhum projeto encontrado com os filtros aplicados.</p>
          {temFiltro && (
            <button type="button" className="btn" onClick={limparFiltros}>
              Limpar filtros
            </button>
          )}
        </div>
      )}

      {!carregando && !erro && filtrados.length > 0 && (
        <section className="card table-card">
          <div className="table-wrap" tabIndex={0} role="region" aria-label="Tabela de projetos">
            <table className="tabela tabela-projetos tabela-mobile" role="table">
              <caption className="sr-only">Lista de projetos</caption>
              <thead role="rowgroup">
                <tr role="row">
                  <th scope="col">Nome do Projeto</th>
                  <th scope="col">Engenheiro</th>
                  <th scope="col">Status</th>
                  <th scope="col">Prioridade</th>
                  <th scope="col">Progresso</th>
                  <th scope="col">Data Início</th>
                  <th scope="col">
                    <span className="sr-only">Ações</span>
                  </th>
                </tr>
              </thead>
              <tbody role="rowgroup">
                {visiveis.map((p) => (
                  <tr key={p.id} role="row">
                    <td role="cell" data-label="Projeto">
                      <strong>{p.titulo}</strong>
                      <span className="cell-sub">
                        {[p.cliente, p.localizacao].filter(Boolean).join(" • ") || "—"}
                      </span>
                    </td>
                    <td role="cell" data-label="Engenheiro">{p.engenheiro || "—"}</td>
                    <td role="cell" data-label="Status">
                      <span className={`badge badge-${p.status}`}>
                        {rotuloStatus[p.status] ?? p.status}
                      </span>
                    </td>
                    <td role="cell" data-label="Prioridade">
                      <span className={`prio prio-${p.prioridade}`}>
                        {rotuloPrioridade[p.prioridade] ?? p.prioridade}
                      </span>
                    </td>
                    <td role="cell" data-label="Progresso">
                      <Progresso valor={p.progresso} nome={p.titulo} />
                    </td>
                    <td role="cell" data-label="Início">{formatarData(p.dataInicio)}</td>
                    <td role="cell" data-label="Ações">
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label={`Editar ${p.titulo}`}
                        onClick={() => setModal({ projeto: p })}
                      >
                        <IconPencil size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Paginacao pagina={paginaAtual} paginas={totalPaginas} total={total} limite={POR_PAGINA} onChange={setPagina} loading={carregando} />
        </section>
      )}

      </>}
      {modal && (
        <ProjetoModal
          projeto={modal.projeto}
          onClose={() => setModal(null)}
          onSalvo={aoSalvar}
        />
      )}
    </>
  );
}
