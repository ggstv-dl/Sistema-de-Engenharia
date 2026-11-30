import { useEffect, useRef, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import OfflineManager from "./OfflineManager";
import ThemeSwitch from "./ThemeSwitch";
import ContrastSwitch from "./ContrastSwitch";
import { SuccessNotice } from "./UX";
import {
  IconDashboard,
  IconFolder,
  IconUsers,
  IconBook,
  IconReceipt,
  IconLogout,
  IconMenu,
  IconClose,
} from "./icons";
import { getUser } from "../services/authService";
import logoBranca from "../assets/logo-horizontal-branca.png";

const ITEMS = [
  { to: "/", label: "Dashboard", icon: IconDashboard, end: true },
  { to: "/projetos", label: "Projetos", icon: IconFolder },
  { to: "/clientes", label: "Clientes", icon: IconUsers },
  { to: "/diario", label: "Diário de Obra", icon: IconBook },
  { to: "/orcamentos", label: "Orçamentos", icon: IconReceipt },
  { to: "/documentos", label: "Documentos", icon: IconFolder, realOnly: true },
  { to: "/relatorios", label: "Relatórios", icon: IconReceipt },
  { to: "/arts", label: "ART", icon: IconReceipt, realOnly: true },
  { to: "/sinapi", label: "SINAPI", icon: IconReceipt, realOnly: true },
  { to: "/sincronizacao", label: "Sincronização", icon: IconBook, realOnly: true },
];

function initials(nome) {
  const parts = nome.replace(/^Eng\.\s*/i, "").trim().split(/\s+/);
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export default function Layout({ onLogout, sessionMessage, onDismissSession }) {
  const { pathname } = useLocation();
  const [menuAberto, setMenuAberto] = useState(false);
  const menuButton = useRef(null);
  const [cacheUsado, setCacheUsado] = useState([]);
  useEffect(() => { const atualizar = event => setCacheUsado(atual => event.detail.cache ? [...new Set([...atual, event.detail.path])] : atual.filter(path => path !== event.detail.path)); window.addEventListener('se-cache', atualizar); return () => window.removeEventListener('se-cache', atualizar); }, []);
  const [online, setOnline] = useState(navigator.onLine);
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => { window.removeEventListener("online", update); window.removeEventListener("offline", update); };
  }, []);
  useEffect(() => {
    setMenuAberto(false);
    const title = ITEMS.find((item) => item.to === pathname)?.label || "Relatórios";
    document.title = `${title} | Sistema de Engenharia`;
    window.scrollTo(0, 0);
  }, [pathname]);
  useEffect(() => {
    if (!menuAberto) return;
    const fecharComEscape = (event) => {
      if (event.key === "Escape") {
        setMenuAberto(false);
        menuButton.current?.focus();
      }
    };
    const media = window.matchMedia("(min-width: 801px)");
    const fecharNoDesktop = (event) => { if (event.matches) setMenuAberto(false); };
    document.addEventListener("keydown", fecharComEscape);
    media.addEventListener("change", fecharNoDesktop);
    return () => {
      document.removeEventListener("keydown", fecharComEscape);
      media.removeEventListener("change", fecharNoDesktop);
    };
  }, [menuAberto]);
  const user = getUser();
  const nome = user?.nome || "Usuário";
  const perfil = user?.perfil || "";

  function navegar() {
    if (!menuAberto) return;
    setMenuAberto(false);
    requestAnimationFrame(() => {
      document.getElementById("conteudo-principal")?.focus({ preventScroll: true });
    });
  }

  return (
    <div className="app">
      <a className="ux-skip" href="#conteudo-principal">Ir para o conteúdo principal</a>
      <aside className="sidebar">
        <div className="sidebar-top">
          <div className="brand">
            <img className="brand-img" src={logoBranca} alt="Leandro Barros - Engenheiro Civil" />
          </div>
          <button ref={menuButton} type="button" className="mobile-menu-toggle" aria-expanded={menuAberto}
            aria-controls="menu-principal" aria-label={menuAberto ? "Fechar menu" : "Abrir menu"}
            onClick={() => setMenuAberto((aberto) => !aberto)}>
            {menuAberto ? <IconClose size={22} /> : <IconMenu size={22} />}
            <span>Menu</span>
          </button>
        </div>

        <div id="menu-principal" className={`sidebar-panel${menuAberto ? " is-open" : ""}`}>
          <nav aria-label="Principal">
            <ul className="nav-list">
              {ITEMS.filter(item => !item.realOnly || import.meta.env.VITE_USE_MOCK !== "true").map(({ to, label, icon: Icon, end }) => (
                <li key={to}>
                  <NavLink to={to} end={end} className="nav-link" onClick={navegar}>
                    <Icon size={20} />
                    <span>{label}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="sidebar-footer">
            <ContrastSwitch />
            <ThemeSwitch />

            <div className="user">
              <span className="avatar" aria-hidden="true">
                {initials(nome)}
              </span>
              <div>
                <span className="user-name">{nome}</span>
                {perfil && <span className="user-role">{perfil}</span>}
              </div>
            </div>

            <button type="button" className="logout" onClick={onLogout}>
              <IconLogout size={18} />
              Sair
            </button>
          </div>
        </div>
      </aside>

      <main className="main" id="conteudo-principal" tabIndex={-1}>
        <SuccessNotice message={sessionMessage} onDismiss={onDismissSession} />
        {import.meta.env.VITE_USE_MOCK === "true" && <div className="ux-offline" role="note">Modo demonstrativo — dados simulados, sem conexão com a API real.</div>}
        {!online && <div className="ux-offline" role="status">Sem conexão. Diários podem ser guardados se o uso offline estiver ativado. Os demais módulos precisam da internet.</div>}
        {cacheUsado.length > 0 && <div className="ux-offline" role="status">Exibindo dados guardados neste dispositivo. Eles podem estar desatualizados.<button className="btn" onClick={() => window.dispatchEvent(new Event('se-sincronizado'))}>Atualizar dados</button></div>}
        <OfflineManager />
        <Outlet />
      </main>
    </div>
  );
}
