import { useRef } from 'react'
import Bipar from './Bipar.jsx'

// Fileira de cards que dá pra arrastar com o mouse (no celular, com o dedo, de forma nativa).
function Fileira({ children, rotulo }) {
  const ref = useRef(null)
  const arrasto = useRef({ ativo: false, x: 0, sl: 0, moveu: false })

  const down = (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return
    if (e.target.closest('button, a, iframe')) return
    arrasto.current = { ativo: true, x: e.clientX, sl: ref.current.scrollLeft, moveu: false }
    ref.current.classList.add('arrastando')
  }
  const move = (e) => {
    const a = arrasto.current
    if (!a.ativo) return
    const dx = e.clientX - a.x
    if (Math.abs(dx) > 4) a.moveu = true
    ref.current.scrollLeft = a.sl - dx
  }
  const up = () => { arrasto.current.ativo = false; ref.current?.classList.remove('arrastando') }
  // se arrastou, o clique que vem junto não abre o card
  const clickCapture = (e) => { if (arrasto.current.moveu) { e.stopPropagation(); e.preventDefault(); arrasto.current.moveu = false } }

  const rolar = (dir) => {
    const el = ref.current
    el.scrollBy({ left: dir * Math.min(el.clientWidth * 0.8, 640), behavior: 'smooth' })
  }

  return (
    <div className="fileira-caixa">
      <div
        className="fileira" ref={ref} role="list" aria-label={rotulo} tabIndex={0}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerLeave={up} onClickCapture={clickCapture}
      >
        {children}
      </div>
      <div className="fileira-setas">
        <button type="button" onClick={() => rolar(-1)} aria-label="Voltar">‹</button>
        <button type="button" onClick={() => rolar(1)} aria-label="Avançar">›</button>
      </div>
    </div>
  )
}

function Card({ card, abrir, encomendas }) {
  const abre = card.tipo !== 'bipar'
  const conteudo = (() => {
    switch (card.tipo) {
      case 'imagem':
        return <img src={card.src} alt={card.alt} loading="lazy" decoding="async" draggable="false" />
      case 'celular':
        return <div className="card-celular"><img src={card.src} alt={card.alt} loading="lazy" draggable="false" /></div>
      case 'numero':
        return <div className="card-numero"><strong>{card.grande}</strong><span>{card.texto}</span></div>
      case 'demo':
        return <div className="card-demo"><span className="card-demo-play" aria-hidden="true">▶</span><span>{card.texto}</span></div>
      case 'bipar':
        return <Bipar inicial={encomendas} />
      default:
        return null
    }
  })()

  const corpo = (
    <>
      <span className="selo">{card.selo}</span>
      {conteudo}
      {card.legenda && <span className="card-legenda">{card.legenda} <i aria-hidden="true">›</i></span>}
    </>
  )

  return (
    <div role="listitem" className={`card card--${card.tipo}`}>
      {abre
        ? <button type="button" className="card-botao" onClick={() => abrir(card.tipo === 'demo')}>{corpo}</button>
        : corpo}
    </div>
  )
}

export default function Projeto({ dados, abrir }) {
  const abrirEste = (demo) => abrir(dados, demo)
  return (
    <section className="projeto" id={dados.id} aria-labelledby={`${dados.id}-titulo`}>
      <div className="projeto-cab" data-revelar>
        {dados.icone
          ? <img className="projeto-icone" src={dados.icone} alt="" />
          : <span className="projeto-icone projeto-letra" aria-hidden="true">{dados.letra}</span>}
        <h2 id={`${dados.id}-titulo`}>{dados.titulo}</h2>
        <p className="projeto-linha">{dados.linha}</p>
        <p className="projeto-meta">
          {dados.meta.map((m) => <span key={m}>{m}</span>)}
          {dados.link && <a href={dados.link.href} target="_blank" rel="noopener">{dados.link.texto} ↗</a>}
        </p>
        <button type="button" className="projeto-ler" onClick={() => abrirEste(false)}>Ler a história</button>
      </div>
      <div data-revelar>
        <Fileira rotulo={`Imagens do projeto ${dados.titulo}`}>
          {dados.cards.map((c, i) => <Card key={i} card={c} abrir={abrirEste} encomendas={dados.encomendas} />)}
        </Fileira>
      </div>
    </section>
  )
}
