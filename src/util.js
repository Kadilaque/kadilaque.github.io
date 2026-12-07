/** 55919 → "55.919" */
export function formatarMilhar(n) {
  return String(Math.trunc(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}

/** Número subindo na tela: t vai de 0 a 1; desacelera no fim (fica mais gostoso de ver). */
export function contar(alvo, t) {
  const k = Math.min(1, Math.max(0, t))
  return formatarMilhar(Math.round(alvo * (1 - Math.pow(1 - k, 3))))
}

/** Hora atual (HH:MM) no horário de Brasília, independente do fuso de quem visita. */
export function horaBrasilia(data = new Date()) {
  return new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', hour12: false,
  }).format(data)
}
