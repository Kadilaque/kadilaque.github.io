// Rolagem suave (Lenis), cards que entortam com a velocidade, linha do tempo que se desenha
// e entrada do texto ao aparecer na tela.
// Marcadores no HTML: data-desenho="N" (quando chega a 55% da tela, a linha do tempo vale N, 0..1).
import Lenis from 'lenis'
import { interpolar, fatorSuave, curvaDaRolagem } from './rolagem-calculo.js'

const LINHA_DA_TELA = 0.55

function medir(atributo) {
  const topo = window.scrollY
  const linha = window.innerHeight * LINHA_DA_TELA
  return [...document.querySelectorAll(`[${atributo}]`)].map((el) => [
    el.getBoundingClientRect().top + topo - linha,
    parseFloat(el.getAttribute(atributo)),
  ])
}

// Entrada do texto: só opacidade e posição (continua acessível pra leitor de tela e Tab).
function iniciarEntradas() {
  const mostrar = (el) => el.classList.add('visivel')
  const obs = new IntersectionObserver((es) => {
    for (const e of es) if (e.isIntersecting) { mostrar(e.target); obs.unobserve(e.target) }
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.01 })
  document.querySelectorAll('[data-revelar]').forEach((el) => obs.observe(el))
  const foco = (e) => { const el = e.target.closest?.('[data-revelar]'); if (el) mostrar(el) }
  document.addEventListener('focusin', foco)
  return () => { obs.disconnect(); document.removeEventListener('focusin', foco) }
}

export function iniciarRolagem({ semMovimento }) {
  const limpar = []
  const raiz = document.documentElement
  let pontosD = medir('data-desenho')
  let espera
  const remedir = () => { pontosD = medir('data-desenho') }
  const remedirDepois = () => { clearTimeout(espera); espera = setTimeout(remedir, 150) }
  const ro = new ResizeObserver(remedirDepois)
  ro.observe(document.querySelector('main'))
  limpar.push(() => ro.disconnect())
  document.fonts?.ready.then(remedir)

  const pularProEndereco = (rolar) => {
    const alvo = location.hash && document.querySelector(location.hash)
    if (alvo) document.fonts?.ready.then(() => rolar(alvo))
  }

  if (semMovimento) {
    raiz.classList.add('sem-movimento')
    raiz.style.setProperty('--desenho', '1')
    pularProEndereco((el) => el.scrollIntoView())
    return { irPara: (a) => document.querySelector(a)?.scrollIntoView(), destruir: () => limpar.forEach((f) => f()) }
  }

  limpar.push(iniciarEntradas())

  const lenis = new Lenis({ duration: 1.15, smoothWheel: true })
  let curva = 0, desenho = 0, ultimo = performance.now(), raf
  const quadro = (agora) => {
    raf = requestAnimationFrame(quadro)
    const dt = Math.min(0.1, (agora - ultimo) / 1000); ultimo = agora
    lenis.raf(agora)
    curva += (curvaDaRolagem(lenis.velocity) - curva) * fatorSuave(0.12, dt)
    desenho += (interpolar(window.scrollY, pontosD) - desenho) * fatorSuave(0.12, dt)
    raiz.style.setProperty('--curva', `${curva.toFixed(2)}deg`)
    raiz.style.setProperty('--desenho', desenho.toFixed(3))
  }
  raf = requestAnimationFrame(quadro)
  limpar.push(() => { cancelAnimationFrame(raf); lenis.destroy() })

  pularProEndereco((el) => { lenis.scrollTo(el, { immediate: true }); desenho = interpolar(window.scrollY, pontosD) })

  return { irPara: (a) => lenis.scrollTo(a, { offset: -20 }), destruir: () => limpar.forEach((f) => f()) }
}
