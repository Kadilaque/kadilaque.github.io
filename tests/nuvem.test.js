import { describe, it, expect } from 'vitest'
import { gerarNuvem, PALETA } from '../src/nuvem.js'
import { contar } from '../src/util.js'

describe('gerarNuvem (constelação de triângulos)', () => {
  const n = 2000
  const nv = gerarNuvem(n, 7)
  it('gera n pontos com posição, cor, tamanho e fase', () => {
    expect(nv.pos.length).toBe(n * 3)
    expect(nv.cor.length).toBe(n * 3)
    expect(nv.tam.length).toBe(n)
    expect(nv.fase.length).toBe(n)
  })
  it('todas as cores vêm da paleta do estilo', () => {
    const cores = new Set(PALETA.map((c) => c.map(Math.fround).join(',')))
    for (let i = 0; i < n; i += 97) expect(cores.has([nv.cor[i * 3], nv.cor[i * 3 + 1], nv.cor[i * 3 + 2]].join(','))).toBe(true)
  })
  it('a maioria forma a nuvem perto do centro; uma parte fica solta ao redor', () => {
    let perto = 0
    for (let i = 0; i < n; i++) if (Math.hypot(nv.pos[i * 3], nv.pos[i * 3 + 1], nv.pos[i * 3 + 2]) < 1.6) perto++
    expect(perto / n).toBeGreaterThan(0.7)
    expect(perto / n).toBeLessThan(0.95)
  })
  it('nenhum número inválido', () => {
    for (const v of nv.pos) expect(Number.isFinite(v)).toBe(true)
  })
  it('mesma semente = mesma nuvem', () => {
    expect(Array.from(gerarNuvem(50, 3).pos)).toEqual(Array.from(gerarNuvem(50, 3).pos))
  })
})

describe('contar (número subindo na tela)', () => {
  it('começa em 0', () => expect(contar(55919, 0)).toBe('0'))
  it('termina no valor certo, com ponto de milhar', () => expect(contar(55919, 1)).toBe('55.919'))
  it('no meio já passou da metade (desacelera no fim)', () => {
    const v = Number(contar(1000, 0.5).replace('.', ''))
    expect(v).toBeGreaterThan(500)
    expect(v).toBeLessThan(1000)
  })
})
