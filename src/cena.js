// Estado compartilhado entre a entrada, a rolagem e a constelação (muda a cada quadro, fora do React).
export const cena = {
  montar: 0,     // 0 = triângulos espalhados · 1 = nuvem formada (a entrada anima isso)
  rolagem: 0,    // 0 = no banner · 1 = já passou do banner
  mouse: { x: 0, y: 0, ativo: false }, // -1..1
}
