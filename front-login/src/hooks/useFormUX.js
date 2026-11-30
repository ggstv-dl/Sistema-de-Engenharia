import { useEffect, useRef } from "react";

// A confirmação só aparece quando há alterações ainda não salvas.
export function useFormUX(ref, values, busy = false) {
  const saved = useRef(JSON.stringify(values));
  const dirty = JSON.stringify(values) !== saved.current;
  useEffect(() => {
    if (!dirty && !busy) return;
    const protect = (event) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", protect);
    return () => window.removeEventListener("beforeunload", protect);
  }, [dirty, busy]);
  const close = () => {
    if (busy) return;
    if (!dirty || window.confirm("Descartar as alterações não salvas?")) ref.current?.close();
  };
  return { close, cancel: (event) => { event.preventDefault(); close(); },
    markSaved: (next = values) => { saved.current = JSON.stringify(next); } };
}

export function focusInvalid(root = document) {
  requestAnimationFrame(() => root?.querySelector('[aria-invalid="true"]:not(:disabled)')?.focus());
}

export function normalizeSearch(value) {
  return String(value ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}
export function matchesSearch(query, ...values) {
  const haystack = normalizeSearch(values.join(" "));
  return normalizeSearch(query).split(/\s+/).every((term) => haystack.includes(term));
}
