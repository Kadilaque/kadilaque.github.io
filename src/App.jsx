import { useEffect, useRef, useState } from 'react'
import { Topo, Projetos, AteAqui, Contato } from './secoes/Secoes.jsx'
import { iniciarRolagem } from './rolagem.js'

const LINKS = [
  ['#cisne', 'Cisne Branco'],
  ['#primeiro-cliente', 'Primeiro cliente'],
  ['#ate-aqui', 'Até aqui'],
  ['#contato', 'Contato'],
]

export default function App() {
  const [semMovimento] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const rolagem = useRef({ irPara: (a) => document.querySelector(a)?.scrollIntoView() })

  useEffect(() => {
    const r = iniciarRolagem({ semMovimento })
    rolagem.current = r
    return () => r.destruir()
  }, [semMovimento])

  const irPara = (alvo) => rolagem.current.irPara(alvo)
  const clique = (href) => (e) => { e.preventDefault(); irPara(href) }

  return (
    <>
      <a className="pular" href="#projetos">Pular para os projetos</a>
      <nav className="menu" aria-label="Seções">
        <a href="#topo" className="menu-marca" onClick={clique('#topo')}>
          <span className="menu-logo" aria-hidden="true" />Márcio Gabriel
        </a>
        <ul>
          {LINKS.map(([href, nome]) => <li key={href}><a href={href} onClick={clique(href)}>{nome}</a></li>)}
        </ul>
      </nav>
      <main>
        <Topo irPara={irPara} animar={!semMovimento} />
        <Projetos />
        <AteAqui />
        <Contato />
      </main>
    </>
  )
}
