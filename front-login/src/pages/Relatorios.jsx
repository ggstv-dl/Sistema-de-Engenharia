import { useCallback, useEffect, useState } from "react";
import {
  listarRelatorios,
  gerarRelatorio,
  baixarRelatorio,
  excluirRelatorio,
  TIPOS,
  ROTULO_TIPO,
} from "../services/relatoriosService";
import { listarProjetos } from "../services/projetosService";
import { IconDownload, IconTrash, IconPie } from "../components/icons";

function formatarData(iso) {
  if (!iso) return "—";
  const [ano, mes, dia] = iso.split("-");
  return ano && mes && dia ? `${dia}/${mes}/${ano}` : iso;
}

function periodo(r) {
  if (!r.de && !r.ate) return "Todo o período";
  if (r.de && r.ate) return `${formatarData(r.de)} a ${formatarData(r.ate)}`;
  return r.de ? `A partir de ${formatarData(r.de)}` : `Até ${formatarData(r.ate)}`;
}

export default function Relatorios() {
  const [lista, setLista] = useState([]);
  const [projetos, setProjetos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [erroProjetos, setErroProjetos] = useState("");

  const [form, setForm] = useState({ tipo: "projetos", projeto: "todos", de: "", ate: "", formato: "pdf" });
  const [erroForm, setErroForm] = useState("");
  const [gerando, setGerando] = useState(false);
  const [aviso, setAviso] = useState("");
  const [baixando, setBaixando] = useState(null);

  const carregar = useCallback(async () => {
    setCarregando(true);
    setErro("");
    try {
      setLista(await listarRelatorios());
    } catch (err) {
      setErro(err.message || "Não foi possível carregar os relatórios.");
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregar();
    // Só alimenta o filtro de projeto: se falhar, a página continua funcionando.
    listarProjetos()
      .then(setProjetos)
      .catch(e => setErroProjetos(e.message));
  }, [carregar]);

  const mudar = (campo) => (e) => {
    setForm((f) => ({ ...f, [campo]: e.target.value }));
    setErroForm("");
  };

  async function gerar(e) {
    e.preventDefault();
    setAviso("");
    if (form.de && form.ate && form.de > form.ate) {
      setErroForm("A data inicial não pode ser depois da data final.");
      return;
    }
    setGerando(true);
    setErroForm("");
    try {
      await gerarRelatorio(form);
      setAviso("Relatório gerado. Ele já aparece na lista abaixo.");
      await carregar();
    } catch (err) {
      setErroForm(err.message || "Não foi possível gerar o relatório.");
    } finally {
      setGerando(false);
    }
  }

  async function baixar(r) {
    setAviso("");
    setBaixando(r.id);
    try {
      await baixarRelatorio(r);
    } catch (err) {
      setErro(err.message || "Não foi possível baixar o relatório.");
    } finally {
      setBaixando(null);
    }
  }

  async function excluir(r) {
    if (!window.confirm(`Excluir o relatório "${r.titulo}" de ${formatarData(r.criadoEm)}?`)) return;
    setAviso("");
    try {
      await excluirRelatorio(r.id);
      await carregar();
    } catch (err) {
      setErro(err.message || "Não foi possível excluir o relatório.");
    }
  }



  return (
    <>
      <header className="page-header">
        <div>
          <h1>Relatórios</h1>
          <p className="page-subtitle">Gere e baixe relatórios dos projetos, diários e orçamentos</p>
        </div>
      </header>

      {erroProjetos && <p role="alert">Não foi possível carregar os projetos: {erroProjetos}</p>}
      <form className="card rel-form" onSubmit={gerar} noValidate>
        <h2 className="rel-titulo">Gerar novo relatório</h2>
        <div className="rel-campos">
          {import.meta.env.VITE_USE_MOCK !== 'true' && <div className="field"><label htmlFor="r-formato">Formato</label><select id="r-formato" value={form.formato} onChange={mudar('formato')} disabled={gerando}><option value="pdf">PDF</option><option value="csv">CSV</option></select></div>}
          <div className="field">
            <label htmlFor="r-tipo">Tipo de relatório</label>
            <select id="r-tipo" value={form.tipo} onChange={mudar("tipo")} disabled={gerando}>
              {TIPOS.map((t) => (
                <option key={t.valor} value={t.valor}>
                  {t.rotulo}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="r-projeto">Projeto</label>
            <select id="r-projeto" value={form.projeto} onChange={mudar("projeto")} disabled={gerando}>
              <option value="todos">Todos os projetos</option>
              {projetos.map((p) => (
                <option key={p.id} value={import.meta.env.VITE_USE_MOCK === "true" ? p.titulo : p.id}>
                  {p.titulo}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="r-de">De</label>
            <input id="r-de" type="date" value={form.de} onChange={mudar("de")} disabled={gerando} />
          </div>
          <div className="field">
            <label htmlFor="r-ate">Até</label>
            <input
              id="r-ate"
              type="date"
              value={form.ate}
              onChange={mudar("ate")}
              disabled={gerando}
              aria-invalid={Boolean(erroForm)}
            />
          </div>
        </div>

        {erroForm && (
          <div className="server-error" role="alert">
            {erroForm}
          </div>
        )}
        <div className="rel-acoes">
          <button type="submit" className="btn btn-primary" disabled={gerando}>
            <IconPie size={18} />
            {gerando ? "Gerando..." : "Gerar relatório"}
          </button>
          <span className="cell-sub">Datas filtram o início do projeto, a data do diário ou a emissão do orçamento. Em branco, incluem todo o período.</span>
        </div>
        {aviso && (
          <p className="cell-sub rel-aviso" role="status">
            {aviso}
          </p>
        )}
      </form>

      <h2 className="rel-subtitulo">Relatórios gerados</h2>

      {carregando && <div className="skeleton skeleton-card" aria-busy="true" aria-label="Carregando relatórios" />}

      {!carregando && erro && (
        <div className="card state state-error" role="alert">
          <p>{erro}</p>
          <button type="button" className="btn" onClick={carregar}>
            Tentar novamente
          </button>
        </div>
      )}

      {!carregando && !erro && lista.length === 0 && (
        <div className="card state">
          <p>Nenhum relatório gerado ainda. Escolha o tipo acima e clique em “Gerar relatório”.</p>
        </div>
      )}

      {!carregando && !erro && lista.length > 0 && (
        <div className="card table-card">
          <div className="table-wrap">
            <table className="tabela tabela-mobile" role="table">
              <thead role="rowgroup">
                <tr role="row">
                  <th>Relatório</th>
                  <th>Projeto</th>
                  <th>Período</th>
                  <th>Gerado em</th>
                  <th>Formato</th>
                  <th>
                    <span className="sr-only">Ações</span>
                  </th>
                </tr>
              </thead>
              <tbody role="rowgroup">
                {lista.map((r) => (
                  <tr key={r.id} role="row">
                    <td className="orc-projeto" role="cell" data-label="Relatório">
                      <strong>{ROTULO_TIPO[r.tipo] ?? r.titulo}</strong>
                    </td>
                    <td className="orc-projeto" role="cell" data-label="Projeto">{r.projeto}</td>
                    <td className="orc-projeto" role="cell" data-label="Período">{periodo(r)}</td>
                    <td role="cell" data-label="Gerado em">{formatarData(r.criadoEm)}</td>
                    <td role="cell" data-label="Formato">{r.formato.toUpperCase()}</td>
                    <td role="cell" data-label="Ações">
                      <div className="rel-linha-acoes">
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => baixar(r)}
                        disabled={baixando === r.id}
                        aria-label={`Baixar ${r.titulo} de ${formatarData(r.criadoEm)}`}
                      >
                        <IconDownload size={16} />
                        Baixar
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => excluir(r)}
                        aria-label={`Excluir ${r.titulo} de ${formatarData(r.criadoEm)}`}
                      >
                        <IconTrash size={18} />
                      </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}
