import Lenis from 'lenis'
import { cena } from './cena.js'

// Cuida da rolagem suave, do mouse (pra constelação) e das coisas surgindo na tela.
export function iniciarPalco({ semMovimento }) {
  let lenis = null, raf = 0
  if (!semMovimento) {
    lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.9 })
    const quadro = (t) => { lenis.raf(t); raf = requestAnimationFrame(quadro) }
    raf = requestAnimationFrame(quadro)
  }

  const raiz = document.documentElement
  const rolou = () => {
    const y = window.scrollY, h = window.innerHeight
    cena.rolagem = Math.min(1, Math.max(0, y / h))
    raiz.classList.toggle('passou-banner', y > h * 0.6)
  }
  window.addEventListener('scroll', rolou, { passive: true })
  rolou()

  const mover = (e) => {
    if (e.pointerType === 'touch') return
    cena.mouse.x = (e.clientX / window.innerWidth) * 2 - 1
    cena.mouse.y = -((e.clientY / window.innerHeight) * 2 - 1)
    cena.mouse.ativo = true
  }
  const sair = () => { cena.mouse.ativo = false }
  window.addEventListener('pointermove', mover, { passive: true })
  raiz.addEventListener('pointerleave', sair)

  // [data-surgir] ganha .visivel quando entra na tela (uma vez só)
  const io = new IntersectionObserver((itens) => {
    for (const it of itens) if (it.isIntersecting) { it.target.classList.add('visivel'); io.unobserve(it.target) }
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.08 })
  const observar = () => document.querySelectorAll('[data-surgir]:not(.visivel)').forEach((el) => io.observe(el))
  observar()

  return {
    observar,
    irPara(alvo) {
      if (lenis) lenis.scrollTo(alvo, { duration: 1.6 })
      else document.querySelector(alvo)?.scrollIntoView()
    },
    travar() { lenis?.stop(); raiz.classList.add('travado') },
    soltar() { lenis?.start(); raiz.classList.remove('travado') },
    destruir() {
      cancelAnimationFrame(raf); lenis?.destroy(); io.disconnect()
      window.removeEventListener('scroll', rolou); window.removeEventListener('pointermove', mover)
      raiz.removeEventListener('pointerleave', sair)
    },
  }
}
