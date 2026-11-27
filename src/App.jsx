import { Component, lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Abertura, Cisne, Landing, AteAqui, Contato } from './secoes/Secoes.jsx'
import { iniciarRolagem } from './rolagem.js'

const Fundo = lazy(() => import('./particulas/Fundo.jsx'))
const Reserva2D = lazy(() => import('./particulas/Reserva2D.jsx'))

// Se o 3D falhar por qualquer motivo, o texto continua na tela e o fundo vira a versão parada.
// Se até a versão parada falhar (ex.: arquivo não carregou), fica só o texto.
class RedeDeSeguranca extends Component {
  state = { falhou: false }
  static getDerivedStateFromError() { return { falhou: true } }
  componentDidCatch(erro) { console.warn('Fundo animado desligado:', erro?.message) }
  render() { return this.state.falhou ? this.props.reserva : this.props.children }
}

function temWebGL() {
  try {
    const c = document.createElement('canvas')
    // ?forcar3d (só pra testes) aceita placa de vídeo por software
    const op = { failIfMajorPerformanceCaveat: !location.search.includes('forcar3d') }
    const gl = c.getContext('webgl2', op) || c.getContext('webgl', op)
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
    return !!gl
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
    const r = iniciarRolagem({ semMovimento: modo.semMovimento })
    rolagem.current = r
    return () => r.destruir()
  }, [modo])

  const irPara = (alvo) => rolagem.current.irPara(alvo)
  const parado = <RedeDeSeguranca reserva={null}><Suspense fallback={null}><Reserva2D /></Suspense></RedeDeSeguranca>

  return (
    <>
      {modo.webgl
        ? <RedeDeSeguranca reserva={parado}><Suspense fallback={null}><Fundo /></Suspense></RedeDeSeguranca>
        : parado}
      <div className="grao" aria-hidden="true" />
      <a className="pular" href="#cisne">Pular para o conteúdo</a>
      <nav className="menu" aria-label="Seções">
        <a href="#topo" className="menu-marca" onClick={(e) => { e.preventDefault(); irPara('#topo') }}>MV</a>
        <ul>
          {LINKS.map(([href, nome]) => (
            <li key={href}><a href={href} onClick={(e) => { e.preventDefault(); irPara(href) }}>{nome}</a></li>
          ))}
        </ul>
      </nav>
      <main>
        <Abertura irPara={irPara} interativo={modo.webgl} />
        <Cisne />
        <Landing />
        <AteAqui />
        <Contato />
      </main>
    </>
  )
}
