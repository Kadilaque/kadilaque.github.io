// Liga a rolagem da página às formas dos pontos e às animações de entrada do texto.
// Marcadores no HTML: data-p="N" (quando o marcador chega no meio da tela, a forma vale N)
// e data-desenho="N" (quanto da linha do tempo já apareceu, 0..1).
import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { interpolar } from './rolagem-calculo.js'
import { estado } from './estado.js'

gsap.registerPlugin(ScrollTrigger)

const LINHA_DA_TELA = 0.55 // o marcador "conta" quando chega a 55% da altura da tela

function medir(atributo) {
  const topo = window.scrollY
  const linha = window.innerHeight * LINHA_DA_TELA
  return [...document.querySelectorAll(`[${atributo}]`)].map((el) => [
    el.getBoundingClientRect().top + topo - linha,
    parseFloat(el.getAttribute(atributo)),
  ])
}

export function iniciarRolagem({ semMovimento }) {
  let pontosP = medir('data-p')
  let pontosD = medir('data-desenho')
  const remedir = () => { pontosP = medir('data-p'); pontosD = medir('data-desenho'); ScrollTrigger.refresh() }
  window.addEventListener('resize', remedir)
  window.addEventListener('load', remedir)

  // mouse / toque
  const mover = (e) => {
    estado.mouse.x = (e.clientX / window.innerWidth) * 2 - 1
    estado.mouse.y = -(e.clientY / window.innerHeight) * 2 + 1
    estado.mouse.ativo = true
  }
  const sair = () => { estado.mouse.ativo = false }
  window.addEventListener('pointermove', mover, { passive: true })
  window.addEventListener('pointerdown', mover, { passive: true })
  document.documentElement.addEventListener('pointerleave', sair)
  window.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') sair() })
  window.addEventListener('blur', sair)

  if (semMovimento) {
    estado.p = 0
    estado.desenho = 1
    document.documentElement.classList.add('sem-movimento')
    return { irPara: (alvo) => document.querySelector(alvo)?.scrollIntoView() }
  }

  const raiz = document.documentElement
  const lenis = new Lenis({ duration: 1.15, smoothWheel: true })
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((t) => {
    lenis.raf(t * 1000)
    const y = window.scrollY
    const alvoP = interpolar(y, pontosP)
    const alvoD = interpolar(y, pontosD)
    // pulo grande (link direto pra uma seção): não fica preso numa forma do meio do caminho
    const k = Math.abs(alvoP - estado.p) > 1.5 ? 0.25 : 0.09
    estado.p += (alvoP - estado.p) * k
    estado.desenho += (alvoD - estado.desenho) * 0.12
    raiz.style.setProperty('--desenho', estado.desenho.toFixed(3))
  })
  gsap.ticker.lagSmoothing(0)

  // entradas do texto
  gsap.utils.toArray('[data-revelar]').forEach((el) => {
    gsap.fromTo(el, { autoAlpha: 0, y: 28 }, {
      autoAlpha: 1, y: 0, duration: 1, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    })
  })

  return { irPara: (alvo) => lenis.scrollTo(alvo, { offset: -20 }) }
}
