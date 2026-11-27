import { describe, it, expect } from 'vitest'
import { formatarMilhar, horaBrasilia } from '../src/util.js'

describe('formatarMilhar', () => {
  it('põe ponto de milhar como no Brasil', () => expect(formatarMilhar(55919)).toBe('55.919'))
  it('números pequenos ficam iguais', () => expect(formatarMilhar(921)).toBe('921'))
  it('milhões', () => expect(formatarMilhar(1234567)).toBe('1.234.567'))
})

describe('horaBrasilia', () => {
  it('mostra HH:MM no horário de Brasília, mesmo com o relógio do visitante em outro fuso', () => {
    // 05:51 UTC = 02:51 em Brasília (UTC-3)
    expect(horaBrasilia(new Date('2026-11-27T05:51:00Z'))).toBe('02:51')
  })
  it('meia-noite vira 00:xx', () => expect(horaBrasilia(new Date('2026-11-27T03:05:00Z'))).toBe('00:05'))
})
