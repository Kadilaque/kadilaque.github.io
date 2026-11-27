/** Interpolação linear por trechos: [[posição da rolagem, valor], ...]. Segura nas pontas. */
export function interpolar(y, pontos) {
  if (!pontos.length) return 0
  const p = [...pontos].sort((a, b) => a[0] - b[0])
  if (y <= p[0][0]) return p[0][1]
  const fim = p[p.length - 1]
  if (y >= fim[0]) return fim[1]
  for (let i = 1; i < p.length; i++) {
    const [y1, v1] = p[i]
    if (y <= y1) {
      const [y0, v0] = p[i - 1]
      return y1 === y0 ? v1 : v0 + ((y - y0) / (y1 - y0)) * (v1 - v0)
    }
  }
  return fim[1]
}

/** Fator de aproximação calibrado pra 60 fps, corrigido pro tempo real do quadro (dt em segundos). */
export function fatorSuave(k, dt) {
  return Math.min(1, 1 - Math.pow(1 - k, dt * 60))
}

/** Velocidade da rolagem (px por quadro, do Lenis) → graus de curvatura dos cards, limitado a ±7. */
export function curvaDaRolagem(velocidade) {
  const MAX = 7
  return Math.max(-MAX, Math.min(MAX, velocidade * 0.18)) || 0
}
