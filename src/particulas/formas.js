// Formas da nuvem de pontos. Todas devolvem { pos: Float32Array(n*3), luz: Float32Array(n) }.
// As procedurais também devolvem "ordem" (0..1), usada pela linha do tempo pra se desenhar.
// Cada ponto é sorteado de forma independente: qualquer começo da lista já cobre a forma inteira
// (o celular usa só os primeiros pontos).

function rng(semente) {
  let s = semente >>> 0 || 1
  return () => {
    s ^= s << 13; s >>>= 0
    s ^= s >>> 17
    s ^= s << 5; s >>>= 0
    return s / 4294967296
  }
}

function base64ParaBytes(b64) {
  const bin = atob(b64)
  const out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
  return out
}

/** Lê o JSON gerado por scripts/gerar-pontos.mjs e devolve os n primeiros pontos. */
export function decodificar(json, n) {
  const q = new Int16Array(base64ParaBytes(json.pos).buffer)
  const l = base64ParaBytes(json.luz)
  const k = Math.min(n, json.n)
  const pos = new Float32Array(n * 3)
  const luz = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    const j = i % k // se pedirem mais pontos do que existem, repete
    pos[i * 3] = q[j * 3] / 10000
    pos[i * 3 + 1] = q[j * 3 + 1] / 10000
    pos[i * 3 + 2] = q[j * 3 + 2] / 10000
    luz[i] = l[j] / 255
  }
  return { pos, luz }
}

function noEsfera(r, a) {
  const u = r() * 2 - 1
  const t = r() * Math.PI * 2
  const s = Math.sqrt(1 - u * u)
  return [s * Math.cos(t) * a, u * a, s * Math.sin(t) * a]
}

/** Caixa de encomenda: arestas marcadas, faces mais apagadas e uma fita no topo e na frente. */
export function caixa(n) {
  const r = rng(21)
  const hx = 0.78, hy = 0.52, hz = 0.52
  const pos = new Float32Array(n * 3), luz = new Float32Array(n), ordem = new Float32Array(n)
  const arestas = [
    // [eixo que varia, valores fixos dos outros dois]
    ...[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([a, b]) => ['x', [a * hy, b * hz]]),
    ...[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([a, b]) => ['y', [a * hx, b * hz]]),
    ...[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([a, b]) => ['z', [a * hx, b * hy]]),
  ]
  for (let i = 0; i < n; i++) {
    const tipo = r()
    let x, y, z, l
    if (tipo < 0.38) {
      const [eixo, [a, b]] = arestas[(r() * 12) | 0]
      const t = r() * 2 - 1
      const j = () => (r() - 0.5) * 0.02
      if (eixo === 'x') { x = t * hx; y = a + j(); z = b + j() }
      else if (eixo === 'y') { x = a + j(); y = t * hy; z = b + j() }
      else { x = a + j(); y = b + j(); z = t * hz }
      l = 1
    } else if (tipo < 0.85) {
      const face = (r() * 6) | 0
      const u = r() * 2 - 1, v = r() * 2 - 1
      if (face === 0) { x = hx; y = u * hy; z = v * hz }
      else if (face === 1) { x = -hx; y = u * hy; z = v * hz }
      else if (face === 2) { y = hy; x = u * hx; z = v * hz }
      else if (face === 3) { y = -hy; x = u * hx; z = v * hz }
      else if (face === 4) { z = hz; x = u * hx; y = v * hy }
      else { z = -hz; x = u * hx; y = v * hy }
      l = 0.42
    } else {
      // fita: faixa no meio do topo e descendo pela frente
      const w = (r() - 0.5) * 0.16
      if (r() < 0.5) { x = w; y = hy + 0.005; z = (r() * 2 - 1) * hz }
      else { x = w; z = hz + 0.005; y = (r() * 2 - 1) * hy }
      l = 0.85
    }
    pos[i * 3] = x; pos[i * 3 + 1] = y - 0.05; pos[i * 3 + 2] = z
    luz[i] = l; ordem[i] = r()
  }
  return { pos, luz, ordem }
}

/** Molécula: átomos (esferas) ligados ao central por traços. */
export function molecula(n) {
  const r = rng(33)
  const atomos = [
    [0, 0, 0, 0.27],
    [0.66, 0.32, 0.1, 0.19],
    [-0.64, 0.36, -0.15, 0.2],
    [0.08, -0.7, 0.18, 0.18],
    [-0.42, -0.46, -0.42, 0.14],
    [0.56, -0.3, -0.46, 0.14],
    [-0.12, 0.62, 0.42, 0.13],
  ]
  const area = atomos.map((a) => a[3] * a[3])
  const total = area.reduce((s, v) => s + v, 0)
  const pos = new Float32Array(n * 3), luz = new Float32Array(n), ordem = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    let x, y, z, l
    if (r() < 0.74) {
      let alvo = r() * total, k = 0
      while (alvo > area[k]) { alvo -= area[k]; k++ }
      const [cx, cy, cz, ra] = atomos[k]
      const [dx, dy, dz] = noEsfera(r, ra)
      x = cx + dx; y = cy + dy; z = cz + dz
      l = k === 0 ? 1 : 0.8
    } else {
      const [ax, ay, az] = atomos[1 + ((r() * (atomos.length - 1)) | 0)]
      const t = r()
      const j = () => (r() - 0.5) * 0.03
      x = ax * t + j(); y = ay * t + j(); z = az * t + j()
      l = 0.5
    }
    pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z
    luz[i] = l; ordem[i] = r()
  }
  return { pos, luz, ordem }
}

/** Marcos da linha do tempo, na posição (0..1) ao longo da linha. */
export const MARCOS = [0.1, 0.4, 0.7, 0.94]

/** Linha do tempo: uma curva suave da esquerda pra direita, com quatro marcos mais fortes. */
export function linha(n) {
  const r = rng(44)
  const pos = new Float32Array(n * 3), luz = new Float32Array(n), ordem = new Float32Array(n)
  const curva = (s) => [-1.1 + 2.2 * s, 0.14 * Math.sin(s * Math.PI * 2.1 + 0.4)]
  for (let i = 0; i < n; i++) {
    let s, x, y, z, l
    if (r() < 0.3) {
      s = MARCOS[(r() * MARCOS.length) | 0]
      const [mx, my] = curva(s)
      const [dx, dy, dz] = noEsfera(r, 0.035 + r() * 0.03)
      x = mx + dx; y = my + dy; z = dz
      l = 1
    } else {
      s = r()
      const [cx, cy] = curva(s)
      x = cx + (r() - 0.5) * 0.01; y = cy + (r() - 0.5) * 0.025; z = (r() - 0.5) * 0.04
      l = 0.55
    }
    pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z
    luz[i] = l; ordem[i] = s
  }
  return { pos, luz, ordem }
}
