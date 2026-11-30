import { moeda } from "../../services/orcamentosService";
export default function ItensEditor({ itens, onChange, disabled }) {
  const alterar = (i, campo, valor) =>
    onChange(
      itens.map((item, j) => (j === i ? { ...item, [campo]: valor } : item)),
    );
  return (
    <fieldset className="span-2 itens-editor" disabled={disabled}>
      <legend>Itens do orçamento</legend>
      {itens.map((item, i) => (
        <div className="item-orcamento" key={i}>
          <strong>Item {i + 1}</strong>
          <label>
            Descrição
            <input
              aria-label={`Descrição do item ${i + 1}`}
              value={item.descricao}
              maxLength={300}
              required
              onChange={(e) => alterar(i, "descricao", e.target.value)}
            />
          </label>
          <div className="form-grid">
            <label>
              Unidade
              <input
                aria-label={`Unidade do item ${i + 1}`}
                value={item.unidade}
                maxLength={15}
                required
                onChange={(e) => alterar(i, "unidade", e.target.value)}
              />
            </label>
            <label>
              Quantidade
              <input
                aria-label={`Quantidade do item ${i + 1}`}
                type="number"
                min="0.001"
                max="1000000"
                step="0.001"
                required
                value={item.qtd}
                onChange={(e) => alterar(i, "qtd", e.target.value)}
              />
            </label>
            <label>
              Preço unitário (R$)
              <input
                aria-label={`Preço do item ${i + 1}`}
                type="number"
                min="0"
                max="999999999.99"
                step="0.01"
                required
                value={item.preco}
                onChange={(e) => alterar(i, "preco", e.target.value)}
              />
            </label>
            <span>
              Total aproximado: {moeda(Number(item.qtd) * Number(item.preco))}
            </span>
          </div>
          {item.referencia && (
            <p className="cell-sub">
              {item.codigo} · {item.referencia}
            </p>
          )}
          <button
            type="button"
            className="btn"
            onClick={() => onChange(itens.filter((_, j) => j !== i))}
          >
            Remover item {i + 1}
          </button>
        </div>
      ))}
      <button
        type="button"
        className="btn"
        disabled={itens.length >= 200}
        onClick={() =>
          onChange([
            ...itens,
            { descricao: "", unidade: "un", qtd: "1", preco: "", codigo: "" },
          ])
        }
      >
        Adicionar item
      </button>
    </fieldset>
  );
}
