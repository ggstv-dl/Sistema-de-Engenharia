import { useEffect, useRef, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import Projetos from "./pages/Projetos";
import Clientes from "./pages/Clientes";
import Diario from "./pages/Diario";
import Orcamentos from "./pages/Orcamentos";
import { lazy, Suspense } from "react";
const Arts = lazy(() => import("./pages/Arts"));
const Sinapi = lazy(() => import("./pages/Sinapi"));
const Sincronizacao = lazy(() => import("./pages/Sincronizacao"));
const Documentos = lazy(() => import("./pages/Documentos"));
const Relatorios = lazy(() => import("./pages/Relatorios"));
import { isAuthenticated, logout, getUser } from "./services/authService";
import "./styles/login.css";
import "./styles/app.css";
import "./styles/componentes.css";
import "./styles/projetos.css";
import "./styles/diario.css";
import "./styles/clientes.css";
import "./styles/orcamentos.css";
import "./styles/relatorios.css";
import { onNaoAutorizado } from "./services/api";
import "./styles/ux.css";
import "./styles/modulos.css";
import "./styles/tema.css";
import "./styles/responsivo.css";

export default function App() {
  useEffect(() => { document.documentElement.dataset.theme = localStorage.getItem("se_theme") || "light"; }, []);
  const [logged, setLogged] = useState(isAuthenticated());

  const [sessionMessage, setSessionMessage] = useState("");
  const [reauth, setReauth] = useState(false);
  const authDialog = useRef(null);
  const [sessionEmail, setSessionEmail] = useState(getUser()?.email || "");
  useEffect(() => { if (reauth && !authDialog.current?.open) authDialog.current?.showModal(); }, [reauth]);
  useEffect(() => {
    onNaoAutorizado(() => {
      setReauth(true);
    });
    return () => onNaoAutorizado(null);
  }, []);
  if (!logged) return <Login sessionMessage={sessionMessage} onSuccess={() => { setSessionEmail(getUser()?.email || ""); setSessionMessage(""); setLogged(true); }} />;

  function handleLogout() {
    logout();
    setLogged(false);
  }

  return (
    <>
    {reauth && <dialog ref={authDialog} className="reauth-dialog" aria-label="Confirmar acesso" onCancel={event => event.preventDefault()}>
      <Login embedded expectedEmail={sessionEmail} sessionMessage="Sua sessão expirou. Confirme o acesso para continuar com os formulários e fotos preenchidos."
        onSuccess={() => { authDialog.current?.close(); setReauth(false); setSessionMessage("Acesso confirmado. Seus dados foram preservados; tente salvar novamente."); }} />
      <button type="button" className="btn reauth-sair" onClick={() => { if (window.confirm("Sair e descartar os formulários preenchidos?")) { setReauth(false); handleLogout(); } }}>Sair e descartar rascunhos</button>
    </dialog>}
    <BrowserRouter>
      <Routes>
        <Route element={<Layout onLogout={handleLogout} sessionMessage={sessionMessage} onDismissSession={() => setSessionMessage("")} />}>
          <Route index element={<Dashboard />} />
          <Route path="projetos" element={<Projetos />} />
          <Route path="clientes" element={<Clientes />} />
          <Route path="diario" element={<Diario />} />
          <Route path="orcamentos" element={<Orcamentos />} />
          <Route path="arts" element={<Suspense fallback={<p role="status">Carregando ART…</p>}><Arts /></Suspense>} />
          <Route path="sinapi" element={<Suspense fallback={<p role="status">Carregando referências…</p>}><Sinapi /></Suspense>} />
          <Route path="sincronizacao" element={<Suspense fallback={<p role="status">Carregando sincronização…</p>}><Sincronizacao /></Suspense>} />
          <Route path="documentos" element={<Suspense fallback={<p role="status">Carregando documentos…</p>}><Documentos /></Suspense>} />
          <Route path="relatorios" element={<Suspense fallback={<p role="status">Carregando relatórios…</p>}><Relatorios /></Suspense>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
    </>
  );
}
