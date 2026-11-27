// Sorteia n pontos dentro de uma imagem, com chance proporcional ao "peso" de cada pixel.
// Devolve posições normalizadas em [-1, 1] (y para cima) e uma "luz" 0..1 por ponto.

export function rng(semente = 1) {
  let s = semente >>> 0 || 1
  return () => {
    s ^= s << 13; s >>>= 0
    s ^= s >>> 17
    s ^= s << 5; s >>>= 0
    return s / 4294967296
  }
}

export function amostrar(px, w, h, { n, peso, luz = () => 1, semente = 1, profundidade = 0 }) {
  const pesos = new Float64Array(w * h)
  let total = 0
  let x0 = w, y0 = h, x1 = -1, y1 = -1
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4
      const p = peso(px[i], px[i + 1], px[i + 2], px[i + 3], x, y)
      if (p > 0) {
        pesos[y * w + x] = p
        total += p
        if (x < x0) x0 = x
        if (y < y0) y0 = y
        if (x > x1) x1 = x
        if (y > y1) y1 = y
      }
    }
  }
  if (total <= 0) throw new Error('amostrar: nenhum pixel com peso')

  // soma acumulada pra sortear proporcional ao peso
  const acum = new Float64Array(w * h)
  let s = 0
  for (let k = 0; k < pesos.length; k++) { s += pesos[k]; acum[k] = s }

  const cx = (x0 + x1 + 1) / 2
  const cy = (y0 + y1 + 1) / 2
  const meia = Math.max(x1 - x0 + 1, y1 - y0 + 1) / 2

  const aleatorio = rng(semente)
  const pos = new Float32Array(n * 3)
  const brilho = new Float32Array(n)
  for (let j = 0; j < n; j++) {
    const alvo = aleatorio() * total
    let lo = 0, hi = acum.length - 1
    while (lo < hi) {
      const mid = (lo + hi) >> 1
      if (acum[mid] < alvo) lo = mid + 1
      else hi = mid
    }
    const px_ = lo % w
    const py_ = (lo / w) | 0
    const x = px_ + aleatorio()
    const y = py_ + aleatorio()
    const i = lo * 4
    pos[j * 3] = (x - cx) / meia
    pos[j * 3 + 1] = -(y - cy) / meia
    pos[j * 3 + 2] = profundidade ? (aleatorio() - 0.5) * profundidade : 0
    brilho[j] = luz(px[i], px[i + 1], px[i + 2], px[i + 3], px_, py_)
  }
  return { pos, luz: brilho }
}
