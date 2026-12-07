import { useEffect, useRef } from 'react'
import { contar } from '../util.js'

// Peças pequenas reaproveitadas nas seções.

/** Frase que surge palavra por palavra quando entra na tela. */
export function Palavras({ texto, como: Tag = 'h2', className = '', id, atraso = 0 }) {
  const palavras = texto.split(' ')
  return (
    <Tag className={`palavras ${className}`} id={id} data-surgir aria-label={texto}>
      {palavras.map((p, i) => (
        <span className="palavra" key={i} aria-hidden="true">
          <span style={{ '--i': i + atraso }}>{p}</span>
        </span>
      ))}
    </Tag>
  )
}

/** Número que sobe (ou desce) quando aparece. desce: [de, texto final]. */
export function Numero({ alvo, desce, texto, duracao = 1900 }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let raf
    const rodar = () => {
      const t0 = performance.now()
      const quadro = (agora) => {
        const k = Math.min(1, (agora - t0) / duracao)
        if (desce) {
          const v = Math.max(1, Math.round(desce[0] - (desce[0] - 1) * (1 - Math.pow(1 - k, 3))))
          el.textContent = k < 1 ? `${v} s` : desce[1]
        } else el.textContent = contar(alvo, k)
        if (k < 1) raf = requestAnimationFrame(quadro)
      }
      raf = requestAnimationFrame(quadro)
    }
    const io = new IntersectionObserver(([it]) => { if (it.isIntersecting) { io.disconnect(); rodar() } }, { threshold: 0.6 })
    io.observe(el)
    return () => { io.disconnect(); cancelAnimationFrame(raf) }
  }, [alvo, desce, duracao])
  return <strong ref={ref} className="numero" aria-label={texto}>{desce ? `${desce[0]} s` : '0'}</strong>
}

/** Imagem que inclina seguindo o mouse (efeito 3D). */
export function Inclinar({ children, className = '', forca = 8 }) {
  const ref = useRef(null)
  const mover = (e) => {
    if (e.pointerType === 'touch') return
    const r = ref.current.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5
    ref.current.style.setProperty('--rx', `${-y * forca}deg`)
    ref.current.style.setProperty('--ry', `${x * forca}deg`)
    ref.current.style.setProperty('--brilho-x', `${(x + 0.5) * 100}%`)
    ref.current.style.setProperty('--brilho-y', `${(y + 0.5) * 100}%`)
  }
  const sair = () => { ref.current.style.setProperty('--rx', '0deg'); ref.current.style.setProperty('--ry', '0deg') }
  return <div ref={ref} className={`inclinar ${className}`} onPointerMove={mover} onPointerLeave={sair}>{children}</div>
}

/** Botão-pílula que é puxado pelo mouse (efeito ímã). */
export function Ima({ href, children, className = '', ...resto }) {
  const ref = useRef(null)
  const mover = (e) => {
    if (e.pointerType === 'touch') return
    const r = ref.current.getBoundingClientRect()
    const x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2)
    ref.current.style.transform = `translate(${x * 0.35}px, ${y * 0.45}px)`
  }
  const sair = () => { ref.current.style.transform = '' }
  return (
    <span className="ima-area" onPointerMove={mover} onPointerLeave={sair}>
      <a ref={ref} href={href} className={`pilula ${className}`} {...resto}>{children}</a>
    </span>
  )
}

/** Rótulo âmbar das seções: "01 · projeto em uso". */
export function Rotulo({ n, children }) {
  return <p className="rotulo" data-surgir><span className="rotulo-n">{n}</span>{children}</p>
}
