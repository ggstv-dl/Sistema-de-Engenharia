import { useEffect, useState } from "react";
import { request } from "../services/api";
import { getToken } from "../services/authService";
import { salvarBlob } from "../utils/download";
export default function Sinapi() {
  const [tabelas, setTabelas] = useState([]),
    [erro, setErro] = useState(""),
    [aviso, setAviso] = useState(""),
    [busy, setBusy] = useState(false);
  const carregar = () =>
    request("/api/sinapi/tabelas", { token: getToken() })
      .then(setTabelas)
      .catch((e) => setErro(e.message));
  useEffect(() => {
    carregar();
  }, []);
  async function importar(e) {
    e.preventDefault();
    setBusy(true);
    setErro("");
    setAviso("");
    const body = new FormData(e.currentTarget);
    try {
      await request("/api/sinapi/importar", {
        method: "POST",
        body,
        token: getToken(),
      });
      setAviso(
        "Referência importada. Agora ela pode ser consultada ao adicionar itens a um orçamento.",
      );
      await carregar();
    } catch (e) {
      setErro(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <header className="page-header">
        <div>
          <h1>SINAPI</h1>
          <p className="page-subtitle">
            Importe referências e preserve a origem dos preços utilizados.
          </p>
        </div>
      </header>
      <form className="card module-form" onSubmit={importar}>
        <p>
          Baixe a referência desejada no{" "}
          <a
            href="https://www.caixa.gov.br/sinapi"
            target="_blank"
            rel="noreferrer"
          >
            portal SINAPI da CAIXA
          </a>
          . Exporte a tabela da UF escolhida como CSV UTF-8, com as colunas
          codigo, descricao, unidade e preco. A importação registra o arquivo
          informado; não certifica sua autenticidade.
        </p>
        <button
          type="button"
          className="btn"
          onClick={() =>
            salvarBlob(
              new Blob(["\ufeffcodigo;descricao;unidade;preco\r\n"], {
                type: "text/csv;charset=utf-8",
              }),
              "modelo-sinapi.csv",
            )
          }
        >
          Baixar cabeçalho CSV
        </button>
        <div className="form-grid">
          <label>
            UF
            <select aria-label="UF" name="uf" required disabled={busy}>
              {"AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO"
                .split(" ")
                .map((uf) => (
                  <option key={uf}>{uf}</option>
                ))}
            </select>
          </label>
          <label>
            Competência
            <input type="month" name="competencia" required disabled={busy} />
          </label>
          <label>
            Regime
            <select aria-label="Regime" name="regime" disabled={busy}>
              <option value="nao_desonerado">Não desonerado</option>
              <option value="desonerado">Desonerado</option>
            </select>
          </label>
          <label>
            URL de origem na CAIXA
            <input
              type="url"
              name="fonte"
              required
              placeholder="https://www.caixa.gov.br/Downloads/…"
              disabled={busy}
            />
          </label>
        </div>
        <label>
          Arquivo CSV (até 10 MB)
          <input
            type="file"
            name="arquivo"
            accept=".csv"
            required
            disabled={busy}
          />
        </label>
        <p className="cell-sub">
          Preços vazios ou zerados ficam indisponíveis. O orçamento mantém os
          preços copiados mesmo se uma referência mais recente for importada.
        </p>
        <button className="btn btn-primary" disabled={busy}>
          {busy ? "Importando…" : "Importar referência"}
        </button>
      </form>
      {erro && (
        <p className="server-error" role="alert">
          {erro}
          <button className="btn" onClick={carregar}>
            Tentar carregar referências
          </button>
        </p>
      )}
      {aviso && <p role="status">{aviso}</p>}
      <h2>Referências importadas</h2>
      {!tabelas.length && (
        <p>
          Nenhuma referência importada. Não há preços fictícios neste catálogo.
        </p>
      )}
      <div className="documentos-lista">
        {tabelas.map((t) => (
          <article className="card documento" key={t.id}>
            <h3>
              {t.uf} · {t.competencia}
            </h3>
            <p>
              {t.regime === "desonerado" ? "Desonerado" : "Não desonerado"} ·{" "}
              {t._count.itens} itens
            </p>
            <a href={t.fonte} target="_blank" rel="noreferrer">
              Origem informada
            </a>
            <p className="cell-sub">SHA-256: {t.hash}</p>
          </article>
        ))}
      </div>
    </>
  );
}
