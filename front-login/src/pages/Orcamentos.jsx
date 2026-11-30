import { lazy, Suspense, useEffect, useState } from 'react';
import { useListaPaginada } from '../hooks/useListaPaginada';
import { Paginacao, SearchField, ResultStatus, SuccessNotice } from '../components/UX';
import { listarOrcamentosPaginados, totais, moeda, STATUS_ORC } from '../services/orcamentosService';
import { listarProjetos } from '../services/projetosService';
import { IconPlus } from '../components/icons';
import { formatarData } from '../utils/datas';
import OrcamentoRealModal from '../components/orcamentos/OrcamentoRealModal';
const OrcamentoModal = lazy(() => import('../components/orcamentos/OrcamentoDemoModal'));
const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';
const ROTULO_STATUS = Object.fromEntries(STATUS_ORC.map(s => [s.valor, s.rotulo]));
export default function Orcamentos() {
  const [projetos, setProjetos] = useState([]);
  const [filtro, setFiltro] = useState("todos");
  const [busca, setBusca] = useState("");
  const [ordem, setOrdem] = useState("original");
  const [avisoLista, setAvisoLista] = useState("");
  const [aberto, setAberto] = useState(null); // null = fechado, "novo" ou o orçamento

  const { itens: lista, carregando, erro, carregar, total, totalGeral: totalOriginal, soma: totalGeral = 0, pagina, paginas, setPagina } = useListaPaginada(listarOrcamentosPaginados, { busca, ordem, status: USE_MOCK && filtro !== "todos" ? filtro : "" }, 12);
  const filtrados = lista;
  useEffect(() => { if (USE_MOCK) listarProjetos().then(setProjetos).catch(() => setProjetos([])); }, []);
  const temFiltro = busca || filtro !== "todos" || ordem !== "original";
  function limparFiltros() { setBusca(""); setFiltro("todos"); setOrdem("original"); }
  function aoMudar(message) { if (message) setAvisoLista(message); carregar(); }

  return (
    <>
      <header className="page-header">
        <div>
          <h1>Orçamentos</h1>
          <p className="page-subtitle">{USE_MOCK ? "Monte o orçamento com preços SINAPI e envie ao cliente" : "Cadastre e consulte os orçamentos dos seus projetos"}</p>
        </div>
        <div className="page-actions">
          <button type="button" className="btn btn-primary" onClick={() => setAberto("novo")}>
            <IconPlus size={18} />
            Novo Orçamento
          </button>
        </div>
      </header>

      <SuccessNotice message={avisoLista} onDismiss={() => setAvisoLista("")} />
      <div className="ux-filter"><SearchField label="Buscar orçamentos" value={busca} onChange={setBusca} />
      <label className="select-label">Ordenar por <select className="select" value={ordem} onChange={e => setOrdem(e.target.value)}><option value="original">Ordem padrão</option><option value="maior">Maior valor</option><option value="menor">Menor valor</option></select></label></div>
      <ResultStatus count={total} total={totalOriginal} noun="orçamentos" loading={carregando} error={erro} onClear={temFiltro && filtrados.length > 0 ? limparFiltros : undefined} />
      {USE_MOCK && <div className="toolbar">
        <div className="chips" role="group" aria-label="Filtrar por situação">
          {[{ valor: "todos", rotulo: "Todos" }, ...STATUS_ORC].map((s) => (
            <button
              key={s.valor}
              type="button"
              className="chip"
              aria-pressed={filtro === s.valor}
              onClick={() => setFiltro(s.valor)}
            >
              {s.rotulo}
            </button>
          ))}
        </div>
      </div>}

      {carregando && <div className="skeleton skeleton-card" aria-busy="true" aria-label="Carregando orçamentos" />}

      {!carregando && erro && (
        <div className="card state state-error" role="alert">
          <p>{erro}</p>
          <button type="button" className="btn" onClick={carregar}>
            Tentar de novo
          </button>
        </div>
      )}

      {!carregando && !erro && totalOriginal === 0 && (
        <div className="card state">
          <p>{USE_MOCK ? "Nenhum orçamento criado." : "Nenhum orçamento ainda."}</p>
          <button type="button" className="btn btn-primary" onClick={() => setAberto("novo")}>
            Criar primeiro orçamento
          </button>
        </div>
      )}

      {!carregando && !erro && totalOriginal > 0 && total === 0 && (
        <div className="card state">
          <p>Nenhum orçamento encontrado com os filtros aplicados.</p>
          <button type="button" className="btn" onClick={limparFiltros}>
            Limpar filtros
          </button>
        </div>
      )}

      {!carregando && !erro && filtrados.length > 0 && (
        <div className="card table-card">
          <div className="table-wrap" tabIndex={0} role="region" aria-label="Tabela de orçamentos">
            <table className="tabela tabela-mobile" role="table">
              <thead role="rowgroup">
                <tr role="row">
                  <th>{USE_MOCK ? "Número" : "Nome"}</th>
                  <th>Projeto / Cliente</th>
                  <th>Criado em</th>
                  {USE_MOCK && <th>Validade</th>}
                  {USE_MOCK && <th className="num">Itens</th>}
                  <th className="num">Total</th>
                  {USE_MOCK && <th>Situação</th>}
                  <th>
                    <span className="sr-only">Ações</span>
                  </th>
                </tr>
              </thead>
              <tbody role="rowgroup">
                {filtrados.map((o) => (
                  <tr key={o.id} role="row">
                    <td role="cell" data-label={USE_MOCK ? "Número" : "Nome"}>
                      <strong>{USE_MOCK ? o.numero : o.nome}</strong>
                    </td>
                    <td className="orc-projeto" role="cell" data-label="Projeto / Cliente">
                      {o.projeto}
                      <span className="cell-sub">{o.cliente}</span>
                    </td>
                    <td role="cell" data-label="Criado em">{USE_MOCK ? formatarData(o.criadoEm) : o.criadoEm}</td>
                    {USE_MOCK && <td role="cell" data-label="Validade">{formatarData(o.validade)}</td>}
                    {USE_MOCK && <td className="num" role="cell" data-label="Itens">{o.itens.length}</td>}
                    <td className="num" role="cell" data-label="Total">
                      <strong>{moeda(USE_MOCK ? totais(o).total : o.valor)}</strong>
                    </td>
                    {USE_MOCK && <td role="cell" data-label="Situação">
                      <span className={`badge badge-orc-${o.status}`}>{ROTULO_STATUS[o.status] ?? o.status}</span>
                    </td>}
                    <td role="cell" data-label="Ações">
                      <button type="button" className="btn btn-sm" onClick={() => setAberto(o)}>
                        Abrir
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="table-footer">
            <span className="cell-sub">
              {total} {total === 1 ? "orçamento" : "orçamentos"}
            </span>
            <strong>Soma dos orçamentos filtrados: {moeda(totalGeral)}</strong>
          </div>
        </div>
      )}

      {!carregando && !erro && <Paginacao pagina={pagina} paginas={paginas} total={total} limite={12} onChange={setPagina} loading={carregando} />}

      {aberto && <Suspense fallback={<p role="status">Carregando formulário…</p>}>{(
        USE_MOCK ? <OrcamentoModal
          inicial={aberto === "novo" ? null : aberto}
          projetos={projetos}
          onClose={() => setAberto(null)}
          onMudou={aoMudar}
        /> : <OrcamentoRealModal
          inicial={aberto === "novo" ? null : aberto}
          onClose={() => setAberto(null)}
          onMudou={aoMudar}
        />
      )}</Suspense>}
    </>
  );
}
