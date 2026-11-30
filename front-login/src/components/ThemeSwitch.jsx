import { useEffect, useState } from "react";
export default function ThemeSwitch() {
  const [escuro, setEscuro] = useState(
    () => localStorage.getItem("se_theme") === "dark",
  );
  useEffect(() => {
    document.documentElement.dataset.theme = escuro ? "dark" : "light";
    localStorage.setItem("se_theme", escuro ? "dark" : "light");
  }, [escuro]);
  return (
    <button
      type="button"
      role="switch"
      className="contrast-switch"
      aria-checked={escuro}
      onClick={() => setEscuro((v) => !v)}
    >
      Modo escuro{" "}
      <span aria-hidden="true">{escuro ? "Ligado" : "Desligado"}</span>
    </button>
  );
}
