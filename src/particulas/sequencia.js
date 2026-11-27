// A ordem das formas ao longo da página e onde cada uma fica na tela.

export const SEQUENCIA = ['rosto', 'cisne', 'caixa', 'molecula', 'linha', 'rosto']
export const ULTIMA = SEQUENCIA.length - 1

const suave = (t) => t * t * (3 - 2 * t)

/** p contínuo de 0 a 5 → de qual forma pra qual, e quanto já misturou (suavizado). */
export function etapa(p) {
  const c = Math.min(ULTIMA, Math.max(0, p))
  const de = Math.min(Math.floor(c), ULTIMA - 1)
  const t = c - de
  return { de, para: de + 1, t: suave(t) }
}

export const CELULAR = 768

/**
 * Onde cada etapa fica, em frações da tela:
 * x: -1 (borda esquerda) .. 1 (borda direita); y: -1 (embaixo) .. 1 (em cima);
 * escala: fração da meia-altura da tela (na linha: fração da meia-largura).
 */
export function posicaoDaEtapa(indice, largura, altura = 0) {
  // celular, ou qualquer tela em pé (tablet), usa o layout centralizado
  if (largura < CELULAR || altura > largura) {
    const celular = [
      { x: 0, y: 0.34, escala: 0.46 },
      { x: 0, y: 0.3, escala: 0.42 },
      { x: 0, y: 0.3, escala: 0.4 },
      { x: 0, y: 0.3, escala: 0.44 },
      { x: 0, y: 0.05, escala: 0.92, largura: true },
      { x: 0, y: 0.4, escala: 0.4 },
    ]
    return celular[indice]
  }
  const computador = [
    { x: 0.44, y: -0.02, escala: 0.7 },
    { x: 0.48, y: 0.02, escala: 0.62 },
    { x: 0.48, y: 0.0, escala: 0.58 },
    { x: 0.48, y: 0.02, escala: 0.66 },
    { x: 0, y: -0.02, escala: 0.82, largura: true },
    { x: 0.44, y: 0.0, escala: 0.66 },
  ]
  return computador[indice]
}
