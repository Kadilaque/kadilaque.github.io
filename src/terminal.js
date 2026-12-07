import { formatarMilhar, horaBrasilia } from './util.js'

/** Código de barras de 13 dígitos, inventado mas sempre igual pro mesmo número. */
export function codigoDeBarras(n) {
  let s = (n * 2654435761) >>> 0
  let out = '789'
  while (out.length < 13) {
    s = (s * 1103515245 + 12345) >>> 0
    out += String(s % 10)
  }
  return out
}

/**
 * O que acontece com uma encomenda no Cisne, do bipe até a retirada.
 * Tudo inventado: nenhum nome, apartamento ou dado de morador.
 */
export function eventosDoBipe(numero, agora = new Date()) {
  const min = (m) => horaBrasilia(new Date(agora.getTime() + m * 60000))
  const id = `#${formatarMilhar(numero)}`
  return [
    { status: 'recebida', cor: 'verde', hora: min(0), detalhe: `${id} chegou na portaria` },
    { status: 'cadastrada', cor: 'azul', hora: min(1), detalhe: `${id} entrou na lista de pendentes` },
    { status: 'retirada', cor: 'violeta', hora: min(4 * 60 + 45), detalhe: `${id} entregue com assinatura` },
  ]
}
