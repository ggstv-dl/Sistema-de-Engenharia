import { useEffect, useState } from "react";
import {
  offlineAtivo,
  donoAtual,
  listarFila,
  guardar,
  remover,
} from "../services/offlineStore";
import { salvarDiario } from "../services/diarioService";
import { request } from "../services/api";
import { getToken } from "../services/authService";
let rodando = false;
export async function sincronizarFila() {
  if (rodando || !offlineAtivo() || !navigator.onLine) return;
  const dono = donoAtual();
  rodando = true;
  try {
    const executar = async () => {
      for (const item of await listarFila()) {
        if (donoAtual() !== dono || !navigator.onLine || !offlineAtivo()) break;
        try {
          let recebido = false;
          try {
            recebido = !!(await request(`/api/rdo/sync/${item.chave}`, {
              token: getToken(),
            }));
          } catch (e) {
            if (e.status !== 404) throw e;
          }
          if (donoAtual() !== dono) break;
          if (!recebido) {
            const fotosEnviadas = new Map(
              item.lotes.map((f) => [
                f.id,
                { projetoId: String(item.dados.projetoId), loteId: f.loteId },
              ]),
            );
            await salvarDiario(item.dados, {
              ignorarFila: true,
              fotosEnviadas,
              requisicao: { chave: item.chave, fixa: true },
            });
          }
          if (donoAtual() !== dono) break;
          await remover(item.id);
          window.dispatchEvent(new Event("se-sincronizado"));
        } catch (e) {
          if (donoAtual() === dono) await guardar({ ...item, erro: e.message });
          if (e.status === 401 || e.status === 0) break;
        }
      }
    };
    if (navigator.locks)
      await navigator.locks.request(
        "engenharia-fila-" + dono,
        { ifAvailable: true },
        (lock) => (lock ? executar() : undefined),
      );
    else await executar();
  } finally {
    rodando = false;
    window.dispatchEvent(new Event("se-offline"));
  }
}
export default function OfflineManager() {
  const [qtd, setQtd] = useState(0),
    [erro, setErro] = useState("");
  useEffect(() => {
    const atualizar = () =>
      listarFila()
        .then((v) => {
          setQtd(v.length);
          setErro("");
        })
        .catch(() => setErro("Armazenamento offline indisponível."));
    const sync = () => {
      atualizar();
      sincronizarFila().catch((e) => setErro(e.message));
    };
    atualizar();
    sync();
    window.addEventListener("online", sync);
    window.addEventListener("se-session", sync);
    window.addEventListener("se-offline", atualizar);
    window.addEventListener("se-sync-agora", sync);
    return () => {
      window.removeEventListener("online", sync);
      window.removeEventListener("se-session", sync);
      window.removeEventListener("se-offline", atualizar);
      window.removeEventListener("se-sync-agora", sync);
    };
  }, []);
  return erro ? (
    <p role="alert">{erro}</p>
  ) : qtd > 0 ? (
    <div className="ux-offline" role="status">
      {qtd} {qtd === 1 ? "diário pendente" : "diários pendentes"} de envio.
      Consulte Sincronização.
    </div>
  ) : null;
}
