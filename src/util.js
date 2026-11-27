/** 55919 → "55.919" */
export function formatarMilhar(n) {
  return String(Math.trunc(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}

/** Hora atual (HH:MM) no horário de Brasília, independente do fuso de quem visita. */
export function horaBrasilia(data = new Date()) {
  return new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', hour12: false,
  }).format(data)
}
