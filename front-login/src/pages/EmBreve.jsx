// Tela provisória das páginas que ainda serão construídas.
export default function EmBreve({ titulo }) {
  return (
    <>
      <header className="page-header">
        <div>
          <h1>{titulo}</h1>
          <p className="page-subtitle">Funcionalidade ainda não disponível neste ambiente.</p>
        </div>
      </header>
      <div className="card state">
        <p>Continue usando as áreas disponíveis no menu. A geração de relatórios está disponível apenas na demonstração.</p>
      </div>
    </>
  );
}
