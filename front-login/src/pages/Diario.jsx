import { useCallback, useEffect, useState } from 'react';
import { listarDiariosPaginados } from '../services/diarioService';
import { listarProjetos } from '../services/projetosService';
import { useListaPaginada } from '../hooks/useListaPaginada';
import { Paginacao, SearchField, ResultStatus, SuccessNotice } from '../components/UX';
import { IconPlus } from '../components/icons';
import DiarioModal from '../components/diario/DiarioModal';
import { CardRegistro, DetalheModal } from '../components/diario/Registro';
const POR_LOTE = 4;
export default function Diario() {
  const [projetos, setProjetos] = useState([]);

  const [filtro, setFiltro] = useState("todos");
  const [busca, setBusca] = useState("");
  const [de, setDe] = useState("");
  const [ate, setAte] = useState("");
  const [aviso, setAviso] = useState("");
  const [erroProjetos, setErroProjetos] = useState("");
  const [carregandoProjetos, setCarregandoProjetos] = useState(true);
  const carregarProjetos = useCallback(async () => {
    setCarregandoProjetos(true); setErroProjetos("");
    try { setProjetos(await listarProjetos()); }
    catch (e) { setErroProjetos(e.message || "Não foi possível carregar projetos."); }
    finally { setCarregandoProjetos(false); }
  }, []);

  const [novo, setNovo] = useState(false);
  const [vendo, setVendo] = useState(null);

  const { itens: registros, carregando, erro, carregar, total, totalGeral, pagina, paginas, setPagina } = useListaPaginada(listarDiariosPaginados, { busca, projetoId: filtro === "todos" ? "" : filtro, de, ate }, POR_LOTE);
  useEffect(() => { carregarProjetos(); }, [carregarProjetos]);
  const filtrados = registros, visiveis = registros;

  const temFiltro = filtro !== "todos" || busca || de || ate;
  function limparFiltros() { setFiltro("todos"); setBusca(""); setDe(""); setAte(""); setPagina(1); }
  function aoSalvar(resultado) {
    setAviso(resultado?.pendente ? "Registro guardado neste dispositivo. Acompanhe o envio em Sincronização." : "Registro de diário de obra salvo com sucesso.");
    setNovo(false);
    carregar();
  }

  return (
    <>
      <header className="page-header">
        <div>
          <h1>Diário de Obra</h1>
          <p className="page-subtitle">Registros diários das atividades de campo</p>
        </div>
        <div className="page-actions">
          <label className="sr-only" htmlFor="filtro-projeto">
            Filtrar por projeto
          </label>
          <select
            id="filtro-projeto"
            className="select select-wide"
            value={filtro}
            onChange={(e) => {
              setFiltro(e.target.value);
              setPagina(1);
            }}
          >
            <option value="todos">Todos os Projetos</option>
            {projetos.map((projeto) => (
              <option key={projeto.id} value={projeto.id}>
                {projeto.titulo}
              </option>
            ))}
          </select>
          <button type="button" className="btn btn-primary" onClick={() => setNovo(true)} disabled={carregandoProjetos || Boolean(erroProjetos)}>
            <IconPlus size={18} />
            Novo Registro
          </button>
        </div>
      </header>

      <SuccessNotice message={aviso} onDismiss={() => setAviso("")} />
      {erroProjetos && <div className="ux-offline" role="alert">{erroProjetos} <button type="button" className="btn btn-sm" onClick={carregarProjetos}>Recarregar projetos</button></div>}
      <div className="ux-filter diario-filtros">
        <SearchField label="Buscar registros" value={busca} onChange={v => {setBusca(v);setPagina(1);}} />
        <label className="select-label">De <input className="select" type="date" value={de} max={ate || undefined} onChange={e => {setDe(e.target.value);setPagina(1);}} /></label>
        <label className="select-label">Até <input className="select" type="date" value={ate} min={de || undefined} onChange={e => {setAte(e.target.value);setPagina(1);}} /></label>
      </div>
      {de && ate && de > ate && <p role="alert">A data inicial deve ser anterior ou igual à final.</p>}
      <ResultStatus count={total} total={totalGeral} noun="registros" loading={carregando} error={erro} onClear={temFiltro && filtrados.length > 0 ? limparFiltros : undefined} />
      {carregando && (
        <div className="diario-list" aria-busy="true" aria-label="Carregando registros">
          {[0, 1, 2].map((i) => (
            <div key={i} className="skeleton skeleton-card" />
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
          <p>Nenhum diário de obra cadastrado.</p>
          <button type="button" className="btn btn-primary" onClick={() => setNovo(true)} disabled={carregandoProjetos || Boolean(erroProjetos)}>
            Registrar primeiro diário
          </button>
        </div>
      )}

      {!carregando && !erro && totalGeral > 0 && total === 0 && (
        <div className="card state">
          <p>Nenhum registro encontrado com os filtros aplicados.</p>
          <button type="button" className="btn" onClick={limparFiltros}>
            Limpar filtros
          </button>
        </div>
      )}

      {!carregando && !erro && filtrados.length > 0 && (
        <div className="diario-list">
          {visiveis.map((r) => (
            <CardRegistro key={r.id} registro={r} onVer={setVendo} />
          ))}

          <Paginacao pagina={pagina} paginas={paginas} total={total} limite={POR_LOTE} onChange={setPagina} loading={carregando} />
        </div>
      )}

      {novo && <DiarioModal projetos={projetos} onClose={() => setNovo(false)} onSalvo={aoSalvar} />}
      {vendo && <DetalheModal registro={vendo} onClose={() => setVendo(null)} />}
    </>
  );
}
