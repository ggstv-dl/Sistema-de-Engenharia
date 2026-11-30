import { validarCliente } from "../utils/validacao";
import { listarClientesPaginados } from "../services/clientesService";
import { useListaPaginada } from "../hooks/useListaPaginada";
import { Paginacao } from "../components/UX";
import { useEffect, useRef, useState } from "react";
import { criarCliente, atualizarCliente, excluirCliente } from "../services/clientesService";
import { useFormUX, focusInvalid } from "../hooks/useFormUX";
import { SearchField, ResultStatus, SuccessNotice } from "../components/UX";
import { IconPlus, IconPencil, IconTrash, IconClose, IconUsers } from "../components/icons";

const POR_PAGINA = 8;

function ClienteModal({ cliente, onClose, onSalvo }) {
  const ref = useRef(null);
  const editando = Boolean(cliente?.id);
  const [form, setForm] = useState(() => ({
    nome: cliente?.nome ?? "", email: cliente?.email ?? "", telefone: cliente?.telefone ?? "",
  }));
  const [erros, setErros] = useState({});
  const [erroServidor, setErroServidor] = useState("");
  const [salvando, setSalvando] = useState(false);
  const ux = useFormUX(ref, form, salvando);

  useEffect(() => { ref.current?.showModal(); }, []);

  async function enviar(event) {
    event.preventDefault();
    if (salvando) return;
    const dados = { nome: form.nome.trim(), email: form.email.trim().toLowerCase(), telefone: form.telefone.trim() };
    const novos = validarCliente(dados);
    setErros(novos);
    setErroServidor("");
    if (Object.keys(novos).length) { focusInvalid(ref.current); return; }
    setSalvando(true);
    try {
      if (editando) await atualizarCliente(cliente.id, dados);
      else await criarCliente(dados);
      ux.markSaved();
      onSalvo(editando ? "Informações do cliente atualizadas com sucesso." : "Cliente cadastrado com sucesso.");
    } catch (erro) {
      if (erro.status === 409) { setErros({ email: erro.message }); focusInvalid(ref.current); }
      else setErroServidor(erro.message || "Não foi possível salvar o cliente.");
    } finally { setSalvando(false); }
  }

  const campos = [
    { nome: "nome", rotulo: "Nome ou razão social", tipo: "text", autocomplete: "organization", limite: 100 },
    { nome: "email", rotulo: "E-mail", tipo: "email", autocomplete: "email", limite: 254 },
    { nome: "telefone", rotulo: "Telefone", tipo: "tel", autocomplete: "tel", limite: 30 },
  ];

  return (
    <dialog ref={ref} className="modal" aria-labelledby="cliente-modal-titulo" onClose={onClose} onCancel={ux.cancel}
      onClick={(event) => { if (event.target === ref.current) ux.close(); }}>
      <form onSubmit={enviar} noValidate>
        <header className="modal-header">
          <h2 id="cliente-modal-titulo">{editando ? "Editar cliente" : "Novo cliente"}</h2>
          <button type="button" className="icon-btn" aria-label="Fechar" onClick={ux.close} disabled={salvando}><IconClose size={18} /></button>
        </header>
        <div className="modal-body">
          {campos.map((campo) => (
            <div className="field" key={campo.nome}>
              <label htmlFor={`cliente-${campo.nome}`}>{campo.rotulo}</label>
              <input id={`cliente-${campo.nome}`} type={campo.tipo} autoComplete={campo.autocomplete} maxLength={campo.limite}
                required value={form[campo.nome]} disabled={salvando}
                onChange={(event) => setForm((anterior) => ({ ...anterior, [campo.nome]: event.target.value }))}
                aria-invalid={Boolean(erros[campo.nome])} aria-describedby={erros[campo.nome] ? `cliente-${campo.nome}-erro` : undefined} />
              {erros[campo.nome] && <span className="error" id={`cliente-${campo.nome}-erro`} role="alert">{erros[campo.nome]}</span>}
            </div>
          ))}
        </div>
        {erroServidor && <div className="server-error modal-erro" role="alert">{erroServidor}</div>}
        <footer className="modal-footer">
          <button type="button" className="btn" onClick={ux.close} disabled={salvando}>Cancelar</button>
          <button type="submit" className="btn btn-primary" disabled={salvando}>{salvando ? "Salvando..." : "Salvar cliente"}</button>
        </footer>
      </form>
    </dialog>
  );
}

function ExcluirModal({ cliente, onClose, onExcluido }) {
  const ref = useRef(null);
  const [excluindo, setExcluindo] = useState(false);
  const [erro, setErro] = useState("");
  useEffect(() => { ref.current?.showModal(); }, []);
  function fechar() { if (!excluindo) ref.current?.close(); }
  async function excluir() {
    if (excluindo) return;
    setExcluindo(true); setErro("");
    try { await excluirCliente(cliente.id); onExcluido("Cliente excluído com sucesso."); }
    catch (err) { setErro(err.message || "Não foi possível excluir o cliente."); }
    finally { setExcluindo(false); }
  }
  return (
    <dialog ref={ref} className="modal" aria-labelledby="excluir-cliente-titulo" aria-describedby="excluir-cliente-descricao"
      onClose={onClose} onCancel={(event) => { event.preventDefault(); fechar(); }}
      onClick={(event) => { if (event.target === ref.current) fechar(); }}>
      <header className="modal-header">
        <h2 id="excluir-cliente-titulo">Excluir cliente</h2>
        <button type="button" className="icon-btn" aria-label="Fechar" disabled={excluindo} onClick={fechar}><IconClose size={18} /></button>
      </header>
      <div className="modal-body">
        <p id="excluir-cliente-descricao">Deseja excluir <strong>{cliente.nome}</strong>{cliente.compartilhado && <span className="cell-sub">Cadastro compartilhado com engenheiros vinculados</span>}? Esta ação não pode ser desfeita.</p>
        <p className="cell-sub">Clientes com projetos vinculados precisam ser mantidos no cadastro.</p>
      </div>
      {erro && <div className="server-error modal-erro" role="alert">{erro}</div>}
      <footer className="modal-footer">
        <button type="button" className="btn" autoFocus disabled={excluindo} onClick={fechar}>Cancelar</button>
        <button type="button" className="btn cliente-btn-excluir" disabled={excluindo} onClick={excluir}>{excluindo ? "Excluindo..." : "Excluir cliente"}</button>
      </footer>
    </dialog>
  );
}

export default function Clientes() {
  const [busca, setBusca] = useState("");
  const [modal, setModal] = useState(null);
  const [aviso, setAviso] = useState("");
  const { itens: clientes, carregando, erro, carregar, total, totalGeral, pagina: atual, paginas, setPagina } = useListaPaginada(listarClientesPaginados, { busca }, POR_PAGINA);
  const filtrados = clientes, visiveis = clientes;
  function aoSalvar(mensagem) { setModal(null); setAviso(mensagem); carregar(); }
  function limparBusca() { setBusca(""); setPagina(1); }

  return (
    <>
      <header className="page-header">
        <div><h1>Clientes</h1><p className="page-subtitle">Gerencie os dados e contatos dos seus clientes</p></div>
        <div className="page-actions"><button type="button" className="btn btn-primary" onClick={() => setModal({ tipo: "form" })}><IconPlus size={18} />Novo cliente</button></div>
      </header>
      <SuccessNotice message={aviso} onDismiss={() => setAviso("")} />
      <div className="toolbar clientes-toolbar">
        <SearchField label="Buscar clientes" placeholder="Buscar por nome, e-mail ou telefone" value={busca} onChange={(valor) => { setBusca(valor); setPagina(1); }} />
      </div>
      <ResultStatus count={total} total={totalGeral} noun="clientes" loading={carregando} error={erro} onClear={busca ? limparBusca : undefined} />
      {carregando && <div className="card" aria-busy="true" aria-label="Carregando clientes">{[0, 1, 2].map((i) => <div key={i} className="skeleton skeleton-row" />)}</div>}
      {!carregando && erro && <div className="card state state-error" role="alert"><p>{erro}</p><button type="button" className="btn" onClick={carregar}>Tentar novamente</button></div>}
      {!carregando && !erro && !filtrados.length && <div className="card state">
        <IconUsers size={32} /><p>{busca ? "Nenhum cliente encontrado para esta busca." : "Nenhum cliente cadastrado ainda."}</p>
        <button type="button" className="btn" onClick={busca ? limparBusca : () => setModal({ tipo: "form" })}>{busca ? "Limpar busca" : "Cadastrar primeiro cliente"}</button>
      </div>}
      {!carregando && !erro && filtrados.length > 0 && <section className="card table-card" aria-label="Lista de clientes">
        <div className="table-wrap" tabIndex={0} role="region" aria-label="Tabela de clientes">
          <table className="tabela clientes-tabela tabela-mobile" role="table">
            <thead role="rowgroup"><tr role="row"><th scope="col">Nome ou razão social</th><th scope="col">E-mail</th><th scope="col">Telefone</th><th scope="col">Ações</th></tr></thead>
            <tbody role="rowgroup">{visiveis.map((cliente) => <tr key={cliente.id} role="row">
              <td role="cell" data-label="Cliente"><strong>{cliente.nome}</strong>{cliente.compartilhado && <span className="cell-sub">Cadastro compartilhado com engenheiros vinculados</span>}</td>
              <td role="cell" data-label="E-mail"><a href={`mailto:${cliente.email}`}>{cliente.email}</a></td>
              <td role="cell" data-label="Telefone"><a href={`tel:${cliente.telefone.replace(/[^\d+]/g, "")}`}>{cliente.telefone}</a></td>
              <td role="cell" data-label="Ações"><div className="cliente-acoes">
                <button type="button" className="btn btn-sm" aria-label={`Editar ${cliente.nome}`} onClick={() => setModal({ tipo: "form", cliente })}><IconPencil size={18} /><span className="acao-rotulo">Editar</span></button>
                <button type="button" className="btn btn-sm" aria-label={`Excluir ${cliente.nome}`} onClick={() => setModal({ tipo: "excluir", cliente })}><IconTrash size={18} /><span className="acao-rotulo">Excluir</span></button>
              </div></td>
            </tr>)}</tbody>
          </table>
        </div>
        <Paginacao pagina={atual} paginas={paginas} total={total} limite={POR_PAGINA} onChange={setPagina} loading={carregando} />
      </section>}
      {modal?.tipo === "form" && <ClienteModal cliente={modal.cliente} onClose={() => setModal(null)} onSalvo={aoSalvar} />}
      {modal?.tipo === "excluir" && <ExcluirModal cliente={modal.cliente} onClose={() => setModal(null)} onExcluido={aoSalvar} />}
    </>
  );
}
