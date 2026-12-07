// O motor do "site que se programa": a cada quadro mede onde cada parte está na tela,
// guarda o quanto dela já foi programado (nunca volta atrás), marca a fase no HTML
// e avisa o editor. Também cuida da rolagem suave e do "aperte qualquer tecla".
import Lenis from 'lenis'
import { progressoDaSecao, faseDe } from './compila.js'
import { ARQUIVOS } from './codigo.js'

const ouvintes = new Set()
export const estadoCompila = { atual: 0, progresso: ARQUIVOS.map(() => 0) }
export function aoCompilar(fn) { ouvintes.add(fn); fn(estadoCompila); return () => ouvintes.delete(fn) }
const avisar = () => ouvintes.forEach((fn) => fn(estadoCompila))

const DURACAO_TOPO = 2600 // o topo se programa sozinho ao abrir

export function iniciarMotor({ semMovimento }) {
  const limpar = []
  const raiz = document.documentElement
  const secoes = ARQUIVOS.map((a) => document.getElementById(a.id))
  const prog = estadoCompila.progresso

  const marcar = (i, p) => {
    if (p <= prog[i]) return false
    prog[i] = p
    const el = secoes[i]
    if (el) el.dataset.fase = String(faseDe(p))
    return true
  }

  if (semMovimento) {
    ARQUIVOS.forEach((_, i) => marcar(i, 1))
    estadoCompila.atual = ARQUIVOS.length - 1
    avisar()
    raiz.classList.add('sem-movimento')
    return { irPara: (a) => document.querySelector(a)?.scrollIntoView(), pausar() {}, voltar() {}, compilarTudo() {}, destruir() {} }
  }

  const lenis = new Lenis({ duration: 1.1, smoothWheel: true })
  const inicio = performance.now()
  let raf
  const quadro = (agora) => {
    raf = requestAnimationFrame(quadro)
    lenis.raf(agora)
    const vh = window.innerHeight
    let mudou = marcar(0, Math.min(1, (agora - inicio) / DURACAO_TOPO))
    let atual = 0
    secoes.forEach((el, i) => {
      if (!el || i === 0) return
      const p = progressoDaSecao(el.getBoundingClientRect().top, vh)
      if (marcar(i, p)) mudou = true
      if (prog[i] > 0) atual = i
    })
    // enquanto o topo ainda se digita, ele é o arquivo aberto
    if (prog[0] < 1 && atual === 1 && prog[1] < 0.05) atual = 0
    if (atual !== estadoCompila.atual) { estadoCompila.atual = atual; mudou = true }
    if (mudou) avisar()
  }
  raf = requestAnimationFrame(quadro)
  limpar.push(() => { cancelAnimationFrame(raf); lenis.destroy() })

  // apertar qualquer tecla "digita": a página anda um pouco
  const tecla = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return
    if (e.target.closest?.('input, textarea, [contenteditable], iframe, button, a')) return
    if (['Tab', 'Escape', 'Shift', 'Enter', ' '].includes(e.key) || e.key.startsWith('Arrow') || e.key.startsWith('Page')) return
    if (document.documentElement.classList.contains('folha-aberta')) return
    lenis.scrollTo(window.scrollY + 70, { duration: 0.35 })
  }
  window.addEventListener('keydown', tecla)
  limpar.push(() => window.removeEventListener('keydown', tecla))

  // link direto pra uma parte (#contato): compila tudo até ela e vai
  if (location.hash) {
    const alvo = document.querySelector(location.hash)
    const idx = ARQUIVOS.findIndex((a) => `#${a.id}` === location.hash)
    if (alvo) document.fonts?.ready.then(() => {
      for (let i = 0; i <= Math.max(idx, 0); i++) marcar(i, 1)
      lenis.scrollTo(alvo, { immediate: true, offset: -70 })
      avisar()
    })
  }

  return {
    irPara: (a) => lenis.scrollTo(a, { offset: -70 }),
    pausar: () => lenis.stop(),
    voltar: () => lenis.start(),
    compilarTudo: () => { ARQUIVOS.forEach((_, i) => marcar(i, 1)); avisar() },
    destruir: () => limpar.forEach((f) => f()),
  }
}
