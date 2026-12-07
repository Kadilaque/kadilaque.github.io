import { useEffect, useRef, useState } from 'react'
import { cena } from '../cena.js'
import { pessoa } from '../conteudo.js'

// A entrada: tela preta, triângulos voando de todos os lados e se juntando, contador 000 → 100.
// Some sozinha no fim; um clique, tecla ou rodinha do mouse acelera.
const DURACAO = 2900

export default function Entrada({ aoTerminar }) {
  const [fase, setFase] = useState('montando') // montando → saindo → fim
  const numero = useRef(null)
  const barra = useRef(null)

  useEffect(() => {
    let raf, inicio = performance.now(), duracao = DURACAO, pressa = false, fim = false
    const acelerar = () => {
      if (pressa || fim) return
      pressa = true
      const agora = performance.now(), feito = Math.min(1, (agora - inicio) / DURACAO)
      inicio = agora - feito * 420; duracao = 420 // termina em menos de meio segundo
    }
    const quadro = (agora) => {
      const k = Math.min(1, (agora - inicio) / duracao)
      const suave = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2
      cena.montar = suave
      if (numero.current) numero.current.textContent = String(Math.round(suave * 100)).padStart(3, '0')
      if (barra.current) barra.current.style.transform = `scaleX(${suave})`
      if (k < 1) raf = requestAnimationFrame(quadro)
      else { fim = true; setFase('saindo'); aoTerminar(); setTimeout(() => setFase('fim'), 1100) }
    }
    raf = requestAnimationFrame(quadro)
    const tecla = (e) => { if (!e.metaKey && !e.ctrlKey && !e.altKey) acelerar() }
    window.addEventListener('pointerdown', acelerar)
    window.addEventListener('keydown', tecla)
    window.addEventListener('wheel', acelerar, { passive: true })
    window.addEventListener('touchmove', acelerar, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointerdown', acelerar)
      window.removeEventListener('keydown', tecla)
      window.removeEventListener('wheel', acelerar)
      window.removeEventListener('touchmove', acelerar)
    }
  }, [aoTerminar])

  if (fase === 'fim') return null
  return (
    <div className={`entrada entrada-${fase}`} aria-hidden="true">
      <p className="entrada-topo"><span>{pessoa.curto}</span><span>Portfólio · 2026</span></p>
      <div className="entrada-base">
        <p className="entrada-numero"><span ref={numero}>000</span></p>
        <p className="entrada-dica">clique pra pular</p>
      </div>
      <span className="entrada-linha"><i ref={barra} /></span>
    </div>
  )
}
