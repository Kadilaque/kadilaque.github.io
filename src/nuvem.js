// A constelação: uma nuvem orgânica de triângulos coloridos + triângulos soltos ao redor.

// violeta, âmbar, verde-água, magenta e azul (cores do estilo), em 0..1
export const PALETA = [
  [128 / 255, 82 / 255, 1],
  [1, 184 / 255, 41 / 255],
  [46 / 255, 204 / 255, 170 / 255],
  [224 / 255, 79 / 255, 212 / 255],
  [79 / 255, 125 / 255, 1],
]
// o violeta aparece mais: é a cor da marca
const PESOS = [0.36, 0.17, 0.15, 0.16, 0.16]

function rng(semente) {
  let s = semente >>> 0 || 1
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296 }
}

function sortearCor(r) {
  let x = r(), i = 0
  while (i < PESOS.length - 1 && x > PESOS[i]) { x -= PESOS[i]; i++ }
  return PALETA[i]
}

export function gerarNuvem(n, semente = 1) {
  const r = rng(semente)
  const pos = new Float32Array(n * 3), cor = new Float32Array(n * 3)
  const tam = new Float32Array(n), fase = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    let x, y, z
    if (r() < 0.82) {
      // direção aleatória numa esfera, raio deformado por ondas: vira uma forma orgânica
      const u = r() * 2 - 1, t = r() * Math.PI * 2, s = Math.sqrt(1 - u * u)
      const dx = s * Math.cos(t), dy = u, dz = s * Math.sin(t)
      const onda = 0.16 * Math.sin(dx * 3.1 + 1.3) + 0.11 * Math.sin(dy * 4.2 + 0.4) + 0.08 * Math.sin(dz * 5.3 + 2.1)
      const raio = 1.12 * (0.5 + 0.5 * Math.sqrt(r())) * (1 + onda)
      x = dx * raio * 1.15; y = dy * raio * 0.95; z = dz * raio
      tam[i] = 0.6 + r() * 0.8
    } else {
      x = (r() * 2 - 1) * 4.2; y = (r() * 2 - 1) * 2.6; z = -2 + r() * 2.6
      tam[i] = 0.45 + r() * 0.5
    }
    pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z
    const c = sortearCor(r)
    cor[i * 3] = c[0]; cor[i * 3 + 1] = c[1]; cor[i * 3 + 2] = c[2]
    fase[i] = r()
  }
  return { pos, cor, tam, fase }
}
