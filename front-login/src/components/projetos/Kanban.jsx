import { useState } from "react";
import {
  listarProjetosPaginados,
  STATUS,
  moverEtapaProjeto,
} from "../../services/projetosService";
import { useListaPaginada } from "../../hooks/useListaPaginada";
import { Paginacao } from "../UX";
function Coluna({ status, filtros, onMover, onEditar, busy }) {
  const {
    itens,
    total,
    pagina,
    paginas,
    setPagina,
    carregando,
    erro,
    carregar,
  } = useListaPaginada(
    listarProjetosPaginados,
    { ...filtros, status: status.valor },
    10,
  );
  return (
    <section
      className="kanban-coluna"
      aria-label={status.rotulo}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        try {
          const p = JSON.parse(e.dataTransfer.getData("application/json"));
          onMover(p, status.valor);
        } catch {
          /* arraste externo ignorado */
        }
      }}
    >
      <h2>
        {status.rotulo} <span className="cell-sub">({total})</span>
      </h2>
      {carregando && <p role="status">Carregando…</p>}
      {erro && (
        <div role="alert">
          {erro}
          <button className="btn" onClick={carregar}>
            Tentar novamente
          </button>
        </div>
      )}
      {!carregando && !erro && !itens.length && (
        <p className="cell-sub">Nenhum projeto nesta etapa.</p>
      )}
      {itens.map((p) => (
        <article
          key={p.id}
          className="card kanban-item"
          draggable={!busy}
          onDragStart={(e) =>
            e.dataTransfer.setData(
              "application/json",
              JSON.stringify({ id: p.id, status: p.status, titulo: p.titulo }),
            )
          }
        >
          <h3>{p.titulo}</h3>
          <p className="cell-sub">{p.cliente}</p>
          <label>
            Mover {p.titulo}
            <select
              aria-label={`Etapa de ${p.titulo}`}
              disabled={busy}
              value={p.status}
              onChange={(e) => onMover(p, e.target.value)}
            >
              {STATUS.map((s) => (
                <option value={s.valor} key={s.valor}>
                  {s.rotulo}
                </option>
              ))}
            </select>
          </label>
          <button className="btn" disabled={busy} onClick={() => onEditar(p)}>
            Editar projeto
          </button>
        </article>
      ))}
      <Paginacao
        pagina={pagina}
        paginas={paginas}
        total={total}
        limite={10}
        onChange={setPagina}
        loading={carregando || busy}
      />
    </section>
  );
}
export default function Kanban({ filtros, status, onEditar, onMudou }) {
  const [versao, setVersao] = useState(0),
    [busy, setBusy] = useState(false),
    [erro, setErro] = useState(""),
    [aviso, setAviso] = useState("");
  async function mover(p, novo) {
    if (busy || novo === p.status || !STATUS.some((s) => s.valor === novo))
      return;
    setBusy(true);
    setErro("");
    setAviso("Salvando etapa…");
    try {
      await moverEtapaProjeto(p, novo);
      setAviso(`${p.titulo}: etapa atualizada.`);
      setVersao((v) => v + 1);
      onMudou();
    } catch (e) {
      setErro(e.message);
      setAviso("");
      setVersao((v) => v + 1);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <p className="cell-sub">
        Arraste um projeto entre as colunas ou use o seletor de etapa em cada
        cartão.
      </p>
      <p role="status">{aviso}</p>
      {erro && (
        <p role="alert" className="server-error">
          {erro}
        </p>
      )}
      <div className="kanban">
        {STATUS.filter((s) => status === "todos" || status === s.valor).map(
          (s) => (
            <Coluna
              key={s.valor + versao}
              status={s}
              filtros={filtros}
              onMover={mover}
              onEditar={onEditar}
              busy={busy}
            />
          ),
        )}
      </div>
    </>
  );
}
