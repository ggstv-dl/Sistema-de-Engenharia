import { useEffect, useState } from "react";
import {
  listarFila,
  offlineAtivo,
  definirOffline,
  limparConta,
  remover,
} from "../services/offlineStore";
import { request } from "../services/api";
import { getToken } from "../services/authService";
export default function Sincronizacao() {
  const [ativo, setAtivo] = useState(offlineAtivo),
    [fila, setFila] = useState([]),
    [erro, setErro] = useState(""),
    [aviso, setAviso] = useState(""),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    const atualizar = () =>
      listarFila()
        .then(setFila)
        .catch((e) => setErro(e.message));
    atualizar();
    window.addEventListener("se-offline", atualizar);
    return () => window.removeEventListener("se-offline", atualizar);
  }, []);
  async function ativar() {
    setBusy(true);
    setErro("");
    try {
      definirOffline(true);
      setAtivo(true);
      await request("/api/projetos", { token: getToken() });
      setAviso(
        "Uso offline ativado. Os projetos estão disponíveis para novos diários.",
      );
      navigator.storage?.persist?.();
    } catch (e) {
      setErro(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function limpar() {
    if (
      !window.confirm(
        "Remover os dados offline desta conta e descartar todos os diários ainda não enviados?",
      )
    )
      return;
    setBusy(true);
    try {
      await limparConta();
      definirOffline(false);
      setAtivo(false);
      setAviso("Dados offline removidos.");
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
          <h1>Sincronização</h1>
          <p className="page-subtitle">
            Registre diários e fotos sem conexão e acompanhe o envio.
          </p>
        </div>
      </header>
      <section className="card module-form">
        <h2>Uso offline neste dispositivo</h2>
        <p>
          Ao ativar, projetos consultados, diários pendentes e fotos ficam
          guardados neste navegador para esta conta. Use em um dispositivo
          pessoal. As pendências permanecem ao sair e só são enviadas quando a
          mesma conta estiver conectada com a aplicação aberta.
        </p>
        <p>
          Abertura sem conexão após fechar o navegador exige a versão de
          produção carregada previamente por HTTPS ou localhost. O modo de
          desenvolvimento permite guardar e sincronizar com a aba aberta.
        </p>
        {ativo ? (
          <div className="page-actions">
            <button
              className="btn btn-primary"
              onClick={() => {
                window.dispatchEvent(new Event("se-sync-agora"));
                setAviso("Tentativa de sincronização solicitada.");
              }}
              disabled={!navigator.onLine || busy}
            >
              Sincronizar agora
            </button>
            <button className="btn" onClick={limpar} disabled={busy}>
              Desativar e limpar dados offline
            </button>
          </div>
        ) : (
          <button className="btn btn-primary" onClick={ativar} disabled={busy}>
            Ativar uso offline neste dispositivo
          </button>
        )}
      </section>
      {erro && (
        <p role="alert" className="server-error">
          {erro}
        </p>
      )}
      {aviso && <p role="status">{aviso}</p>}
      <h2>Envios pendentes ({fila.length})</h2>
      {fila.length === 0 && <p>Nenhum envio pendente.</p>}
      {fila.map((item) => (
        <article className="card documento" key={item.id}>
          <h3>
            {item.dados.projeto} · {item.dados.data}
          </h3>
          <p>{item.dados.descricao}</p>
          <p>{item.dados.fotos.length} fotos · Aguardando envio</p>
          {item.erro && <p role="alert">{item.erro}</p>}
          <button
            className="btn"
            onClick={async () => {
              if (
                window.confirm("Descartar este diário pendente e suas fotos?")
              ) {
                try {
                  await remover(item.id);
                } catch (e) {
                  setErro(e.message);
                }
              }
            }}
          >
            Descartar pendência
          </button>
        </article>
      ))}
    </>
  );
}
