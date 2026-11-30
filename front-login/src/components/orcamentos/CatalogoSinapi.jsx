import { useEffect, useState } from "react";
import { request } from "../../services/api";
import { getToken } from "../../services/authService";
import { moeda } from "../../services/orcamentosService";
export default function CatalogoSinapi({ onAdicionar, disabled }) {
  const [tabelas, setTabelas] = useState([]),
    [id, setId] = useState(""),
    [busca, setBusca] = useState(""),
    [itens, setItens] = useState([]),
    [erro, setErro] = useState(""),
    [carregando, setCarregando] = useState(false);
  useEffect(() => {
    request("/api/sinapi/tabelas", { token: getToken() })
      .then(setTabelas)
      .catch((e) => setErro(e.message));
  }, []);
  useEffect(() => {
    setItens([]);
    if (!id) return;
    const abort = new AbortController();
    setCarregando(true);
    const timer = setTimeout(
      () =>
        request(
          `/api/sinapi?tabelaId=${id}&busca=${encodeURIComponent(busca)}`,
          { token: getToken(), signal: abort.signal },
        )
          .then((v) => {
            if (!abort.signal.aborted) {
              setItens(v);
              setErro("");
            }
          })
          .catch((e) => {
            if (!abort.signal.aborted) setErro(e.message);
          })
          .finally(() => {
            if (!abort.signal.aborted) setCarregando(false);
          }),
      250,
    );
    return () => {
      clearTimeout(timer);
      abort.abort();
    };
  }, [id, busca]);
  const tabela = tabelas.find((t) => t.id === id);
  return (
    <fieldset className="span-2 itens-editor" disabled={disabled}>
      <legend>Adicionar referência SINAPI</legend>
      {erro && <p role="alert">{erro}</p>}
      {!tabelas.length ? (
        <p className="cell-sub">
          Importe um arquivo na aba SINAPI para consultar preços por UF e mês.
        </p>
      ) : (
        <>
          <label>
            Referência
            <select
              aria-label="Referência"
              value={id}
              onChange={(e) => setId(e.target.value)}
            >
              <option value="">Selecione</option>
              {tabelas.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.uf} · {t.competencia} · {t.regime} · {t.hash.slice(0, 8)}
                </option>
              ))}
            </select>
          </label>
          {id && (
            <>
              <label>
                Buscar código ou descrição
                <input
                  type="search"
                  value={busca}
                  onChange={(e) => setBusca(e.target.value)}
                />
              </label>
              <p className="cell-sub">
                Até 30 resultados. Refine a busca para localizar outros itens.
              </p>
              {carregando ? (
                <p role="status">Consultando…</p>
              ) : (
                itens.map((i) => (
                  <div className="item-orcamento" key={i.id}>
                    <span>
                      {i.codigo} · {i.descricao} · {i.unidade} ·{" "}
                      {i.preco ? moeda(i.preco) : "Preço indisponível"}
                    </span>
                    <button
                      className="btn"
                      type="button"
                      disabled={!i.preco}
                      onClick={() =>
                        onAdicionar({
                          codigo: i.codigo,
                          descricao: i.descricao,
                          unidade: i.unidade,
                          qtd: "1",
                          preco: String(i.preco),
                          referencia: `SINAPI ${tabela.uf} ${tabela.competencia} ${tabela.regime} SHA256 ${tabela.hash}`,
                        })
                      }
                    >
                      Adicionar ao orçamento
                    </button>
                  </div>
                ))
              )}
            </>
          )}
        </>
      )}
    </fieldset>
  );
}
