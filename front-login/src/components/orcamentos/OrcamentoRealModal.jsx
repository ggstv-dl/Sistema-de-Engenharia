import { useEffect, useRef, useState } from "react";
import { useFormUX } from "../../hooks/useFormUX";
import {
  salvarOrcamento,
  excluirOrcamento,
  moeda,
} from "../../services/orcamentosService";
import { listarProjetos } from "../../services/projetosService";
import {
  montarLinkWhatsapp,
  montarMensagemWhatsapp,
} from "../../services/orcamentoMapeamento";
import { requestBlob } from "../../services/api";
import { getToken } from "../../services/authService";
import { salvarBlob } from "../../utils/download";
import WhatsappEnvio from "./WhatsappEnvio";
import CatalogoSinapi from "./CatalogoSinapi";
import ItensEditor from "./ItensEditor";
import Campo from "../Campo";
export default function OrcamentoRealModal({ inicial, onClose, onMudou }) {
  const ref = useRef(null);
  const [editando, setEditando] = useState(!inicial);
  const [form, setForm] = useState({
    projetoId: inicial?.projetoId || "",
    nome: inicial?.nome || "",
    descricao: inicial?.descricao || "",
    valor: inicial?.valor || "",
    bdi: inicial?.bdi || 0,
    itens: inicial?.itens || [],
  });
  const [projetos, setProjetos] = useState([]);
  const [erro, setErro] = useState("");
  const [erroProjetos, setErroProjetos] = useState("");
  const [carregando, setCarregando] = useState(!inicial);
  const [busy, setBusy] = useState(false);
  const [aviso, setAviso] = useState("");
  const ux = useFormUX(ref, form, busy);
  const mudar = (campo, valor) => setForm((v) => ({ ...v, [campo]: valor }));
  async function carregar() {
    setCarregando(true);
    setErroProjetos("");
    try {
      setProjetos(await listarProjetos());
    } catch (e) {
      setErroProjetos(e.message);
    } finally {
      setCarregando(false);
    }
  }
  useEffect(() => {
    ref.current?.showModal();
    if (!inicial) carregar();
  }, []);
  async function salvar(e) {
    e.preventDefault();
    setBusy(true);
    setErro("");
    try {
      await salvarOrcamento({
        ...form,
        id: inicial?.id,
        revisao: inicial?.revisao,
      });
      onMudou(inicial ? "Orçamento atualizado." : "Orçamento cadastrado.");
      onClose();
    } catch (e) {
      setErro(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function excluir() {
    if (!window.confirm(`Excluir o orçamento "${inicial.nome}"?`)) return;
    setBusy(true);
    setErro("");
    try {
      await excluirOrcamento(inicial);
      onMudou("Orçamento excluído.");
      onClose();
    } catch (e) {
      setErro(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function pdf() {
    setBusy(true);
    setErro("");
    try {
      salvarBlob(
        await requestBlob(`/api/orcamentos/${inicial.id}/pdf`, {
          token: getToken(),
        }),
        "orcamento.pdf",
      );
    } catch (e) {
      setErro(e.message);
    } finally {
      setBusy(false);
    }
  }
  const subtotal = form.itens.reduce(
    (s, i) => s + Math.round(Number(i.qtd) * Number(i.preco) * 100) / 100,
    0,
  );
  return (
    <dialog
      ref={ref}
      className="modal"
      aria-labelledby="orc-real-titulo"
      onClose={onClose}
      onCancel={ux.cancel}
    >
      <header className="modal-header">
        <h2 id="orc-real-titulo">
          {inicial
            ? editando
              ? "Editar orçamento"
              : inicial.nome
            : "Novo Orçamento"}
        </h2>
        <button
          type="button"
          className="btn"
          aria-label="Fechar"
          onClick={ux.close}
          disabled={busy}
        >
          Fechar
        </button>
      </header>
      {!editando ? (
        <>
          <div className="modal-body">
            <dl className="previa-dados">
              <div>
                <dt>Projeto</dt>
                <dd>{inicial.projeto}</dd>
              </div>
              <div>
                <dt>Cliente</dt>
                <dd>{inicial.cliente}</dd>
              </div>
              <div>
                <dt>Total</dt>
                <dd>{moeda(inicial.valor)}</dd>
              </div>
              <div>
                <dt>BDI</dt>
                <dd>{inicial.bdi}%</dd>
              </div>
            </dl>
            {inicial.descricao && <p>{inicial.descricao}</p>}
            {inicial.itens.map((i, n) => (
              <p key={n}>
                {i.descricao} · {i.qtd} {i.unidade} × {moeda(i.preco)} ={" "}
                {moeda(i.total)}
              </p>
            ))}
            <div className="page-actions">
              <button
                type="button"
                className="btn"
                onClick={pdf}
                disabled={busy}
              >
                Baixar PDF
              </button>
              <button
                type="button"
                className="btn"
                onClick={() =>
                  window.open(
                    montarLinkWhatsapp(inicial),
                    "_blank",
                    "noopener,noreferrer",
                  )
                }
              >
                Abrir no WhatsApp
              </button>
              <button
                type="button"
                className="btn"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(
                      montarMensagemWhatsapp(inicial),
                    );
                    setAviso("Mensagem copiada.");
                  } catch {
                    setAviso(montarMensagemWhatsapp(inicial));
                  }
                }}
              >
                Copiar mensagem
              </button>
            </div>
            {aviso && <p role="status">{aviso}</p>}
            <WhatsappEnvio orcamento={inicial} />
          </div>
          <footer className="modal-footer">
            <button
              type="button"
              className="btn"
              disabled={busy}
              onClick={excluir}
            >
              Excluir
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setEditando(true)}
            >
              Editar
            </button>
          </footer>
        </>
      ) : (
        <form onSubmit={salvar}>
          <div className="modal-body form-grid">
            <Campo id="o-projeto" rotulo="Projeto" className="span-2">
              <select
                id="o-projeto"
                required
                value={form.projetoId}
                disabled={!!inicial || carregando || busy}
                onChange={(e) => mudar("projetoId", e.target.value)}
              >
                <option value="">
                  {carregando ? "Carregando projetos…" : "Selecione o projeto"}
                </option>
                {inicial && (
                  <option value={inicial.projetoId}>{inicial.projeto}</option>
                )}
                {projetos.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.titulo}
                  </option>
                ))}
              </select>
            </Campo>
            {erroProjetos && (
              <div className="span-2" role="alert">
                {erroProjetos}
                <button type="button" className="btn" onClick={carregar}>
                  Tentar de novo
                </button>
              </div>
            )}
            <Campo id="o-nome" rotulo="Nome" className="span-2">
              <input
                id="o-nome"
                minLength={3}
                maxLength={150}
                required
                value={form.nome}
                onChange={(e) => mudar("nome", e.target.value)}
                disabled={busy}
              />
            </Campo>
            <Campo
              id="o-descricao"
              rotulo="Descrição (opcional)"
              className="span-2"
            >
              <textarea
                id="o-descricao"
                maxLength={2000}
                value={form.descricao}
                onChange={(e) => mudar("descricao", e.target.value)}
                disabled={busy}
              />
            </Campo>
            <CatalogoSinapi
              disabled={busy || form.itens.length >= 200}
              onAdicionar={(item) => mudar("itens", [...form.itens, item])}
            />
            <ItensEditor
              itens={form.itens}
              onChange={(v) => mudar("itens", v)}
              disabled={busy}
            />
            {form.itens.length ? (
              <>
                <Campo id="o-bdi" rotulo="BDI (%)">
                  <input
                    id="o-bdi"
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    required
                    value={form.bdi}
                    onChange={(e) => mudar("bdi", e.target.value)}
                    disabled={busy}
                  />
                </Campo>
                <p>
                  Subtotal: {moeda(subtotal)}
                  <br />
                  Total previsto:{" "}
                  {moeda(subtotal * (1 + Number(form.bdi) / 100))}
                </p>
              </>
            ) : (
              <Campo id="o-valor" rotulo="Valor (R$)" className="span-2">
                <input
                  id="o-valor"
                  inputMode="decimal"
                  required
                  value={form.valor}
                  onChange={(e) => mudar("valor", e.target.value)}
                  disabled={busy}
                />
                <span className="cell-sub">
                  Adicione itens para calcular o total com BDI.
                </span>
              </Campo>
            )}
          </div>
          <footer className="modal-footer">
            <button
              type="button"
              className="btn"
              onClick={ux.close}
              disabled={busy}
            >
              Cancelar
            </button>
            <button
              className="btn btn-primary"
              disabled={busy || carregando || !!erroProjetos}
            >
              {busy ? "Salvando…" : "Salvar orçamento"}
            </button>
          </footer>
        </form>
      )}
      {erro && (
        <div className="server-error modal-erro" role="alert">
          {erro}
        </div>
      )}
    </dialog>
  );
}
