// Liga a rolagem da página às formas dos pontos e às animações de entrada do texto.
// Marcadores no HTML: data-p="N" (quando o marcador chega a 55% da tela, a forma vale N)
// e data-desenho="N" (quanto da linha do tempo já apareceu, 0..1).
import Lenis from 'lenis'
import { gsap } from 'gsap'
import { interpolar, fatorSuave } from './rolagem-calculo.js'
import { estado } from './estado.js'

const LINHA_DA_TELA = 0.55

function medir(atributo) {
  const topo = window.scrollY
  const linha = window.innerHeight * LINHA_DA_TELA
  return [...document.querySelectorAll(`[${atributo}]`)].map((el) => [
    el.getBoundingClientRect().top + topo - linha,
    parseFloat(el.getAttribute(atributo)),
  ])
}

// Entrada do texto: só opacidade e posição (o texto continua acessível pra leitor de tela e Tab).
function iniciarEntradas() {
  const els = document.querySelectorAll('[data-revelar]')
  const mostrar = (el) => { el.classList.add('visivel') }
  const obs = new IntersectionObserver((entradas) => {
    for (const e of entradas) if (e.isIntersecting) { mostrar(e.target); obs.unobserve(e.target) }
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.01 })
  els.forEach((el) => obs.observe(el))
  // quem chega pelo teclado vê na hora
  const foco = (e) => { const el = e.target.closest?.('[data-revelar]'); if (el) mostrar(el) }
  document.addEventListener('focusin', foco)
  return () => { obs.disconnect(); document.removeEventListener('focusin', foco) }
}

export function iniciarRolagem({ semMovimento }) {
  const limpar = []
  const ouvir = (alvo, evento, fn, op) => { alvo.addEventListener(evento, fn, op); limpar.push(() => alvo.removeEventListener(evento, fn, op)) }

  let pontosP = medir('data-p')
  let pontosD = medir('data-desenho')
  let ultimaLargura = window.innerWidth, ultimaAltura = window.innerHeight, espera
  const remedir = () => { pontosP = medir('data-p'); pontosD = medir('data-desenho') }
  const remedirDepois = () => {
    // barra de endereço do celular aparecendo/sumindo não conta como mudança de tamanho
    const mudouLargura = window.innerWidth !== ultimaLargura
    const mudouMuito = Math.abs(window.innerHeight - ultimaAltura) > 120
    if (!mudouLargura && !mudouMuito) return
    ultimaLargura = window.innerWidth; ultimaAltura = window.innerHeight
    clearTimeout(espera); espera = setTimeout(remedir, 150)
  }
  ouvir(window, 'resize', remedirDepois)
  const ro = new ResizeObserver(() => { clearTimeout(espera); espera = setTimeout(remedir, 150) })
  ro.observe(document.querySelector('main'))
  limpar.push(() => ro.disconnect())
  document.fonts?.ready.then(remedir)

  // mouse / toque
  const mover = (e) => {
    estado.mouse.x = (e.clientX / window.innerWidth) * 2 - 1
    estado.mouse.y = -(e.clientY / window.innerHeight) * 2 + 1
    estado.mouse.ativo = true
  }
  const sair = () => { estado.mouse.ativo = false }
  ouvir(window, 'pointermove', mover, { passive: true })
  ouvir(window, 'pointerdown', mover, { passive: true })
  ouvir(document.documentElement, 'pointerleave', sair)
  ouvir(window, 'pointerup', (e) => { if (e.pointerType !== 'mouse') sair() })
  ouvir(window, 'pointercancel', sair) // toque que virou rolagem
  ouvir(window, 'blur', sair)

  const pularProEndereco = (rolar) => {
    if (!location.hash) return
    const alvo = document.querySelector(location.hash)
    if (!alvo) return
    document.fonts?.ready.then(() => {
      rolar(alvo)
      remedir()
      estado.p = interpolar(window.scrollY, pontosP)
      estado.desenho = interpolar(window.scrollY, pontosD)
    })
  }

  if (semMovimento) {
    estado.p = 0
    estado.desenho = 1
    document.documentElement.classList.add('sem-movimento')
    pularProEndereco((el) => el.scrollIntoView())
    return {
      irPara: (alvo) => document.querySelector(alvo)?.scrollIntoView(),
      destruir: () => limpar.forEach((f) => f()),
    }
  }

  limpar.push(iniciarEntradas())

  const raiz = document.documentElement
  const lenis = new Lenis({ duration: 1.15, smoothWheel: true })
  const tique = (t, dtMs) => {
    lenis.raf(t * 1000)
    const dt = Math.min(0.1, (dtMs || 16.7) / 1000)
    const y = window.scrollY
    const alvoP = interpolar(y, pontosP)
    const alvoD = interpolar(y, pontosD)
    // pulo grande (link direto pra uma seção): não fica preso numa forma do meio do caminho
    const k = Math.abs(alvoP - estado.p) > 1.5 ? 0.25 : 0.09
    estado.p += (alvoP - estado.p) * fatorSuave(k, dt)
    estado.desenho += (alvoD - estado.desenho) * fatorSuave(0.12, dt)
    raiz.style.setProperty('--desenho', estado.desenho.toFixed(3))
  }
  gsap.ticker.add(tique)
  gsap.ticker.lagSmoothing(0)
  limpar.push(() => { gsap.ticker.remove(tique); lenis.destroy() })

  pularProEndereco((el) => lenis.scrollTo(el, { immediate: true }))

  return {
    irPara: (alvo) => lenis.scrollTo(alvo, { offset: -20 }),
    destruir: () => limpar.forEach((f) => f()),
  }
}
