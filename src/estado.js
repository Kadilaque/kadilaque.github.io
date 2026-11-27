// Estado compartilhado entre a rolagem (escreve) e o campo de pontos (lê a cada quadro).
// Fica fora do React de propósito: muda 60 vezes por segundo e não deve re-renderizar nada.
export const estado = {
  p: 0,          // progresso das formas, 0..5 (ver sequencia.js)
  desenho: 0,    // quanto da linha do tempo já apareceu, 0..1
  mouse: { x: 9, y: 9, ativo: false }, // em frações da tela (-1..1); 9 = longe
}
