import { useEffect, useState } from "react";
import { request, requestBlob } from "../services/api";
import { getToken } from "../services/authService";
import { listarProjetos } from "../services/projetosService";
import { salvarBlob } from "../utils/download";
const situacoes = {
  rascunho: "Rascunho",
  protocolada: "Protocolada",
  registrada: "Registrada",
  baixada: "Baixada",
  cancelada: "Cancelada",
};
const vazio = {
  projetoId: "",
  registroProfissional: "",
  uf: "PI",
  atividade: "",
  objeto: "",
  valorContrato: "",
  dataInicio: "",
  dataFim: "",
  status: "rascunho",
  numero: "",
  dataRegistro: "",
  anexoId: "",
  observacoes: "",
};
export default function Arts() {
  const [lista, setLista] = useState([]),
    [projetos, setProjetos] = useState([]),
    [anexos, setAnexos] = useState([]),
    [form, setForm] = useState(null),
    [erro, setErro] = useState(""),
    [aviso, setAviso] = useState(""),
    [busy, setBusy] = useState(false),
    [erroAnexos, setErroAnexos] = useState("");
  async function carregar() {
    try {
      const [a, p] = await Promise.all([
        request("/api/arts", { token: getToken() }),
        listarProjetos(),
      ]);
      setLista(a);
      setProjetos(p);
    } catch (e) {
      setErro(e.message);
    }
  }
  useEffect(() => {
    carregar();
  }, []);
  useEffect(() => {
    let ativo = true;
    setAnexos([]);
    setErroAnexos("");
    if (form?.projetoId)
      request(`/api/projetos/${form.projetoId}/arquivos`, { token: getToken() })
        .then((v) => {
          if (ativo) setAnexos(v.filter((a) => a.tipo === "pdf"));
        })
        .catch((e) => {
          if (ativo) setErroAnexos(e.message);
        });
    return () => {
      ativo = false;
    };
  }, [form?.projetoId]);
  const mudar = (campo, valor) =>
    setForm((v) => ({
      ...v,
      [campo]: valor,
      ...(campo === "projetoId" ? { anexoId: "" } : {}),
    }));
  async function salvar(e) {
    e.preventDefault();
    setBusy(true);
    setErro("");
    try {
      await request(form.id ? "/api/arts/" + form.id : "/api/arts", {
        method: form.id ? "PUT" : "POST",
        body: form,
        token: getToken(),
      });
      setForm(null);
      setAviso("Ficha de ART salva.");
      await carregar();
    } catch (e) {
      setErro(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function baixar(a, anexo = false) {
    setBusy(true);
    try {
      salvarBlob(
        await requestBlob(anexo ? a.anexo.caminho : `/api/arts/${a.id}/pdf`, {
          token: getToken(),
        }),
        anexo ? a.anexo.nome : "ficha-conferencia-art.pdf",
      );
    } catch (e) {
      setErro(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function excluir(a) {
    if (!window.confirm("Excluir esta ficha em rascunho?")) return;
    setBusy(true);
    try {
      await request(`/api/arts/${a.id}?revisao=${a.revisao}`, {
        method: "DELETE",
        token: getToken(),
      });
      await carregar();
      setAviso("Rascunho excluído.");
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
          <h1>ART</h1>
          <p className="page-subtitle">
            Prepare informações e acompanhe o registro junto ao CREA.
          </p>
        </div>
        <button
          className="btn btn-primary"
          disabled={busy}
          onClick={() => {
            if (!form || window.confirm("Descartar a ficha não salva?"))
              setForm({ ...vazio });
          }}
        >
          Nova ficha de ART
        </button>
      </header>
      <p className="ux-offline">
        A ficha gerada aqui é auxiliar. O registro e a emissão da ART válida
        devem ser realizados no CREA. As situações são informadas por você e não
        são verificadas automaticamente.
      </p>
      {form && (
        <form className="card module-form" onSubmit={salvar}>
          <h2>{form.id ? "Editar ficha" : "Nova ficha"}</h2>
          <fieldset disabled={busy} className="form-grid itens-editor">
            <legend>Dados para conferência</legend>
            <label>
              Projeto
              <select
                aria-label="Projeto"
                required
                value={form.projetoId}
                disabled={!!form.id}
                onChange={(e) => mudar("projetoId", e.target.value)}
              >
                <option value="">Selecione</option>
                {projetos.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.titulo}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Registro profissional
              <input
                required
                minLength={3}
                maxLength={100}
                value={form.registroProfissional}
                onChange={(e) => mudar("registroProfissional", e.target.value)}
              />
            </label>
            <label>
              UF do CREA
              <select
                aria-label="UF do CREA"
                value={form.uf}
                onChange={(e) => mudar("uf", e.target.value)}
              >
                {"AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO"
                  .split(" ")
                  .map((uf) => (
                    <option key={uf}>{uf}</option>
                  ))}
              </select>
            </label>
            <label>
              Situação informada
              <select
                aria-label="Situação informada"
                value={form.status}
                onChange={(e) => mudar("status", e.target.value)}
              >
                {Object.entries(situacoes).map(([k, v]) => (
                  <option value={k} key={k}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
            <label className="span-2">
              Atividade
              <input
                required
                minLength={3}
                maxLength={300}
                value={form.atividade}
                onChange={(e) => mudar("atividade", e.target.value)}
              />
            </label>
            <label className="span-2">
              Objeto do contrato
              <textarea
                required
                minLength={3}
                maxLength={2000}
                value={form.objeto}
                onChange={(e) => mudar("objeto", e.target.value)}
              />
            </label>
            <label>
              Valor do contrato (R$)
              <input
                type="number"
                required
                min="0"
                max="999999999.99"
                step="0.01"
                value={form.valorContrato}
                onChange={(e) => mudar("valorContrato", e.target.value)}
              />
            </label>
            <label>
              Início
              <input
                type="date"
                required
                value={form.dataInicio}
                onChange={(e) => mudar("dataInicio", e.target.value)}
              />
            </label>
            <label>
              Fim (opcional)
              <input
                type="date"
                min={form.dataInicio}
                value={form.dataFim || ""}
                onChange={(e) => mudar("dataFim", e.target.value)}
              />
            </label>
            <label>
              Número da ART
              <input
                maxLength={100}
                value={form.numero || ""}
                onChange={(e) => mudar("numero", e.target.value)}
                required={["registrada", "baixada"].includes(form.status)}
              />
            </label>
            <label>
              Data do registro
              <input
                type="date"
                value={form.dataRegistro || ""}
                onChange={(e) => mudar("dataRegistro", e.target.value)}
                required={["registrada", "baixada"].includes(form.status)}
              />
            </label>
            <label className="span-2">
              PDF emitido pelo CREA
              <select
                aria-label="PDF emitido pelo CREA"
                value={form.anexoId || ""}
                onChange={(e) => mudar("anexoId", e.target.value)}
                required={["registrada", "baixada"].includes(form.status)}
              >
                <option value="">Selecione um PDF enviado em Documentos</option>
                {anexos.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.nome} · versão {a.versao}
                  </option>
                ))}
              </select>
            </label>
            <label className="span-2">
              Observações
              <textarea
                maxLength={2000}
                value={form.observacoes || ""}
                onChange={(e) => mudar("observacoes", e.target.value)}
              />
            </label>
          </fieldset>
          {erroAnexos && <p role="alert">{erroAnexos}</p>}
          <div className="page-actions">
            <button
              className="btn"
              type="button"
              disabled={busy}
              onClick={() => {
                if (window.confirm("Descartar alterações não salvas?"))
                  setForm(null);
              }}
            >
              Cancelar
            </button>
            <button className="btn btn-primary" disabled={busy}>
              {busy ? "Salvando…" : "Salvar ficha"}
            </button>
          </div>
        </form>
      )}
      {erro && (
        <p role="alert" className="server-error">
          {erro}
          <button
            className="btn"
            onClick={() => {
              setErro("");
              carregar();
            }}
          >
            Atualizar lista
          </button>
        </p>
      )}
      {aviso && <p role="status">{aviso}</p>}
      <div className="documentos-lista">
        {lista.map((a) => (
          <article className="card documento" key={a.id}>
            <h2>{a.projeto.titulo}</h2>
            <p>{a.atividade}</p>
            <p>Situação informada: {situacoes[a.status]}</p>
            {a.numero && <p>Número: {a.numero}</p>}
            <div className="page-actions">
              <button
                className="btn"
                disabled={busy}
                onClick={() => {
                  if (!form || window.confirm("Descartar a ficha não salva?"))
                    setForm(a);
                }}
              >
                Editar ficha
              </button>
              <button className="btn" disabled={busy} onClick={() => baixar(a)}>
                Baixar ficha de conferência
              </button>
              {a.anexo && (
                <button
                  className="btn"
                  disabled={busy}
                  onClick={() => baixar(a, true)}
                >
                  Baixar PDF anexado
                </button>
              )}
              {a.status === "rascunho" && (
                <button
                  className="btn"
                  disabled={busy}
                  onClick={() => excluir(a)}
                >
                  Excluir rascunho
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
      {!lista.length && <p>Nenhuma ficha de ART cadastrada.</p>}
    </>
  );
}
