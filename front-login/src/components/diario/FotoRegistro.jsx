import { useEffect, useRef, useState } from 'react';
import { requestBlob, caminhoProtegido } from '../../services/api';
import { getToken } from '../../services/authService';
export default function FotoRegistro({ src, alt, className = "" }) {
  const elemento = useRef(null);
  const [sessao, setSessao] = useState(0);
  useEffect(() => { const atualizar = () => setSessao(s => s + 1); window.addEventListener("se-session", atualizar); return () => window.removeEventListener("se-session", atualizar); }, []);
  const [estado, setEstado] = useState({ src: null, indisponivel: false });
  useEffect(() => {
    let ativo = true;
    let objectUrl;
    const controller = new AbortController();
    const caminho = caminhoProtegido(src);
    setEstado({ src: caminho ? null : src, indisponivel: false });
    let observer;
    const carregar = () => requestBlob(caminho, { token: getToken(), signal: controller.signal }).then(blob => {
      if (!ativo) return;
      objectUrl = URL.createObjectURL(blob);
      setEstado({ src: objectUrl, indisponivel: false });
    }).catch(() => { if (ativo) setEstado({ src: null, indisponivel: true }); });
    if (caminho) {
      if ('IntersectionObserver' in window && elemento.current) {
        observer = new IntersectionObserver(entries => { if (entries.some(e => e.isIntersecting)) { observer.disconnect(); carregar(); } }, { rootMargin: '200px' });
        observer.observe(elemento.current);
      } else carregar();
    }
    return () => { ativo = false; observer?.disconnect(); controller.abort(); if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [src, sessao]);
  if (estado.indisponivel) return <span ref={elemento} className={`${className} foto-indisponivel`} role="img" aria-label={alt}>Imagem indisponível</span>;
  if (!estado.src) return <span ref={elemento} className={`${className} skeleton`} role="status" aria-label="Carregando foto" />;
  return <img ref={elemento} src={estado.src} alt={alt} className={className} loading="lazy" decoding="async" onError={() => setEstado({ src: null, indisponivel: true })} />;
}
