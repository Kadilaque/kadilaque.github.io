import { describe, it, expect } from 'vitest'
import { amostrar } from '../scripts/amostrar.mjs'

function imagem(w, h, dentro) {
  const px = new Uint8Array(w * h * 4)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4
    const on = dentro(x, y)
    px[i] = on ? 0 : 255; px[i + 1] = on ? 0 : 255; px[i + 2] = on ? 0 : 255; px[i + 3] = 255
  }
  return px
}
const pesoEscuro = (r) => (r < 128 ? 1 : 0)

describe('amostrar', () => {
  it('coloca todos os pontos dentro da forma, normalizados em [-1, 1]', () => {
    const px = imagem(8, 8, (x, y) => x >= 2 && x <= 5 && y >= 2 && y <= 5)
    const { pos, luz } = amostrar(px, 8, 8, { n: 500, peso: pesoEscuro })
    expect(pos.length).toBe(1500)
    expect(luz.length).toBe(500)
    for (let i = 0; i < 500; i++) {
      expect(Math.abs(pos[i * 3])).toBeLessThanOrEqual(1)
      expect(Math.abs(pos[i * 3 + 1])).toBeLessThanOrEqual(1)
    }
  })

  it('inverte o eixo y (topo da imagem fica com y positivo)', () => {
    const px = imagem(4, 8, (x, y) => y === 0 || y === 7)
    // linha 0 quase sempre sorteada; linha 7 só existe pra forma ocupar a altura toda
    const { pos } = amostrar(px, 4, 8, { n: 400, peso: (r, g, b, a, x, y) => (y === 0 ? 1 : y === 7 ? 1e-12 : 0) })
    for (let i = 0; i < 400; i++) expect(pos[i * 3 + 1]).toBeGreaterThan(0)
  })

  it('é determinístico com a mesma semente', () => {
    const px = imagem(8, 8, () => true)
    const a = amostrar(px, 8, 8, { n: 50, peso: pesoEscuro, semente: 7 })
    const b = amostrar(px, 8, 8, { n: 50, peso: pesoEscuro, semente: 7 })
    expect(Array.from(a.pos)).toEqual(Array.from(b.pos))
  })

  it('falha se nenhum pixel tem peso', () => {
    const px = imagem(4, 4, () => false)
    expect(() => amostrar(px, 4, 4, { n: 10, peso: pesoEscuro })).toThrow()
  })
})
