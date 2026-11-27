import { useEffect, useRef } from 'react'
import { decodificar } from './formas.js'
import { posicaoDaEtapa } from './sequencia.js'
import rostoJson from './formas/rosto.json'

// Sem WebGL ou com "reduzir movimento": o rosto em pontos, parado, desenhado num canvas comum.
export default function Reserva2D() {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const desenhar = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = canvas.clientWidth || window.innerWidth, h = canvas.clientHeight || window.innerHeight
      canvas.width = w * dpr; canvas.height = h * dpr
      const ctx = canvas.getContext('2d')
      ctx.scale(dpr, dpr)
      const n = w < 768 ? 6000 : 12000
      const { pos, luz } = decodificar(rostoJson, n)
      const c = posicaoDaEtapa(0, w, h)
      const cx = w / 2 + (c.x * w) / 2, cy = h / 2 - (c.y * h) / 2, esc = (c.escala * ((w < 768 || h > w) ? Math.min(h, w * 1.25) : h)) / 2
      for (let i = 0; i < n; i++) {
        const x = cx + pos[i * 3] * esc, y = cy - pos[i * 3 + 1] * esc
        const t = Math.min(1, Math.max(0, pos[i * 3] * 0.35 + 0.5))
        const a = 0.25 + 0.6 * luz[i]
        ctx.fillStyle = `rgba(${139 + (96 - 139) * t | 0},${92 + (165 - 92) * t | 0},${246 + (250 - 246) * t | 0},${a})`
        ctx.fillRect(x, y, 1.4, 1.4)
      }
    }
    desenhar()
    window.addEventListener('resize', desenhar)
    return () => window.removeEventListener('resize', desenhar)
  }, [])

  return <div className="fundo" aria-hidden="true"><canvas ref={ref} style={{ width: '100%', height: '100%' }} /></div>
}
