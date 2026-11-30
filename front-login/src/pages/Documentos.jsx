import { useEffect, useState } from "react";
import { listarProjetos } from "../services/projetosService";
import { request, requestBlob } from "../services/api";
import { getToken } from "../services/authService";
import { salvarBlob } from "../utils/download";
import { matchesSearch } from "../hooks/useFormUX";
export default function Documentos() {
  const [projetos, setProjetos] = useState([]),
    [projeto, setProjeto] = useState("");
  const [lista, setLista] = useState([]),
    [busca, setBusca] = useState(""),
    [historico, setHistorico] = useState(false);
  const [arquivo, setArquivo] = useState(null),
    [erro, setErro] = useState(""),
    [aviso, setAviso] = useState(""),
    [busy, setBusy] = useState(false),
    [carregando, setCarregando] = useState(false),
    [reload, setReload] = useState(0);
  useEffect(() => {
    listarProjetos()
      .then(setProjetos)
      .catch((e) => setErro(e.message));
  }, [reload]);
  useEffect(() => {
    setLista([]);
    if (!projeto) return;
    let ativo = true;
    setCarregando(true);
    setErro("");
    request(`/api/projetos/${projeto}/arquivos`, { token: getToken() })
      .then((v) => {
        if (ativo) setLista(v);
      })
      .catch((e) => {
        if (ativo) setErro(e.message);
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });
    return () => {
      ativo = false;
    };
  }, [projeto, reload]);
  async function enviar(e) {
    e.preventDefault();
    if (!arquivo || !projeto) return;
    setBusy(true);
    setErro("");
    setAviso("");
    try {
      const body = new FormData();
      body.append("arquivo", arquivo);
      const a = await request(`/api/projetos/${projeto}/arquivos`, {
        method: "POST",
        body,
        token: getToken(),
      });
      setAviso(`Documento salvo como versão ${a.versao}.`);
      setArquivo(null);
      e.target.reset();
      setReload((v) => v + 1);
    } catch (e) {
      setErro(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function baixar(a) {
    setBusy(true);
    setErro("");
    try {
      salvarBlob(await requestBlob(a.caminho, { token: getToken() }), a.nome);
    } catch (e) {
      setErro(e.message);
    } finally {
      setBusy(false);
    }
  }
  const ultima = new Map();
  for (const a of lista) {
    const key = a.nome.toLocaleLowerCase("pt-BR");
    if (!ultima.has(key) || a.versao > ultima.get(key).versao)
      ultima.set(key, a);
  }
  const visiveis = lista.filter(
    (a) =>
      matchesSearch(busca, a.nome, a.tipo) &&
      (historico || ultima.get(a.nome.toLocaleLowerCase("pt-BR")).id === a.id),
  );
  return (
    <>
      <header className="page-header">
        <div>
          <h1>Documentos</h1>
          <p className="page-subtitle">
            Envie arquivos e consulte o histórico de versões de cada projeto.
          </p>
        </div>
      </header>
      <div className="card module-form">
        <label>
          Projeto
          <select
            aria-label="Projeto"
            value={projeto}
            disabled={busy}
            onChange={(e) => {
              setProjeto(e.target.value);
              setAviso("");
            }}
          >
            <option value="">Selecione o projeto</option>
            {projetos.map((p) => (
              <option key={p.id} value={p.id}>
                {p.titulo}
              </option>
            ))}
          </select>
        </label>
        {projeto && (
          <form onSubmit={enviar}>
            <label>
              Arquivo
              <input
                type="file"
                accept=".pdf,.dwg,.rvt,.jpg,.jpeg,.png"
                required
                disabled={busy}
                onChange={(e) => setArquivo(e.target.files[0] || null)}
              />
            </label>
            <p className="cell-sub">
              Enviar um arquivo com o mesmo nome cria uma nova versão e preserva
              as anteriores.
            </p>
            <button className="btn btn-primary" disabled={busy || !arquivo}>
              {busy ? "Aguarde…" : "Enviar documento"}
            </button>
          </form>
        )}
      </div>
      {erro && (
        <div className="server-error" role="alert">
          {erro}
          <button className="btn" onClick={() => setReload((v) => v + 1)}>
            Tentar novamente
          </button>
        </div>
      )}
      {aviso && <p role="status">{aviso}</p>}
      {projeto && (
        <>
          <div className="ux-filter">
            <label>
              Buscar documentos
              <input
                type="search"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
              />
            </label>
            <label className="check-label">
              <input
                type="checkbox"
                checked={historico}
                onChange={(e) => setHistorico(e.target.checked)}
              />{" "}
              Mostrar versões anteriores
            </label>
          </div>
          {carregando ? (
            <p role="status">Carregando documentos…</p>
          ) : (
            <div className="documentos-lista">
              {visiveis.length === 0 && <p>Nenhum documento encontrado.</p>}
              {visiveis.map((a) => (
                <article className="card documento" key={a.id}>
                  <h2>{a.nome}</h2>
                  <p>
                    Versão {a.versao} ·{" "}
                    {new Date(a.criadoEm).toLocaleString("pt-BR")}
                    {ultima.get(a.nome.toLocaleLowerCase("pt-BR")).id === a.id
                      ? " · Atual"
                      : ""}
                  </p>
                  <button
                    className="btn"
                    disabled={busy}
                    onClick={() => baixar(a)}
                  >
                    Baixar versão {a.versao}
                  </button>
                </article>
              ))}
            </div>
          )}
        </>
      )}
    </>
  );
}
