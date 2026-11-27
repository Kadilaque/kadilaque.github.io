import { describe, it, expect } from 'vitest'
import { caixa, molecula, linha, decodificar } from '../src/particulas/formas.js'

const LIMITE = 1.2

function confere(forma, n) {
  expect(forma.pos).toBeInstanceOf(Float32Array)
  expect(forma.pos.length).toBe(n * 3)
  expect(forma.luz.length).toBe(n)
  expect(forma.ordem.length).toBe(n)
  for (const v of forma.pos) {
    expect(Number.isFinite(v)).toBe(true)
    expect(Math.abs(v)).toBeLessThanOrEqual(LIMITE)
  }
  for (const v of forma.ordem) {
    expect(v).toBeGreaterThanOrEqual(0)
    expect(v).toBeLessThanOrEqual(1)
  }
}

describe('formas procedurais', () => {
  for (const [nome, f] of [['caixa', caixa], ['molecula', molecula], ['linha', linha]]) {
    it(`${nome} tem n pontos válidos dentro de ±${LIMITE}`, () => confere(f(3000), 3000))
    it(`${nome}: os primeiros pontos já cobrem a forma (prefixo serve pro celular)`, () => {
      const { pos } = f(6000)
      let minX = Infinity, maxX = -Infinity
      for (let i = 0; i < 600; i++) { minX = Math.min(minX, pos[i * 3]); maxX = Math.max(maxX, pos[i * 3]) }
      expect(maxX - minX).toBeGreaterThan(1)
    })
  }

  it('linha: ordem acompanha o x (a linha se desenha da esquerda pra direita)', () => {
    const { pos, ordem } = linha(2000)
    let a = -1, b = -1
    for (let i = 0; i < 2000; i++) {
      if (ordem[i] < 0.1) a = Math.max(a, pos[i * 3])
      if (ordem[i] > 0.9) b = Math.max(b, pos[i * 3])
    }
    expect(b).toBeGreaterThan(a)
  })
})

describe('decodificar', () => {
  it('volta os números do formato base64 do script', () => {
    const q = new Int16Array([10000, -5000, 0])
    const l = new Uint8Array([255])
    const json = {
      n: 1,
      pos: btoa(String.fromCharCode(...new Uint8Array(q.buffer))),
      luz: btoa(String.fromCharCode(...l)),
    }
    const f = decodificar(json, 1)
    expect(Array.from(f.pos)).toEqual([1, -0.5, 0])
    expect(f.luz[0]).toBeCloseTo(1)
  })
})
