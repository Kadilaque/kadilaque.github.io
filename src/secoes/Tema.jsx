import { useState } from 'react'

// Botão de tema claro/escuro. O tema inicial é aplicado no index.html, antes da página aparecer.
export default function Tema() {
  const [tema, setTema] = useState(() => document.documentElement.dataset.tema || 'escuro')
  const trocar = () => {
    const novo = tema === 'escuro' ? 'claro' : 'escuro'
    document.documentElement.dataset.tema = novo
    try { localStorage.setItem('tema', novo) } catch {}
    setTema(novo)
  }
  return (
    <button type="button" className="tema" onClick={trocar} aria-label={tema === 'escuro' ? 'Mudar para o tema claro' : 'Mudar para o tema escuro'}>
      {tema === 'escuro' ? (
        <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" /></svg>
      ) : (
        <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
      )}
    </button>
  )
}
