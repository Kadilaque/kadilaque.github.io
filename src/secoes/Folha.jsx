import { useEffect, useRef } from 'react'
import JanelaDemo from './JanelaDemo.jsx'

// "Folha" que sobe de baixo com a história completa do projeto e a demo.
export default function Folha({ aberta, fechar }) {
  const ref = useRef(null)
  const demoRef = useRef(null)
  const voltar = useRef(null)
  const projeto = aberta?.projeto
  const h = projeto?.historia

  useEffect(() => {
    if (!aberta) return
    voltar.current = document.activeElement
    document.documentElement.classList.add('folha-aberta')
    const t = setTimeout(() => {
      ref.current?.querySelector('.folha-fechar')?.focus()
      if (aberta.demo) demoRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 60)
    const tecla = (e) => {
      if (e.key === 'Escape') fechar()
      if (e.key === 'Tab') {
        // mantém o Tab dentro da folha
        const f = [...ref.current.querySelectorAll('button, a, iframe, [tabindex]:not([tabindex="-1"])')]
        if (!f.length) return
        const [p, u] = [f[0], f[f.length - 1]]
        if (e.shiftKey && document.activeElement === p) { e.preventDefault(); u.focus() }
        else if (!e.shiftKey && document.activeElement === u) { e.preventDefault(); p.focus() }
      }
    }
    document.addEventListener('keydown', tecla)
    return () => {
      clearTimeout(t)
      document.removeEventListener('keydown', tecla)
      document.documentElement.classList.remove('folha-aberta')
      voltar.current?.focus?.()
    }
  }, [aberta, fechar])

  if (!aberta) return null

  return (
    <div className="folha-fundo" onClick={fechar}>
      <div
        className="folha" ref={ref} role="dialog" aria-modal="true" aria-labelledby="folha-titulo"
        onClick={(e) => e.stopPropagation()} data-lenis-prevent
      >
        <button type="button" className="folha-fechar" onClick={fechar} aria-label="Fechar">✕</button>
        <p className="folha-rotulo">{h.rotulo}</p>
        <h2 id="folha-titulo">{h.chamada}</h2>
        <div className="folha-texto">
          {h.paragrafos.map((t) => <p key={t}>{t}</p>)}
          {h.desfechoForte && <p className="desfecho"><strong>{h.desfechoForte}</strong> {h.desfecho}</p>}
          {h.aprendi && <p className="aprendi">{h.aprendi}</p>}
        </div>
        {h.numeros && (
          <ul className="folha-numeros">
            {h.numeros.map((n) => <li key={n.texto}><strong>{n.valor}</strong><span>{n.texto}</span></li>)}
          </ul>
        )}
        <p className="folha-sub">Feito com</p>
        <ul className="etiquetas">{h.tecnologias.map((t) => <li key={t}>{t}</li>)}</ul>
        <div ref={demoRef} className="folha-demo">
          <JanelaDemo {...h.demo} ligadaDeInicio={aberta.demo} />
        </div>
      </div>
    </div>
  )
}
