import { useRef, useState } from 'react'
import { eventosDoBipe, codigoDeBarras } from '../terminal.js'
import { formatarMilhar } from '../util.js'

// Janela de terminal: cada bipe mostra a vida de uma encomenda no Cisne, de mentirinha.
const espera = (ms) => new Promise((r) => setTimeout(r, ms))

export default function Terminal({ inicial }) {
  const [total, setTotal] = useState(inicial)
  const [linhas, setLinhas] = useState([])
  const [ocupado, setOcupado] = useState(false)
  const corpo = useRef(null)

  const rolarFim = () => requestAnimationFrame(() => { const el = corpo.current; if (el) el.scrollTop = el.scrollHeight })
  const add = (l) => { setLinhas((v) => [...v, l].slice(-14)); rolarFim() }

  const bipar = async () => {
    if (ocupado) return
    setOcupado(true)
    const n = total + 1
    add({ tipo: 'cmd', texto: codigoDeBarras(n) })
    await espera(380)
    for (const e of eventosDoBipe(n)) { add({ tipo: 'evento', ...e }); await espera(260) }
    setTotal(n)
    add({ tipo: 'total', texto: formatarMilhar(n) })
    setOcupado(false)
  }

  return (
    <figure className="terminal">
      <div className="terminal-barra">
        <span className="pontos" aria-hidden="true"><i /><i /><i /></span>
        <span>cisne — bash</span>
      </div>
      <div className="terminal-corpo" ref={corpo} aria-live="polite">
        <p className="t-comentario"># cada bipe é uma encomenda chegando na portaria (de mentirinha)</p>
        {linhas.map((l, i) => {
          if (l.tipo === 'cmd') return <p key={i}><span className="t-prompt">$</span> cisne bipar --codigo <span className="t-string">"{l.texto}"</span></p>
          if (l.tipo === 'total') return <p key={i} className="t-total">encomendas no sistema: <span className="t-ok">{l.texto}</span></p>
          return (
            <p key={i} className="t-evento">
              <span className={`t-ponto t-${l.cor}`} />
              <span className="t-status">{l.status}</span>
              <span className="t-hora">{l.hora}</span>
              <span className="t-detalhe">{l.detalhe}</span>
            </p>
          )
        })}
        <p><span className="t-prompt">$</span> <span className={`t-cursor${ocupado ? ' parado' : ''}`} /></p>
      </div>
      <div className="terminal-acoes">
        <button type="button" className="botao" onClick={bipar} disabled={ocupado}>
          {linhas.length ? 'Bipar outra' : 'Bipar uma encomenda'}
        </button>
        <span className="t-contador">{formatarMilhar(total)} <span>encomendas</span></span>
      </div>
    </figure>
  )
}
