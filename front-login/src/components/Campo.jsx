export default function Campo({ id, rotulo, label, erro, error, className = '', children }) {
  const mensagem = erro ?? error;
  return <div className={`field ${className}`}><label htmlFor={id}>{rotulo ?? label}</label>{children}{mensagem && <span id={`${id}-${rotulo ? 'erro' : 'error'}`} className="error" role="alert">{mensagem}</span>}</div>;
}
