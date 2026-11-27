// Rolagem suave (Lenis), o topo que desfoca ao descer e a entrada do texto ao aparecer na tela.
import Lenis from 'lenis'
import { interpolar, fatorSuave } from './rolagem-calculo.js'

// Entrada do texto: só opacidade e posição (continua acessível pra leitor de tela e Tab).
function iniciarEntradas() {
  const mostrar = (el) => el.classList.add('visivel')
  const obs = new IntersectionObserver((es) => {
    for (const e of es) if (e.isIntersecting) { mostrar(e.target); obs.unobserve(e.target) }
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.01 })
  document.querySelectorAll('[data-revelar]').forEach((el) => obs.observe(el))
  const foco = (e) => { const el = e.target.closest?.('[data-revelar]'); if (el) mostrar(el) }
  document.addEventListener('focusin', foco)
  return () => { obs.disconnect(); document.removeEventListener('focusin', foco) }
}

export function iniciarRolagem({ semMovimento }) {
  const limpar = []
  const raiz = document.documentElement

  const pularProEndereco = (rolar) => {
    const alvo = location.hash && document.querySelector(location.hash)
    if (alvo) document.fonts?.ready.then(() => rolar(alvo))
  }

  if (semMovimento) {
    raiz.classList.add('sem-movimento')
    pularProEndereco((el) => el.scrollIntoView())
    return {
      irPara: (a) => document.querySelector(a)?.scrollIntoView(),
      pausar() {}, voltar() {},
      destruir: () => limpar.forEach((f) => f()),
    }
  }

  limpar.push(iniciarEntradas())

  const lenis = new Lenis({ duration: 1.1, smoothWheel: true })
  let sumir = 0, ultimo = performance.now(), raf
  const quadro = (agora) => {
    raf = requestAnimationFrame(quadro)
    const dt = Math.min(0.1, (agora - ultimo) / 1000); ultimo = agora
    lenis.raf(agora)
    const alvo = interpolar(window.scrollY, [[0, 0], [window.innerHeight * 0.75, 1]])
    const novo = sumir + (alvo - sumir) * fatorSuave(0.2, dt)
    if (Math.abs(novo - sumir) > 0.0005) { sumir = novo; raiz.style.setProperty('--sumir', sumir.toFixed(3)) }
  }
  raf = requestAnimationFrame(quadro)
  limpar.push(() => { cancelAnimationFrame(raf); lenis.destroy() })

  pularProEndereco((el) => lenis.scrollTo(el, { immediate: true }))

  return {
    irPara: (a) => lenis.scrollTo(a, { offset: -30 }),
    pausar: () => lenis.stop(),
    voltar: () => lenis.start(),
    destruir: () => limpar.forEach((f) => f()),
  }
}
