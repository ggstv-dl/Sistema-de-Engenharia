import { validarCliente, limites } from "../../utils/validacao";
import { useCallback, useEffect, useRef, useState } from 'react';
import { useFormUX, focusInvalid } from '../../hooks/useFormUX';
import { salvarProjeto, STATUS, PRIORIDADES } from '../../services/projetosService';
import { criarCliente, listarClientes } from '../../services/clientesService';
import { getUser } from '../../services/authService';
import { IconPlus, IconClose } from '../icons';
import Campo from '../Campo';
const NOVO_CLIENTE = '__novo_cliente__';
const clienteVazio = () => ({ nome: '', email: '', telefone: '' });
export default function ProjetoModal({ projeto, onClose, onSalvo }) {
  const ref = useRef(null);
  const editando = Boolean(projeto?.id);

  const [form, setForm] = useState(() => ({
    titulo: projeto?.titulo ?? "",
    cliente: projeto?.cliente ?? "",
    clienteId: projeto?.clienteId ?? "",
    engenheiro: projeto?.engenheiro ?? getUser()?.nome ?? "",
    localizacao: projeto?.localizacao ?? "",
    status: projeto?.status ?? "planejamento",
    prioridade: projeto?.prioridade ?? "media",
    dataInicio: projeto?.dataInicio ?? "",
  }));
  const [erros, setErros] = useState({});
  const [erroServidor, setErroServidor] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [clientes, setClientes] = useState([]);
  const [carregandoClientes, setCarregandoClientes] = useState(true);
  const [erroClientes, setErroClientes] = useState("");
  const [novoClienteAberto, setNovoClienteAberto] = useState(false);
  const [formCliente, setFormCliente] = useState(clienteVazio);
  const [errosCliente, setErrosCliente] = useState({});
  const [erroClienteServidor, setErroClienteServidor] = useState("");
  const [salvandoCliente, setSalvandoCliente] = useState(false);
  const ocupado = salvando || salvandoCliente;
  const ux = useFormUX(ref, { form, formCliente, novoClienteAberto }, ocupado);

  const carregarClientes = useCallback(async () => {
    setCarregandoClientes(true);
    setErroClientes("");
    try {
      setClientes(await listarClientes());
    } catch (err) {
      setErroClientes(err.message || "Não foi possível carregar os clientes.");
    } finally {
      setCarregandoClientes(false);
    }
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (el && !el.open) el.showModal();
  }, []);

  useEffect(() => {
    carregarClientes();
  }, [editando, carregarClientes]);

  const mudar = (campo) => (e) =>
    setForm((f) => ({ ...f, [campo]: e.target.value }));

  function selecionarCliente(e) {
    const valor = e.target.value;
    const novo = valor === NOVO_CLIENTE;
    setNovoClienteAberto(novo);
    setFormCliente(clienteVazio());
    setErrosCliente({});
    setErroClienteServidor("");
    setErros((atuais) => ({ ...atuais, cliente: "" }));
    const cliente = clientes.find((item) => String(item.id) === valor);
    setForm((atual) => ({
      ...atual,
      clienteId: novo ? "" : valor,
      cliente: cliente?.nome ?? "",
    }));
  }

  function cancelarNovoCliente() {
    setNovoClienteAberto(false);
    setFormCliente(clienteVazio());
    setErrosCliente({});
    setErroClienteServidor("");
    setForm((atual) => ({ ...atual, clienteId: "", cliente: "" }));
  }

  async function salvarCliente() {
    if (ocupado) return;
    setErroClienteServidor("");
    const dados = {
      nome: formCliente.nome.trim(),
      email: formCliente.email.trim().toLowerCase(),
      telefone: formCliente.telefone.trim(),
    };
    const novos = validarCliente(dados);
    setErrosCliente(novos);
    if (Object.keys(novos).length > 0) { focusInvalid(ref.current); return; }

    setSalvandoCliente(true);
    try {
      const cliente = await criarCliente(dados);
      setClientes((atuais) => [...atuais, cliente]);
      setForm((atual) => ({ ...atual, clienteId: String(cliente.id), cliente: cliente.nome }));
      setErros((atuais) => ({ ...atuais, cliente: "" }));
      setNovoClienteAberto(false);
      setFormCliente(clienteVazio());
    } catch (err) {
      setErroClienteServidor(
        err.status === 409
          ? "Já existe um cliente com este e-mail."
          : err.message || "Não foi possível salvar o cliente."
      );
    } finally {
      setSalvandoCliente(false);
    }
  }

  async function enviar(e) {
    e.preventDefault();
    if (ocupado || novoClienteAberto || carregandoClientes || erroClientes) return;
    setErroServidor("");

    const novos = {};
    if (form.titulo.trim().length < limites.titulo.min || form.titulo.trim().length > limites.titulo.max)
      novos.titulo = "O nome do projeto deve ter entre 3 e 150 caracteres.";
    if (!form.clienteId) novos.cliente = "Selecione um cliente.";
    if (form.localizacao.trim().length > limites.localizacao.max) novos.localizacao = "A localização deve ter até 200 caracteres.";
    setErros(novos);
    if (Object.keys(novos).length > 0) { focusInvalid(ref.current); return; }

    setSalvando(true);
    try {
      await salvarProjeto({
        ...form,
        titulo: form.titulo.trim(),
        cliente: form.cliente.trim(),
        engenheiro: form.engenheiro.trim(),
        localizacao: form.localizacao.trim(),
        id: projeto?.id,
      });
      onSalvo();
    } catch (err) {
      setErroServidor(err.message || "Não foi possível salvar o projeto.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <dialog
      ref={ref}
      className="modal"
      aria-labelledby="modal-titulo"
      onClose={onClose}
      onCancel={ux.cancel}
      onClick={(e) => {
        if (e.target === ref.current) ux.close();
      }}
    >
      <form onSubmit={enviar} noValidate>
        <header className="modal-header">
          <h2 id="modal-titulo">{editando ? "Editar Projeto" : "Novo Projeto"}</h2>
          <button
            type="button"
            className="icon-btn"
            aria-label="Fechar"
            disabled={ocupado}
            onClick={ux.close}
          >
            <IconClose size={18} />
          </button>
        </header>

        <div className="modal-body form-grid">
          <Campo id="titulo" required rotulo="Nome do projeto" erro={erros.titulo} className="span-2">
            <input
              maxLength={limites.titulo.max}
              id="titulo"
              type="text"
              value={form.titulo}
              onChange={mudar("titulo")}
              aria-invalid={Boolean(erros.titulo)} aria-describedby={erros.titulo ? "titulo-erro" : undefined}
              disabled={ocupado}
            />
          </Campo>

          <Campo id="cliente" required rotulo="Cliente" erro={erros.cliente}>

                <select
                  id="cliente"
                  value={novoClienteAberto ? NOVO_CLIENTE : form.clienteId}
                  onChange={selecionarCliente}
                  disabled={ocupado || carregandoClientes || Boolean(erroClientes)}
                  aria-busy={carregandoClientes}
                  aria-invalid={Boolean(erros.cliente || erroClientes)}
                  aria-describedby={erroClientes ? "clientes-erro" : erros.cliente ? "cliente-erro" : undefined}
                >
                  <option value="">{carregandoClientes ? "Carregando clientes…" : "Selecione um cliente"}</option>
                  {clientes.map((cliente) => (
                    <option key={cliente.id} value={cliente.id}>{cliente.nome}</option>
                  ))}
                  <option value={NOVO_CLIENTE}>+ Novo cliente</option>
                </select>
                {erroClientes && (
                  <>
                    <span id="clientes-erro" className="error" role="alert">{erroClientes}</span>
                    <button type="button" className="btn" onClick={carregarClientes} disabled={ocupado}>
                      Tentar de novo
                    </button>
                  </>
                )}

          </Campo>

          <Campo id="engenheiro" rotulo="Engenheiro responsável">
            <input
              id="engenheiro"
              type="text"
              value={form.engenheiro}
              disabled
            />
          </Campo>

          {novoClienteAberto && (
            <div
              className="span-2 form-grid"
              role="group"
              aria-labelledby="novo-cliente-titulo"
              aria-busy={salvandoCliente}
              onKeyDown={(e) => {
                if (e.key === "Enter" && e.target.tagName === "INPUT") e.preventDefault();
              }}
            >
              <h3 id="novo-cliente-titulo" className="span-2">Novo cliente</h3>
              <Campo id="cliente-nome" rotulo="Nome" erro={errosCliente.nome} className="span-2">
                <input
                  id="cliente-nome"
                  value={formCliente.nome}
                  onChange={(e) => setFormCliente((atual) => ({ ...atual, nome: e.target.value }))}
                  aria-invalid={Boolean(errosCliente.nome)}
                  aria-describedby={errosCliente.nome ? "cliente-nome-erro" : undefined}
                  disabled={ocupado}
                />
              </Campo>
              <Campo id="cliente-email" rotulo="E-mail" erro={errosCliente.email}>
                <input
                  id="cliente-email"
                  type="email"
                  value={formCliente.email}
                  onChange={(e) => setFormCliente((atual) => ({ ...atual, email: e.target.value }))}
                  aria-invalid={Boolean(errosCliente.email)}
                  aria-describedby={errosCliente.email ? "cliente-email-erro" : undefined}
                  disabled={ocupado}
                />
              </Campo>
              <Campo id="cliente-telefone" rotulo="Telefone" erro={errosCliente.telefone}>
                <input
                  id="cliente-telefone"
                  type="tel"
                  value={formCliente.telefone}
                  onChange={(e) => setFormCliente((atual) => ({ ...atual, telefone: e.target.value }))}
                  aria-invalid={Boolean(errosCliente.telefone)}
                  aria-describedby={errosCliente.telefone ? "cliente-telefone-erro" : undefined}
                  disabled={ocupado}
                />
              </Campo>
              {erroClienteServidor && (
                <div className="server-error span-2" role="alert">{erroClienteServidor}</div>
              )}
              <div className="page-actions span-2">
                <button type="button" className="btn btn-primary" onClick={salvarCliente} disabled={ocupado}>
                  {salvandoCliente ? "Salvando…" : "Salvar cliente"}
                </button>
                <button type="button" className="btn" onClick={cancelarNovoCliente} disabled={ocupado}>
                  Cancelar
                </button>
              </div>
            </div>
          )}

          <Campo id="localizacao" maxLength={limites.localizacao.max} rotulo="Localização" className="span-2">
            <input
              id="localizacao" maxLength={limites.localizacao.max}
              type="text"
              placeholder="Cidade, UF"
              value={form.localizacao}
              onChange={mudar("localizacao")}
              disabled={ocupado}
            />
          </Campo>

          <Campo id="status" rotulo="Status">
            <select
              id="status"
              value={form.status}
              onChange={mudar("status")}
              disabled={ocupado}
            >
              {STATUS.map((s) => (
                <option key={s.valor} value={s.valor}>
                  {s.rotulo}
                </option>
              ))}
            </select>
          </Campo>

          <Campo id="prioridade" rotulo="Prioridade">
            <select
              id="prioridade"
              value={form.prioridade}
              onChange={mudar("prioridade")}
              disabled={ocupado}
            >
              {PRIORIDADES.map((p) => (
                <option key={p.valor} value={p.valor}>
                  {p.rotulo}
                </option>
              ))}
            </select>
          </Campo>

          <Campo id="dataInicio" rotulo="Data de início (opcional)">
            <input
              id="dataInicio"
              type="date"
              value={form.dataInicio}
              onChange={mudar("dataInicio")}
              disabled={ocupado}
            />
          </Campo>
        </div>

        {erroServidor && (
          <div className="server-error modal-erro" role="alert">
            {erroServidor}
          </div>
        )}

        <footer className="modal-footer">
          <button type="button" className="btn" onClick={ux.close} disabled={ocupado}>
            Cancelar
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={ocupado || novoClienteAberto || (carregandoClientes || Boolean(erroClientes))}
          >
            {salvando ? "Salvando..." : "Salvar"}
          </button>
        </footer>
      </form>
    </dialog>
  );
}
