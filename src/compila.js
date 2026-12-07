// A lógica do "site que se programa": quanto de cada parte já foi digitado e em que fase ela está.

const INICIO = 0.9 // a parte começa a ser programada quando o topo dela chega em 90% da tela
const FIM = 0.3 //    e fica pronta quando chega em 30%

/** topo: posição do topo da seção na tela (px). altura: altura da tela (px). → 0..1 */
export function progressoDaSecao(topo, altura) {
  const p = (altura * INICIO - topo) / (altura * (INICIO - FIM))
  return Math.min(1, Math.max(0, p))
}

/** 0 = invisível · 1 = rascunho (só linhas) · 2 = texto · 3 = pronto (cores, imagens, efeitos) */
export function faseDe(p) {
  if (p <= 0) return 0
  if (p < 0.34) return 1
  if (p < 0.72) return 2
  return 3
}

/** O pedaço do código que já "foi digitado". */
export function cortarCodigo(codigo, p) {
  return codigo.slice(0, Math.floor(codigo.length * Math.min(1, Math.max(0, p))))
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** Destaque de sintaxe bem simples pro editor (o texto é sempre escapado). */
export function colorir(linha) {
  const coment = linha.indexOf('//')
  const codigo = coment >= 0 ? linha.slice(0, coment) : linha
  const resto = coment >= 0 ? `<span class="tk-com">${esc(linha.slice(coment))}</span>` : ''
  // uma passada só, no texto cru: cada pedaço é escapado e marcado uma única vez
  const token = /("[^"]*"?)|(<\/?[A-Za-zÀ-ú]+)|([a-zà-ú]+)(?==)|(\d+)/g
  let html = '', ultimo = 0, m
  while ((m = token.exec(codigo))) {
    html += esc(codigo.slice(ultimo, m.index))
    const [txt, str, tag, attr, num] = m
    const cls = str ? 'tk-str' : tag ? 'tk-tag' : attr ? 'tk-attr' : num ? 'tk-num' : ''
    html += `<span class="${cls}">${esc(txt)}</span>`
    ultimo = m.index + txt.length
  }
  return html + esc(codigo.slice(ultimo)) + resto
}
