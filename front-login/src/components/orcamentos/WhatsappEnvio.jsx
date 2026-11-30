import { useEffect, useState, useRef } from "react";
import { request } from "../../services/api";
import { getToken } from "../../services/authService";
const rotulos = {
  revisado: "Conferido pelo usuário: não enviado",
  processando: "Processando",
  incerto: "Sem confirmação",
  falhou: "Recusado",
  aceito: "Aceito pelo provedor",
  sent: "Enviado",
  delivered: "Entregue",
  read: "Lido",
  failed: "Falha na entrega",
};
export default function WhatsappEnvio({ orcamento }) {
  const [config, setConfig] = useState(null),
    [envios, setEnvios] = useState([]),
    [erro, setErro] = useState(""),
    [busy, setBusy] = useState(false),
    [consentimento, setConsentimento] = useState(false);
  const chave = useRef(crypto.randomUUID());
  async function carregar() {
    try {
      const [c, e] = await Promise.all([
        request("/api/whatsapp/configuracao", { token: getToken() }),
        request("/api/whatsapp/envios?orcamentoId=" + orcamento.id, {
          token: getToken(),
        }),
      ]);
      setConfig(c);
      setEnvios(e);
    } catch (e) {
      setErro(e.message);
    }
  }
  useEffect(() => {
    carregar();
  }, []);
  async function enviar() {
    if (
      !window.confirm(
        `Enviar o orçamento "${orcamento.nome}" ao telefone ${orcamento.telefone} pela integração oficial?`,
      )
    )
      return;
    setBusy(true);
    setErro("");
    try {
      const r = await request("/api/whatsapp/enviar-orcamento", {
        method: "POST",
        token: getToken(),
        body: {
          orcamentoId: orcamento.id,
          revisao: orcamento.revisao,
          chave: chave.current,
          consentimento,
        },
      });
      if (!["incerto", "processando"].includes(r.status))
        chave.current = crypto.randomUUID();
      await carregar();
    } catch (e) {
      setErro(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function revisar(envio) {
    if (
      !window.confirm(
        "Confira o WhatsApp e o histórico da conta antes de continuar. Você confirma que esta mensagem não foi enviada? Um novo envio poderá ser iniciado manualmente.",
      )
    )
      return;
    setBusy(true);
    setErro("");
    try {
      await request(`/api/whatsapp/envios/${envio.id}/revisar`, {
        method: "POST",
        token: getToken(),
        body: { confirmacao: "nao_enviado" },
      });
      chave.current = crypto.randomUUID();
      await carregar();
    } catch (e) {
      setErro(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="whatsapp-envio">
      <h3>Envio pela integração oficial</h3>
      {config && !config.pronto ? (
        <p className="cell-sub">
          O responsável pelo sistema precisa configurar a conta e o modelo de
          mensagem aprovado. Você pode usar “Abrir no WhatsApp”.
        </p>
      ) : (
        config && (
          <>
            <label className="check-label">
              <input
                type="checkbox"
                checked={consentimento}
                onChange={(e) => setConsentimento(e.target.checked)}
              />{" "}
              O cliente autorizou o recebimento desta mensagem.
            </label>
            <button
              className="btn btn-primary"
              disabled={
                busy ||
                !consentimento ||
                envios.some((e) =>
                  ["incerto", "processando"].includes(e.status),
                )
              }
              onClick={enviar}
            >
              {busy ? "Enviando…" : "Enviar pela integração"}
            </button>
          </>
        )
      )}
      {erro && <p role="alert">{erro}</p>}
      {config?.pronto && !config.webhook && (
        <p className="cell-sub">
          O acompanhamento de entregas aguarda a configuração do retorno do
          provedor.
        </p>
      )}
      {envios.length > 0 && (
        <>
          <button className="btn" disabled={busy} onClick={carregar}>
            Atualizar entregas
          </button>
          <ul>
            {envios.map((e) => (
              <li key={e.id}>
                {rotulos[e.status] || e.status} · {e.destinatario} · Revisão{" "}
                {e.revisao} · {new Date(e.criadoEm).toLocaleString("pt-BR")}
                {e.erro && <p>{e.erro}</p>}
                {["incerto", "processando"].includes(e.status) && (
                  <button
                    className="btn"
                    disabled={busy}
                    onClick={() => revisar(e)}
                  >
                    Conferi e não foi enviado
                  </button>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
