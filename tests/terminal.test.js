import { describe, it, expect } from 'vitest'
import { eventosDoBipe, codigoDeBarras } from '../src/terminal.js'

describe('codigoDeBarras', () => {
  it('gera 13 dígitos, sempre igual pro mesmo número', () => {
    expect(codigoDeBarras(1)).toMatch(/^\d{13}$/)
    expect(codigoDeBarras(1)).toBe(codigoDeBarras(1))
    expect(codigoDeBarras(1)).not.toBe(codigoDeBarras(2))
  })
})

describe('eventosDoBipe', () => {
  const ev = eventosDoBipe(55920, new Date('2026-12-07T17:02:00Z'))
  it('conta a vida da encomenda em 3 passos, na ordem', () => {
    expect(ev.map((e) => e.status)).toEqual(['recebida', 'cadastrada', 'retirada'])
  })
  it('cada passo tem cor de status do guia de estilo', () => {
    expect(ev.map((e) => e.cor)).toEqual(['verde', 'azul', 'violeta'])
  })
  it('horário de Brasília e em ordem crescente', () => {
    expect(ev[0].hora).toBe('14:02')
    expect(ev[1].hora > ev[0].hora).toBe(true)
    expect(ev[2].hora > ev[1].hora).toBe(true)
  })
  it('o número da encomenda aparece com ponto de milhar', () => {
    expect(ev[0].detalhe).toContain('#55.920')
  })
  it('não usa nada que pareça dado real de morador', () => {
    for (const e of ev) expect(e.detalhe).not.toMatch(/apto|bloco|sr\.|sra\./i)
  })
})
