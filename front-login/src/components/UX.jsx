import { useId } from "react";
import { IconSearch } from "./icons";

export function SearchField({ label, value, onChange, placeholder = label }) {
  const id = useId();
  return <div className="search">
    <label htmlFor={id} className="sr-only">{label}</label>
    <span className="search-icon" aria-hidden="true"><IconSearch size={18} /></span>
    <input id={id} type="search" placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} />
  </div>;
}
export function ResultStatus({ count, total, noun, loading, error, onClear }) {
  if (loading || error) return null;
  return <div className="ux-results">
    <span className="cell-sub" role="status" aria-live="polite">{count} de {total} {total === 1 ? noun.replace(/s$/, "") : noun}</span>
    {onClear && <button type="button" className="btn btn-sm" onClick={onClear}>Limpar filtros</button>}
  </div>;
}
export function SuccessNotice({ message, onDismiss }) {
  if (!message) return null;
  return <div className="card ux-notice"><span role="status">{message}</span><button type="button" className="btn btn-sm" aria-label="Dispensar confirmação" onClick={onDismiss}>Fechar</button></div>;
}

export function Paginacao({ pagina, paginas, total, limite, onChange, loading }) {
  if (!total) return null;
  return <div className="table-footer">
    <span className="cell-sub">Mostrando {(pagina - 1) * limite + 1}–{Math.min(pagina * limite, total)} de {total} {total === 1 ? "registro" : "registros"}</span>
    <div className="pager" aria-label="Paginação">
      <button type="button" className="btn" disabled={loading || pagina <= 1} onClick={() => onChange(pagina - 1)}>Anterior</button>
      <span className="pager-info" aria-label={`Página ${pagina} de ${paginas}`}>{pagina} / {paginas}</span>
      <button type="button" className="btn" disabled={loading || pagina >= paginas} onClick={() => onChange(pagina + 1)}>Próximo</button>
    </div>
  </div>;
}
