import { describe, it, expect } from 'vitest'
import { SEQUENCIA, etapa, posicaoDaEtapa } from '../src/particulas/sequencia.js'

describe('etapa', () => {
  it('começa no rosto indo pro cisne', () => {
    expect(etapa(0)).toEqual({ de: 0, para: 1, t: 0 })
  })
  it('termina na linha virando rosto, completo', () => {
    expect(etapa(5)).toEqual({ de: 4, para: 5, t: 1 })
  })
  it('limita valores fora do intervalo', () => {
    expect(etapa(7)).toEqual(etapa(5))
    expect(etapa(-3)).toEqual(etapa(0))
  })
  it('no meio de um trecho, t fica entre 0 e 1 e é suavizado', () => {
    const { de, para, t } = etapa(2.5)
    expect([de, para]).toEqual([2, 3])
    expect(t).toBeCloseTo(0.5)
    expect(etapa(2.1).t).toBeLessThan(0.1)
  })
  it('a sequência é rosto, cisne, caixa, molécula, linha, rosto', () => {
    expect(SEQUENCIA).toEqual(['rosto', 'cisne', 'caixa', 'molecula', 'linha', 'rosto'])
  })
})

describe('posicaoDaEtapa', () => {
  it('no computador as formas dos projetos ficam à direita do texto', () => {
    for (const i of [0, 1, 2, 3]) expect(posicaoDaEtapa(i, 1440).x).toBeGreaterThan(0)
  })
  it('no celular tudo fica centralizado', () => {
    for (let i = 0; i < SEQUENCIA.length; i++) expect(posicaoDaEtapa(i, 390).x).toBe(0)
  })
  it('tablet em pé (mais alto que largo) usa o layout centralizado do celular', () => {
    for (let i = 0; i < SEQUENCIA.length; i++) expect(posicaoDaEtapa(i, 820, 1180).x).toBe(0)
  })
  it('computador deitado continua com a forma à direita', () => {
    expect(posicaoDaEtapa(0, 1440, 900).x).toBeGreaterThan(0)
  })
  it('toda etapa tem escala positiva', () => {
    for (const w of [390, 1440]) for (let i = 0; i < SEQUENCIA.length; i++) {
      expect(posicaoDaEtapa(i, w).escala).toBeGreaterThan(0)
    }
  })
})
