import { describe, it, expect } from 'vitest'
import { interpolar, fatorSuave, curvaDaRolagem } from '../src/rolagem-calculo.js'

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
  it('platô: dois marcadores com o mesmo valor seguram a forma entre eles', () => {
    const p = [[0, 3], [100, 4], [500, 4], [800, 5]]
    expect(interpolar(300, p)).toBe(4)
  })
})

describe('fatorSuave (aproximação que não depende do FPS)', () => {
  it('a 60 fps devolve o próprio fator', () => expect(fatorSuave(0.1, 1 / 60)).toBeCloseTo(0.1))
  it('a 20 fps anda o mesmo tanto que 3 quadros a 60 fps', () => {
    const tres = 1 - (1 - 0.1) ** 3
    expect(fatorSuave(0.1, 1 / 20)).toBeCloseTo(tres)
  })
  it('nunca passa de 1', () => expect(fatorSuave(0.5, 10)).toBeLessThanOrEqual(1))
})

describe('curvaDaRolagem (quanto o card entorta)', () => {
  it('parado não entorta', () => expect(curvaDaRolagem(0)).toBe(0))
  it('rolando pra baixo entorta pra um lado, pra cima pro outro', () => {
    expect(curvaDaRolagem(20)).toBeGreaterThan(0)
    expect(curvaDaRolagem(-20)).toBeLessThan(0)
  })
  it('nunca passa de 7 graus, mesmo rolando muito rápido', () => {
    expect(curvaDaRolagem(5000)).toBe(7)
    expect(curvaDaRolagem(-5000)).toBe(-7)
  })
})
