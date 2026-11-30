import { useEffect, useRef, useState } from 'react';
import { useFormUX, focusInvalid } from '../../hooks/useFormUX';
import { salvarDiario, CLIMAS, FUNCOES, EQUIPAMENTOS, MAX_FOTOS, MAX_FOTO_MB, validarFoto } from '../../services/diarioService';
import { getUser } from '../../services/authService';
import { hojeLocal } from '../../utils/datas';
import { IconPlus, IconClose, IconCamera, IconTrash } from '../icons';
import Campo from '../Campo';
import FotoRegistro from './FotoRegistro';
function EditorLinhas({ legenda, linhas, setLinhas, campo, sugestoes, placeholder, erro, desabilitado }) {
  const erroId = `linhas-${campo}-erro`;
  const invalida = l => Boolean(erro && (l[campo].trim() || String(l.qtd).trim()) && (!l[campo].trim() || l[campo].trim().length > 60 || !Number.isInteger(Number(l.qtd)) || Number(l.qtd) < 1 || Number(l.qtd) > 1000));
  const listaId = `sug-${campo}`;

  const mudar = (i, chave, valor) =>
    setLinhas((ls) => ls.map((l, k) => (k === i ? { ...l, [chave]: valor } : l)));

  return (
    <div className="field span-2">
      <span className="label-like">{legenda}</span>
      <datalist id={listaId}>
        {sugestoes.map((s) => (
          <option key={s} value={s} />
        ))}
      </datalist>

      <div className="linhas">
        {linhas.map((l, i) => (
          <div key={i} className="linha">
            <input
              type="text"
              maxLength={60}
              list={listaId}
              placeholder={placeholder}
              aria-label={`${legenda}: nome (linha ${i + 1})`}
              aria-invalid={invalida(l)} aria-describedby={invalida(l) ? erroId : undefined}
              value={l[campo]}
              onChange={(e) => mudar(i, campo, e.target.value)}
              disabled={desabilitado}
            />
            <input
              type="number"
              min="1"
              max="1000"
              step="1"
              inputMode="numeric"
              placeholder="Qtd"
              aria-label={`${legenda}: quantidade (linha ${i + 1})`}
              aria-invalid={invalida(l)} aria-describedby={invalida(l) ? erroId : undefined}
              value={l.qtd}
              onChange={(e) => mudar(i, "qtd", e.target.value)}
              disabled={desabilitado}
            />
            <button
              type="button"
              className="icon-btn"
              aria-label={`Remover linha ${i + 1} de ${legenda.toLowerCase()}`}
              disabled={desabilitado}
              onClick={() =>
                setLinhas((ls) =>
                  ls.length > 1 ? ls.filter((_, k) => k !== i) : [{ [campo]: "", qtd: "" }]
                )
              }
            >
              <IconTrash size={18} />
            </button>
          </div>
        ))}
      </div>

      <button
        type="button"
        className="btn btn-sm btn-add"
        onClick={() => setLinhas((ls) => [...ls, { [campo]: "", qtd: "" }])}
        disabled={desabilitado || linhas.length >= 30}
      >
        <IconPlus size={16} />
        Adicionar linha
      </button>

      {erro && (
        <span id={erroId} className="error" role="alert">
          {erro}
        </span>
      )}
    </div>
  );
}

export default function DiarioModal({ projetos, onClose, onSalvo }) {
  const ref = useRef(null);
  const requisicao = useRef({});
  const [otimizarFotos, setOtimizarFotos] = useState(true);
  const fotosRef = useRef([]);
  const fotosEnviadas = useRef(new Map());

  const [form, setForm] = useState({
    projetoId: "",
    atividade: "",
    data: hojeLocal(),
    clima: "ensolarado",
    descricao: "",
    observacoes: "",
  });
  const [mao, setMao] = useState([{ funcao: "", qtd: "" }]);
  const [equip, setEquip] = useState([{ nome: "", qtd: "" }]);
  const [fotos, setFotos] = useState([]); // { id, file, preview }
  const [erros, setErros] = useState({});
  const [erroServidor, setErroServidor] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [progresso, setProgresso] = useState("");
  const ux = useFormUX(ref, {form, mao, equip, fotos: fotos.map(f => f.id)}, salvando);

  useEffect(() => {
    const el = ref.current;
    if (el && !el.open) el.showModal();
  }, []);

  // Libera as prévias das fotos ao fechar a janela.
  useEffect(() => {
    fotosRef.current = fotos;
  }, [fotos]);
  useEffect(
    () => () => fotosRef.current.forEach((f) => URL.revokeObjectURL(f.preview)),
    []
  );

  const mudar = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.value }));

  function adicionarFotos(e) {
    if (salvando) return;
    const escolhidas = Array.from(e.target.files || []);
    e.target.value = ""; // permite escolher o mesmo arquivo de novo
    if (escolhidas.length === 0) return;

    const aviso = [];
    const aceitas = [];
    for (const file of escolhidas) {
      const erro = validarFoto(file);
      if (erro) {
        aviso.push(erro);
      } else if (fotos.length + aceitas.length >= MAX_FOTOS) {
        aviso.push(`"${file.name}": máximo de ${MAX_FOTOS} fotos por registro.`);
      } else {
        aceitas.push(file);
      }
    }

    const novas = aceitas.map((file) => ({
      id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2)}`,
      file,
      preview: URL.createObjectURL(file),
    }));

    setFotos((atual) => [...atual, ...novas]);
    setErros((er) => ({ ...er, fotos: aviso.join(" ") }));
  }

  function removerFoto(id) {
    if (salvando) return;
    const alvo = fotos.find((f) => f.id === id);
    if (alvo) URL.revokeObjectURL(alvo.preview);
    fotosEnviadas.current.delete(id);
    setFotos((atual) => atual.filter((f) => f.id !== id));
    setErros((er) => ({ ...er, fotos: "" }));
  }

  // Valida as linhas preenchidas (nome + quantidade inteira maior que zero)
  function lerLinhas(linhas, campo) {
    const itens = [];
    let invalida = false;
    for (const l of linhas) {
      const nome = l[campo].trim();
      const texto = String(l.qtd).trim();
      if (!nome && !texto) continue;
      const qtd = Number(texto);
      if (!nome || nome.length > 60 || !Number.isInteger(qtd) || qtd < 1 || qtd > 1000) {
        invalida = true;
        continue;
      }
      itens.push({ [campo]: nome, qtd });
    }
    return { itens, invalida: invalida || itens.length > 30 };
  }

  async function enviar(e) {
    e.preventDefault();
    if (salvando) return;
    setErroServidor("");

    const projeto = projetos.find((p) => String(p.id) === form.projetoId);
    const m = lerLinhas(mao, "funcao");
    const eq = lerLinhas(equip, "nome");

    const novos = {};
    if (!projeto) novos.projeto = "Selecione o projeto.";
    if (form.atividade.trim().length > 200)
      novos.atividade = "A atividade deve ter até 200 caracteres.";
    if (!form.data) novos.data = "Informe a data.";
    else if (form.data > hojeLocal()) novos.data = "A data não pode ser no futuro.";
    if (form.descricao.trim().length < 3 || form.descricao.trim().length > 5000)
      novos.descricao = "A descrição deve ter entre 3 e 5000 caracteres.";
    if (form.observacoes.trim().length > 2000)
      novos.observacoes = "As observações devem ter até 2000 caracteres.";
    if (m.invalida)
      novos.mao = "Use até 30 linhas, com nome de 1 a 60 caracteres e quantidade inteira de 1 a 1000.";
    if (eq.invalida)
      novos.equip = "Use até 30 linhas, com nome de 1 a 60 caracteres e quantidade inteira de 1 a 1000.";
    const errosFotos = fotos.map((foto) => validarFoto(foto.file)).filter(Boolean);
    if (fotos.length > MAX_FOTOS) errosFotos.push(`Selecione no máximo ${MAX_FOTOS} fotos.`);
    if (errosFotos.length) novos.fotos = errosFotos.join(" ");
    setErros(novos);
    if (Object.keys(novos).length > 0) { focusInvalid(ref.current); return; }

    setSalvando(true);
    setProgresso("Salvando registro…");
    try {
      const resultado = await salvarDiario({
        projetoId: projeto.id,
        projeto: projeto.titulo,
        atividade: form.atividade.trim(),
        data: form.data,
        clima: form.clima,
        descricao: form.descricao.trim(),
        observacoes: form.observacoes.trim(),
        maoDeObra: m.itens,
        equipamentos: eq.itens,
        autor: getUser()?.nome ?? "",
        fotos,
        otimizarFotos,
      }, { fotosEnviadas: fotosEnviadas.current, requisicao: requisicao.current, onProgresso: setProgresso });
      fotos.forEach((foto) => URL.revokeObjectURL(foto.preview));
      fotosRef.current = [];
      fotosEnviadas.current.clear();
      setFotos([]);
      setForm({ projetoId: "", atividade: "", data: hojeLocal(), clima: "ensolarado", descricao: "", observacoes: "" });
      setMao([{ funcao: "", qtd: "" }]);
      setEquip([{ nome: "", qtd: "" }]);
      onSalvo(resultado);
    } catch (err) {
      setErroServidor(err.message || "Não foi possível salvar o registro.");
    } finally {
      setSalvando(false);
      setProgresso("");
    }
  }

  const semProjetos = projetos.length === 0;

  return (
    <dialog
      ref={ref}
      className="modal modal-lg"
      aria-labelledby="novo-titulo"
      onClose={onClose}
      onCancel={ux.cancel}
      onClick={(e) => {
        if (e.target === ref.current) ux.close();
      }}
    >
      <form onSubmit={enviar} noValidate>
        <header className="modal-header">
          <h2 id="novo-titulo">Novo Registro</h2>
          <button type="button" className="icon-btn" aria-label="Fechar" onClick={ux.close} disabled={salvando}>
            <IconClose size={18} />
          </button>
        </header>

        <div className="modal-body form-grid">
          <Campo id="projeto" rotulo="Projeto" erro={erros.projeto} className="span-2">
            <select
              id="projeto"
              value={form.projetoId}
              onChange={mudar("projetoId")}
              aria-invalid={Boolean(erros.projeto)} aria-describedby={erros.projeto ? "projeto-erro" : undefined}
              disabled={salvando || semProjetos}
            >
              <option value="">
                {semProjetos ? "Nenhum projeto cadastrado" : "Selecione o projeto"}
              </option>
              {projetos.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.titulo}
                </option>
              ))}
            </select>
          </Campo>

          <Campo id="atividade" rotulo="Atividade do dia" erro={erros.atividade} className="span-2">
            <input
              id="atividade"
              type="text"
              placeholder="Ex.: Concretagem da laje"
              maxLength={200}
              value={form.atividade}
              onChange={mudar("atividade")}
              aria-invalid={Boolean(erros.atividade)} aria-describedby={erros.atividade ? "atividade-erro" : undefined}
              disabled={salvando}
            />
          </Campo>

          <Campo id="data" rotulo="Data" erro={erros.data}>
            <input
              id="data"
              type="date"
              max={hojeLocal()}
              value={form.data}
              onChange={mudar("data")}
              aria-invalid={Boolean(erros.data)} aria-describedby={erros.data ? "data-erro" : undefined}
              disabled={salvando}
            />
          </Campo>

          <Campo id="clima" rotulo="Clima">
            <select id="clima" value={form.clima} onChange={mudar("clima")} disabled={salvando}>
              {CLIMAS.map((c) => (
                <option key={c.valor} value={c.valor}>
                  {c.rotulo}
                </option>
              ))}
            </select>
          </Campo>

          <Campo id="descricao" rotulo="Relato das atividades" erro={erros.descricao} className="span-2">
            <textarea
              id="descricao" required
              rows={4}
              maxLength={5000}
              placeholder="O que foi feito hoje no canteiro?"
              value={form.descricao}
              onChange={mudar("descricao")}
              aria-invalid={Boolean(erros.descricao)} aria-describedby={erros.descricao ? "descricao-erro" : undefined}
              disabled={salvando}
            />
            <p className="ux-field-note" aria-hidden="true">{form.descricao.length}/5000 caracteres</p>
          </Campo>

          <Campo id="observacoes" rotulo="Observações (opcional)" erro={erros.observacoes} className="span-2">
            <textarea
              id="observacoes"
              rows={2}
              maxLength={2000}
              placeholder="Pendências, ocorrências, pedidos de material..."
              value={form.observacoes}
              onChange={mudar("observacoes")}
              aria-invalid={Boolean(erros.observacoes)} aria-describedby={erros.observacoes ? "observacoes-erro" : undefined}
              disabled={salvando}
            />
          </Campo>

          <EditorLinhas
            legenda="Mão de obra"
            linhas={mao}
            setLinhas={setMao}
            campo="funcao"
            sugestoes={FUNCOES}
            placeholder="Função (ex.: Pedreiros)"
            erro={erros.mao}
            desabilitado={salvando}
          />

          <EditorLinhas
            legenda="Equipamentos"
            linhas={equip}
            setLinhas={setEquip}
            campo="nome"
            sugestoes={EQUIPAMENTOS}
            placeholder="Equipamento (ex.: Betoneira)"
            erro={erros.equip}
            desabilitado={salvando}
          />

          <div className="field span-2">
            <span className="label-like">
              Fotos ({fotos.length}/{MAX_FOTOS})
            </span>

            {fotos.length > 0 && (
              <div className="fotos-grid">
                {fotos.map((f, i) => (
                  <div key={f.id} className="foto-item">
                    <FotoRegistro src={f.preview} alt={`Prévia de ${f.file.name}`} />
                    <button
                      type="button"
                      className="foto-remove"
                      aria-label={`Remover foto ${i + 1}`}
                      onClick={() => removerFoto(f.id)}
                      disabled={salvando}
                    >
                      <IconClose size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <label className="btn btn-sm btn-add file-btn">
              <IconCamera size={16} />
              Adicionar fotos
              <input
                id="fotos"
                className="sr-only"
                type="file"
                accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                multiple
                onChange={adicionarFotos}
                disabled={salvando || fotos.length >= MAX_FOTOS}
              />
            </label>

            <span className="cell-sub">JPG, JPEG ou PNG, até {MAX_FOTO_MB} MB por foto.</span>
            <label className="checkbox-label"><input type="checkbox" checked={otimizarFotos} onChange={e => setOtimizarFotos(e.target.checked)} disabled={salvando} />Otimizar fotos para envio (até 1920 px)</label>
            <p className="ux-field-note">Desmarque para enviar os arquivos na resolução original.</p>

            {erros.fotos && (
              <span className="error" role="alert">
                {erros.fotos}
              </span>
            )}
          </div>
        </div>

        {progresso && (
          <p className="cell-sub modal-erro" role="status" aria-live="polite">{progresso}</p>
        )}

        {erroServidor && (
          <div className="server-error modal-erro" role="alert">
            {erroServidor}
          </div>
        )}

        <footer className="modal-footer">
          <button type="button" className="btn" onClick={ux.close} disabled={salvando}>
            Cancelar
          </button>
          <button type="submit" className="btn btn-primary" disabled={salvando || semProjetos}>
            {salvando ? "Salvando..." : "Salvar registro"}
          </button>
        </footer>
      </form>
    </dialog>
  );
}
