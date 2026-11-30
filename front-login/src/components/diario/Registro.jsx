import { useEffect, useRef } from 'react';
import { CLIMAS } from '../../services/diarioService';
import { formatarData } from '../../utils/datas';
import { IconSun, IconCloud, IconRain, IconClose } from '../icons';
import FotoRegistro from './FotoRegistro';
const MESES = ["JAN", "FEV", "MAR", "ABR", "MAI", "JUN", "JUL", "AGO", "SET", "OUT", "NOV", "DEZ"];

const ICONE_CLIMA = { ensolarado: IconSun, nublado: IconCloud, chuvoso: IconRain };
const ROTULO_CLIMA = Object.fromEntries(CLIMAS.map((c) => [c.valor, c.rotulo]));

const doisDigitos = (n) => String(n).padStart(2, "0");

function partesData(iso) {
  const [, mes, dia] = (iso || "").split("-");
  return { mes: MESES[Number(mes) - 1] ?? "", dia: dia ?? "" };
}

function Clima({ valor }) {
  if (!valor) return null;
  const Icone = ICONE_CLIMA[valor];
  return (
    <span className="weather">
      {Icone && <Icone size={16} />}
      {ROTULO_CLIMA[valor] ?? valor}
    </span>
  );
}

function ListaQtd({ titulo, itens, campo }) {
  if (!itens || itens.length === 0) return null;
  return (
    <section>
      <h3 className="reg-label">{titulo}</h3>
      <ul className="qtd-list">
        {itens.map((item, i) => (
          <li key={i}>
            <span>{item[campo]}</span>
            <strong>{doisDigitos(item.qtd)}</strong>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function CardRegistro({ registro: r, onVer }) {
  const { mes, dia } = partesData(r.data);
  const temLateral = r.maoDeObra.length > 0 || r.equipamentos.length > 0;
  const visiveis = r.fotos.slice(0, 2);
  const restantes = r.fotos.length - visiveis.length;

  return (
    <article className="card reg">
      <header className="reg-head">
        <time className="date-box" dateTime={r.data} aria-label={formatarData(r.data)}>
          <span>{mes}</span>
          <strong>{dia}</strong>
        </time>

        <div className="reg-title">
          <h2>
            {r.projeto}
            {r.atividade ? ` - ${r.atividade}` : ""}
          </h2>
          <p className="cell-sub">
            Registrado por <strong>{r.autor || "—"}</strong>
            {r.hora ? ` • ${r.hora}` : ""}
          </p>
        </div>

        <div className="reg-side">
          <Clima valor={r.clima} />
          <button type="button" className="btn btn-sm" onClick={() => onVer(r)}>
            Ver detalhes
          </button>
        </div>
      </header>

      <div className={`reg-body${temLateral ? "" : " sem-lateral"}`}>
        <div>
          <h3 className="reg-label">Relato das atividades</h3>
          <p className="reg-text">{r.relato}</p>

          {r.observacoes && (
            <>
              <h3 className="reg-label">Observações</h3>
              <p className="reg-text">{r.observacoes}</p>
            </>
          )}

          {r.fotos.length > 0 && (
            <div className="thumbs">
              {visiveis.map((src, i) => (
                <FotoRegistro key={i} className="thumb" src={src} alt={`Foto ${i + 1} do registro`} />
              ))}
              {restantes > 0 && (
                <button
                  type="button"
                  className="thumb thumb-more"
                  onClick={() => onVer(r)}
                  aria-label={`Ver mais ${restantes} fotos`}
                >
                  +{restantes} fotos
                </button>
              )}
            </div>
          )}
        </div>

        {temLateral && (
          <aside>
            <ListaQtd titulo="Mão de obra" itens={r.maoDeObra} campo="funcao" />
            <ListaQtd titulo="Equipamentos" itens={r.equipamentos} campo="nome" />
          </aside>
        )}
      </div>
    </article>
  );
}

export function DetalheModal({ registro: r, onClose }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (el && !el.open) el.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      className="modal modal-lg"
      aria-labelledby="detalhe-titulo"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) ref.current.close();
      }}
    >
      <header className="modal-header">
        <h2 id="detalhe-titulo">
          {r.projeto}
          {r.atividade ? ` - ${r.atividade}` : ""}
        </h2>
        <button type="button" className="icon-btn" aria-label="Fechar" onClick={() => ref.current.close()}>
          <IconClose size={18} />
        </button>
      </header>

      <div className="modal-body detalhe">
        <p className="cell-sub detalhe-meta">
          {formatarData(r.data)}
          {r.hora ? ` às ${r.hora}` : ""} • Registrado por <strong>{r.autor || "—"}</strong>
        </p>
        <Clima valor={r.clima} />

        <h3 className="reg-label">Relato das atividades</h3>
        <p className="reg-text">{r.relato}</p>

        {r.observacoes && (
          <>
            <h3 className="reg-label">Observações</h3>
            <p className="reg-text">{r.observacoes}</p>
          </>
        )}

        <div className="detalhe-listas">
          <ListaQtd titulo="Mão de obra" itens={r.maoDeObra} campo="funcao" />
          <ListaQtd titulo="Equipamentos" itens={r.equipamentos} campo="nome" />
        </div>

        {r.fotos.length > 0 && (
          <>
            <h3 className="reg-label">Fotos ({r.fotos.length})</h3>
            <div className="fotos-detalhe">
              {r.fotos.map((src, i) => (
                <FotoRegistro key={i} src={src} alt={`Foto ${i + 1} do registro`} />
              ))}
            </div>
          </>
        )}
      </div>

      <footer className="modal-footer">
        <button type="button" className="btn" onClick={() => ref.current.close()}>
          Fechar
        </button>
      </footer>
    </dialog>
  );
}
