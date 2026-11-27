import { useMemo, useRef, useState } from 'react'
import { formatarMilhar } from '../util.js'

// Brincadeira: bipar uma encomenda como a portaria faz no Cisne. Só de mentirinha, nada é gravado.
const FRASES = [
  'Bipou! Agora é só cadastrar.',
  'Mais uma pra portaria.',
  'Chegou mais uma da Shopee.',
  'Na portaria, isso acontece umas 400 vezes por dia.',
  'Pode parar, já entendi que você gostou.',
]

function bip() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext
    const ctx = bip.ctx || (bip.ctx = new Ctx())
    const o = ctx.createOscillator(), g = ctx.createGain()
    o.type = 'square'; o.frequency.value = 2350
    g.gain.setValueAtTime(0.0001, ctx.currentTime)
    g.gain.exponentialRampToValueAtTime(0.05, ctx.currentTime + 0.01)
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.11)
    o.connect(g).connect(ctx.destination)
    o.start(); o.stop(ctx.currentTime + 0.12)
  } catch { /* sem som, sem problema */ }
}

export default function Bipar({ inicial }) {
  const [n, setN] = useState(inicial)
  const [vezes, setVezes] = useState(0)
  const [bipando, setBipando] = useState(false)
  const trava = useRef(false)

  // código de barras sempre igual (sem sorteio a cada render)
  const barras = useMemo(() => {
    const out = []; let x = 0, s = 7
    while (x < 196) {
      s = (s * 9301 + 49297) % 233280
      const w = 1 + (s % 4)
      out.push({ x, w }); x += w + 1 + ((s >> 3) % 3)
    }
    return out
  }, [])

  const bipar = (e) => {
    e.stopPropagation()
    if (trava.current) return
    trava.current = true
    setBipando(true)
    bip()
    setTimeout(() => {
      setN((v) => v + 1)
      setVezes((v) => v + 1)
      setBipando(false)
      trava.current = false
    }, 520)
  }

  return (
    <div className={`bipar${bipando ? ' bipando' : ''}`}>
      <div className="bipar-codigo" aria-hidden="true">
        <svg viewBox="0 0 200 70" preserveAspectRatio="none">
          {barras.map((b) => <rect key={b.x} x={b.x} y="0" width={b.w} height="70" />)}
        </svg>
        <span className="bipar-laser" />
      </div>
      <p className="bipar-numero" aria-live="polite">
        <strong>{formatarMilhar(n)}</strong>
        <span>{vezes === 0 ? 'encomendas no sistema' : FRASES[(vezes - 1) % FRASES.length]}</span>
      </p>
      <button type="button" className="botao bipar-botao" onClick={bipar}>
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M7 8v8M11 8v8M15 8v8M18 8v8" /></svg>
        Bipar uma encomenda
      </button>
      <p className="bipar-nota">De mentirinha: o sistema de verdade não muda.</p>
    </div>
  )
}
