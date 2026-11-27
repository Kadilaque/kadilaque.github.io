// Gera as nuvens de pontos do rosto e do cisne a partir das imagens.
// A foto original fica em _privado/ e NUNCA é publicada: só os pontos vão pro site.
// Uso: npm run pontos
import sharp from 'sharp'
import { writeFile, mkdir } from 'node:fs/promises'
import { amostrar } from './amostrar.mjs'

const N = 16000
const SAIDA = 'src/particulas/formas'

async function carregar(caminho, largura) {
  const { data, info } = await sharp(caminho).resize({ width: largura }).ensureAlpha().raw()
    .toBuffer({ resolveWithObject: true })
  return { px: new Uint8Array(data), w: info.width, h: info.height }
}

const lum = (r, g, b) => 0.299 * r + 0.587 * g + 0.114 * b

// ---------- máscara do rosto ----------
// Fundo = azulejo claro e neutro. Pessoa = cabelo/óculos escuros ou pele (puxada pro vermelho).
function mascaraRosto(px, w, h, { margemEsq, corteY }) {
  const m = new Uint8Array(w * h)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4
    const r = px[i], g = px[i + 1], b = px[i + 2]
    const L = lum(r, g, b)
    const pele = r - b > 28 && r > 80
    const escuro = L < 80
    m[y * w + x] = x >= margemEsq && y < corteY && (pele || escuro) ? 1 : 0
  }
  // "fechamento": engorda e depois emagrece a máscara; fecha frestas finas como a haste dos óculos
  const fechada = erodir(dilatar(m, w, h, 7), w, h, 7)
  fecharBuracos(fechada, w, h)
  return manterMaiorPedaco(fechada, w, h)
}

function dilatar(m, w, h, r) { return morf(m, w, h, r, 1) }
function erodir(m, w, h, r) { return morf(m, w, h, r, 0) }
// caixa separável: alvo=1 dilata (qualquer vizinho ligado), alvo=0 erode (qualquer vizinho desligado)
function morf(m, w, h, r, alvo) {
  const tmp = new Uint8Array(w * h), out = new Uint8Array(w * h)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let achou = false
    for (let d = -r; d <= r && !achou; d++) {
      const xx = Math.min(w - 1, Math.max(0, x + d))
      if (m[y * w + xx] === alvo) achou = true
    }
    tmp[y * w + x] = achou ? alvo : 1 - alvo
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let achou = false
    for (let d = -r; d <= r && !achou; d++) {
      const yy = Math.min(h - 1, Math.max(0, y + d))
      if (tmp[yy * w + x] === alvo) achou = true
    }
    out[y * w + x] = achou ? alvo : 1 - alvo
  }
  return out
}

// tudo que não é alcançável a partir da borda vira "dentro"
function fecharBuracos(m, w, h) {
  const fora = new Uint8Array(w * h)
  const fila = []
  const tenta = (x, y) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return
    const k = y * w + x
    if (fora[k] || m[k]) return
    fora[k] = 1; fila.push(k)
  }
  for (let x = 0; x < w; x++) { tenta(x, 0); tenta(x, h - 1) }
  for (let y = 0; y < h; y++) { tenta(0, y); tenta(w - 1, y) }
  while (fila.length) {
    const k = fila.pop(); const x = k % w, y = (k / w) | 0
    tenta(x + 1, y); tenta(x - 1, y); tenta(x, y + 1); tenta(x, y - 1)
  }
  for (let k = 0; k < m.length; k++) if (!fora[k]) m[k] = 1
}

function manterMaiorPedaco(m, w, h) {
  const rot = new Int32Array(w * h)
  let id = 0, melhor = 0, melhorTam = 0
  for (let k = 0; k < m.length; k++) {
    if (!m[k] || rot[k]) continue
    id++; let tam = 0; const pilha = [k]; rot[k] = id
    while (pilha.length) {
      const c = pilha.pop(); tam++
      const x = c % w, y = (c / w) | 0
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue
        const n = ny * w + nx
        if (m[n] && !rot[n]) { rot[n] = id; pilha.push(n) }
      }
    }
    if (tam > melhorTam) { melhorTam = tam; melhor = id }
  }
  const out = new Uint8Array(w * h)
  for (let k = 0; k < m.length; k++) out[k] = rot[k] === melhor ? 1 : 0
  return out
}

function codificar(pos, luz) {
  const q = new Int16Array(pos.length)
  for (let i = 0; i < pos.length; i++) q[i] = Math.round(Math.max(-3, Math.min(3, pos[i])) * 10000)
  const l = new Uint8Array(luz.length)
  for (let i = 0; i < luz.length; i++) l[i] = Math.round(Math.max(0, Math.min(1, luz[i])) * 255)
  return {
    n: luz.length,
    pos: Buffer.from(q.buffer).toString('base64'),
    luz: Buffer.from(l.buffer).toString('base64'),
  }
}

async function rosto() {
  const { px, w, h } = await carregar('_privado/foto-original.jpg', 420)
  const m = mascaraRosto(px, w, h, { margemEsq: Math.round(w * 0.035), corteY: Math.round(h * 0.80) })

  // prévia da máscara (fica em _privado)
  const prev = Buffer.alloc(w * h * 3)
  for (let k = 0; k < m.length; k++) {
    const i = k * 4
    prev[k * 3] = m[k] ? px[i] : 20; prev[k * 3 + 1] = m[k] ? px[i + 1] : 20; prev[k * 3 + 2] = m[k] ? px[i + 2] : 60
  }
  await sharp(prev, { raw: { width: w, height: h, channels: 3 } }).png().toFile('_privado/mascara-previa.png')

  // contorno: pixel da máscara com vizinho fora dela (até 2 px) — reforça a silhueta
  const borda = new Uint8Array(w * h)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!m[y * w + x]) continue
    let fora = false
    for (let dy = -2; dy <= 2 && !fora; dy++) for (let dx = -2; dx <= 2 && !fora; dx++) {
      const xx = x + dx, yy = y + dy
      if (xx < 0 || yy < 0 || xx >= w || yy >= h || !m[yy * w + xx]) fora = true
    }
    borda[y * w + x] = fora ? 1 : 0
  }

  // luz da foto normalizada dentro da máscara (estica o contraste)
  let lmin = 255, lmax = 0
  for (let k = 0; k < m.length; k++) if (m[k]) { const L = lum(px[k * 4], px[k * 4 + 1], px[k * 4 + 2]); lmin = Math.min(lmin, L); lmax = Math.max(lmax, L) }
  const ln = (r, g, b) => Math.min(1, Math.max(0, (lum(r, g, b) - lmin) / (lmax - lmin || 1)))

  // densidade segue a luz (pele densa, cabelo mais ralo) + contorno forte; some perto do corte do pescoço
  const corte = h * 0.80, inicioFade = h * 0.66
  const fade = (y) => (y < inicioFade ? 1 : Math.max(0, 1 - (y - inicioFade) / (corte - inicioFade)) ** 1.5)
  const { pos, luz } = amostrar(px, w, h, {
    n: N, semente: 11, profundidade: 0.12,
    peso: (r, g, b, a, x, y) => {
      const k = y * w + x
      if (!m[k]) return 0
      return (0.22 + 0.78 * ln(r, g, b) ** 1.2 + (borda[k] ? 1.6 : 0)) * fade(y)
    },
    luz: (r, g, b, a, x, y) => (borda[y * w + x] ? 1 : 0.3 + 0.7 * ln(r, g, b)),
  })
  return codificar(pos, luz)
}

async function cisne() {
  const { px, w, h } = await carregar('public/cisne-demo/cisne.jpg', 240)
  const { pos, luz } = amostrar(px, w, h, {
    n: N, semente: 5, profundidade: 0.08,
    peso: (r, g, b) => (b > 110 && b - r > 50 ? 1 : 0),
    luz: (r, g, b) => 0.6 + 0.4 * (b / 255),
  })
  return codificar(pos, luz)
}

await mkdir(SAIDA, { recursive: true })
await writeFile(`${SAIDA}/rosto.json`, JSON.stringify(await rosto()))
await writeFile(`${SAIDA}/cisne.json`, JSON.stringify(await cisne()))
console.log('ok: rosto.json e cisne.json gerados')
