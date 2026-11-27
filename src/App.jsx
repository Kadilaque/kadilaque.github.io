import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Abertura, Cisne, Landing, AteAqui, Contato } from './secoes/Secoes.jsx'
import { iniciarRolagem } from './rolagem.js'

const Fundo = lazy(() => import('./particulas/Fundo.jsx'))
const Reserva2D = lazy(() => import('./particulas/Reserva2D.jsx'))

function temWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch { return false }
}

const LINKS = [
  ['#cisne', 'Cisne Branco'],
  ['#primeiro-cliente', 'Primeiro cliente'],
  ['#ate-aqui', 'Até aqui'],
  ['#contato', 'Contato'],
]

export default function App() {
  const [modo] = useState(() => {
    const semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    return { semMovimento, webgl: !semMovimento && temWebGL() }
  })
  const rolagem = useRef({ irPara: (a) => document.querySelector(a)?.scrollIntoView() })

  useEffect(() => {
    rolagem.current = iniciarRolagem({ semMovimento: modo.semMovimento })
    document.documentElement.classList.add('pronto')
  }, [modo])

  const irPara = (alvo) => rolagem.current.irPara(alvo)

  return (
    <>
      <Suspense fallback={null}>{modo.webgl ? <Fundo /> : <Reserva2D />}</Suspense>
      <div className="grao" aria-hidden="true" />
      <nav className="menu" aria-label="Seções">
        <a href="#topo" className="menu-marca" onClick={(e) => { e.preventDefault(); irPara('#topo') }}>MV</a>
        <ul>
          {LINKS.map(([href, nome]) => (
            <li key={href}><a href={href} onClick={(e) => { e.preventDefault(); irPara(href) }}>{nome}</a></li>
          ))}
        </ul>
      </nav>
      <main>
        <Abertura irPara={irPara} />
        <Cisne />
        <Landing />
        <AteAqui />
        <Contato />
      </main>
    </>
  )
}
