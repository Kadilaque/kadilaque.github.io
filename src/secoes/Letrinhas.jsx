import { useEffect, useRef } from 'react'

// "Aquelas famosas letrinhas coloridas na tela": pedaços de código caindo, que fogem do mouse.
const PEDACOS = ['{', '}', '( )', ';', '=>', 'const', 'if', '<div>', 'return', 'let', '[ ]', '===', '&&', '//', 'for', '</>', '++', 'true', 'fn', '0', '1', 'null', 'async', '.map', '#', '*']
const CORES = ['#8052ff', '#ffb829', '#2eccaa', '#e04fd4', '#4f7dff', '#bdbdbd']

export default function Letrinhas({ animar = true }) {
  const tela = useRef(null)

  useEffect(() => {
    const cv = tela.current
    const ctx = cv.getContext('2d')
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let w = 0, h = 0, raf = 0, visivel = false, ultimo = performance.now()
    const mouse = { x: -999, y: -999 }
    const n = window.innerWidth < 760 ? 38 : 70
    const nova = (topo) => ({
      x: Math.random() * w, y: topo ? -20 - Math.random() * h * 0.6 : Math.random() * h,
      vx: 0, vy: 20 + Math.random() * 40, rot: (Math.random() - 0.5) * 0.6, vr: (Math.random() - 0.5) * 0.4,
      tam: 12 + Math.random() * 12, txt: PEDACOS[(Math.random() * PEDACOS.length) | 0], cor: CORES[(Math.random() * CORES.length) | 0],
    })
    let itens = []

    const ajustar = () => {
      const r = cv.getBoundingClientRect()
      w = r.width; h = r.height
      cv.width = w * dpr; cv.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      if (!itens.length) itens = Array.from({ length: n }, () => nova(false))
    }

    const desenhar = () => {
      ctx.clearRect(0, 0, w, h)
      for (const p of itens) {
        const alfa = Math.min(1, Math.max(0, (h - p.y) / 80)) * Math.min(1, (p.y + 20) / 60)
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot)
        ctx.globalAlpha = alfa
        ctx.font = `400 ${p.tam}px 'JetBrains Mono', monospace`
        ctx.fillStyle = p.cor
        ctx.fillText(p.txt, 0, 0)
        ctx.restore()
      }
    }

    const quadro = (agora) => {
      raf = requestAnimationFrame(quadro)
      const dt = Math.min(0.05, (agora - ultimo) / 1000); ultimo = agora
      if (!visivel) return
      for (const p of itens) {
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy)
        if (d < 110 && d > 0.1) { const f = (1 - d / 110) * 900 * dt; p.vx += (dx / d) * f; p.vy += (dy / d) * f; p.vr += (dx > 0 ? 1 : -1) * f * 0.002 }
        p.vy += (45 - p.vy) * dt * 0.8 // volta pra velocidade de queda
        p.vx *= 1 - dt * 2.2
        p.vr *= 1 - dt * 1.5
        p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt
        if (p.y > h + 30 || p.x < -80 || p.x > w + 80) Object.assign(p, nova(true))
      }
      desenhar()
    }

    const mover = (e) => { const r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top }
    const sair = () => { mouse.x = -999; mouse.y = -999 }
    const io = new IntersectionObserver(([it]) => { visivel = it.isIntersecting })
    io.observe(cv)
    window.addEventListener('resize', ajustar)
    cv.addEventListener('pointermove', mover)
    cv.addEventListener('pointerleave', sair)
    document.fonts?.ready.then(() => { ajustar(); desenhar() })
    ajustar()
    if (animar) raf = requestAnimationFrame(quadro)
    else desenhar()
    return () => {
      cancelAnimationFrame(raf); io.disconnect()
      window.removeEventListener('resize', ajustar)
      cv.removeEventListener('pointermove', mover); cv.removeEventListener('pointerleave', sair)
    }
  }, [animar])

  return <canvas className="letrinhas" ref={tela} aria-hidden="true" />
}
