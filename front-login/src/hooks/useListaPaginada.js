import { useCallback, useEffect, useRef, useState } from 'react';

export function useListaPaginada(buscar, filtros, limite = 20) {
  const [pagina, setPagina] = useState(1);
  const [versao, setVersao] = useState(0);
  const [resultado, setResultado] = useState({ itens: [], total: 0, totalGeral: 0, pagina: 1, paginas: 1, limite });
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const chave = JSON.stringify(filtros);
  const anterior = useRef(chave);
  const carregar = useCallback(() => setVersao(v => v + 1), []);
  useEffect(() => {
    window.addEventListener('se-sincronizado', carregar);
    return () => window.removeEventListener('se-sincronizado', carregar);
  }, [carregar]);
  useEffect(() => {
    if (anterior.current !== chave) { anterior.current = chave; setPagina(1); }
  }, [chave]);
  useEffect(() => {
    let ativo = true;
    const controller = new AbortController();
    setCarregando(true); setErro('');
    const timer = setTimeout(async () => {
      try {
        const resposta = await buscar({ ...JSON.parse(chave), pagina, limite }, controller.signal);
        if (ativo) setResultado(resposta);
      } catch (error) { if (ativo) setErro(error.message || 'Não foi possível carregar os registros.'); }
      finally { if (ativo) setCarregando(false); }
    }, 200);
    return () => { ativo = false; clearTimeout(timer); controller.abort(); };
  }, [buscar, chave, pagina, limite, versao]);
  return { ...resultado, carregando, erro, carregar, setPagina };
}
