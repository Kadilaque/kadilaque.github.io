import { describe, it, expect } from 'vitest'
import { interpolar } from '../src/rolagem-calculo.js'

describe('interpolar (rolagem → progresso das formas)', () => {
  const pontos = [[0, 0], [1000, 1], [3000, 2], [5000, 5]]
  it('segura no primeiro valor antes do começo', () => expect(interpolar(-200, pontos)).toBe(0))
  it('segura no último valor depois do fim (link direto pro contato)', () => expect(interpolar(99999, pontos)).toBe(5))
  it('é linear entre dois pontos', () => {
    expect(interpolar(500, pontos)).toBeCloseTo(0.5)
    expect(interpolar(4000, pontos)).toBeCloseTo(3.5)
  })
  it('aceita pontos fora de ordem', () => {
    expect(interpolar(2000, [[3000, 2], [1000, 1]])).toBeCloseTo(1.5)
  })
  it('sem pontos devolve 0', () => expect(interpolar(10, [])).toBe(0))
})
