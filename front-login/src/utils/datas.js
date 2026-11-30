export function hojeLocal() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; }
export function formatarData(iso) { if (!iso) return 'Não informado'; const [ano, mes, dia] = iso.split('-'); return ano && mes && dia ? `${dia}/${mes}/${ano}` : iso; }
