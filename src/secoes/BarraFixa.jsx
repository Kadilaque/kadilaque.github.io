import { useEffect, useRef, useState } from 'react'

// Pílula fixa embaixo: mostra em qual parte você está e leva até as outras.
export default function BarraFixa({ itens, irPara }) {
  const [ativo, setAtivo] = useState(null)
  const [visivel, setVisivel] = useState(false)
  const lista = useRef(null)
  const [marca, setMarca] = useState({ x: 0, w: 0 })

  useEffect(() => {
    const secoes = itens.map(([id]) => document.getElementById(id)).filter(Boolean)
    const obs = new IntersectionObserver((es) => {
      for (const e of es) if (e.isIntersecting) setAtivo(e.target.id)
    }, { rootMargin: '-45% 0px -50% 0px' })
    secoes.forEach((s) => obs.observe(s))
    const topo = document.getElementById('topo')
    const obsTopo = new IntersectionObserver(([e]) => setVisivel(!e.isIntersecting), { threshold: 0.35 })
    if (topo) obsTopo.observe(topo)
    return () => { obs.disconnect(); obsTopo.disconnect() }
  }, [itens])

  useEffect(() => {
    const el = lista.current?.querySelector(`[data-id="${ativo}"]`)
    if (el) setMarca({ x: el.offsetLeft, w: el.offsetWidth })
  }, [ativo])

  return (
    <nav className={`barra${visivel ? ' visivel' : ''}`} aria-label="Seções">
      <ul ref={lista}>
        <span className="barra-marca" style={{ transform: `translateX(${marca.x}px)`, width: marca.w, opacity: ativo ? 1 : 0 }} aria-hidden="true" />
        {itens.map(([id, nome]) => (
          <li key={id}>
            <a
              href={`#${id}`} data-id={id} className={ativo === id ? 'ativo' : ''} aria-current={ativo === id ? 'true' : undefined}
              onClick={(e) => { e.preventDefault(); irPara(`#${id}`) }}
            >{nome}</a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
