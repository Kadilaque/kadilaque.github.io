import { describe, it, expect } from 'vitest'
import { progressoDaSecao, faseDe, cortarCodigo, colorir } from '../src/compila.js'

describe('progressoDaSecao (quanto a parte já foi "programada")', () => {
  // tela de 1000px: começa quando o topo da seção chega em 90% da tela e termina em 30%
  it('0 antes de entrar na tela', () => expect(progressoDaSecao(950, 1000)).toBe(0))
  it('1 depois de passar do ponto final', () => expect(progressoDaSecao(100, 1000)).toBe(1))
  it('meio do caminho', () => expect(progressoDaSecao(600, 1000)).toBeCloseTo(0.5))
})

describe('faseDe', () => {
  it('0 = invisível, 1 = rascunho, 2 = texto, 3 = pronto', () => {
    expect(faseDe(0)).toBe(0)
    expect(faseDe(0.1)).toBe(1)
    expect(faseDe(0.5)).toBe(2)
    expect(faseDe(0.9)).toBe(3)
    expect(faseDe(1)).toBe(3)
  })
})

describe('cortarCodigo (o editor mostra só o que já foi digitado)', () => {
  const codigo = 'abc\ndef'
  it('nada com progresso 0', () => expect(cortarCodigo(codigo, 0)).toBe(''))
  it('tudo com progresso 1', () => expect(cortarCodigo(codigo, 1)).toBe(codigo))
  it('a metade dos caracteres no meio', () => expect(cortarCodigo(codigo, 0.5)).toBe('abc'))
})

describe('colorir (destaque de sintaxe simples)', () => {
  it('marca tags, atributos, textos entre aspas e comentários', () => {
    const html = colorir('<Projeto nome="Cisne"> // oi')
    expect(html).toContain('<span class="tk-tag">&lt;Projeto</span>')
    expect(html).toContain('<span class="tk-attr">nome</span>')
    expect(html).toContain('<span class="tk-str">"Cisne"</span>')
    expect(html).toContain('<span class="tk-com">// oi</span>')
  })
  it('escapa HTML (nada do texto vira código de verdade)', () => {
    expect(colorir('<img onerror=x>')).not.toContain('<img')
  })
  it('números ficam destacados', () => expect(colorir('{55919}')).toContain('<span class="tk-num">55919</span>'))
})
