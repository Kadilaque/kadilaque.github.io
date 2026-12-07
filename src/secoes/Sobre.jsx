import { sobre, ferramentas, experiencia } from '../conteudo.js'

export function Sobre() {
  return (
    <section className="secao" id="sobre" data-fase="0" aria-labelledby="sobre-titulo">
      <p className="rotulo" data-bloco="Sobre"><span>03 · sobre</span></p>
      <h2 id="sobre-titulo" className="titulo-secao" data-bloco="Sobre"><span>{sobre.titulo}</span></h2>
      <div className="sobre-texto" data-bloco="Texto">
        <span>{sobre.paragrafos.map((t) => <p key={t}>{t}</p>)}</span>
      </div>
      <div className="duas-colunas">
        <article className="cartao" data-bloco="Gosto"><span><h3>{sobre.cartoes[0].titulo}</h3><p>{sobre.cartoes[0].texto}</p></span></article>
        <article className="cartao" data-bloco="JaFiz"><span><h3>{sobre.cartoes[1].titulo}</h3><p>{sobre.cartoes[1].texto}</p></span></article>
      </div>
    </section>
  )
}

export function Ferramentas() {
  return (
    <section className="secao" id="ferramentas" data-fase="0" aria-labelledby="ferramentas-titulo">
      <p className="rotulo" data-bloco="Ferramentas"><span>04 · ferramentas</span></p>
      <h2 id="ferramentas-titulo" className="titulo-secao" data-bloco="Ferramentas"><span>O que eu uso.</span></h2>
      <ul className="logos" data-bloco="Ferramentas">
        {ferramentas.map(([slug, nome]) => (
          <li key={slug}>
            <img src={`https://cdn.simpleicons.org/${slug}`} alt="" width="30" height="30" loading="lazy" />
            <span>{nome}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function Experiencia() {
  return (
    <section className="secao" id="experiencia" data-fase="0" aria-labelledby="exp-titulo">
      <p className="rotulo" data-bloco="Experiencia"><span>05 · experiência</span></p>
      <h2 id="exp-titulo" className="titulo-secao" data-bloco="Experiencia"><span>Até aqui.</span></h2>
      <ul className="lista-exp" data-bloco="Item">
        {experiencia.map((x) => (
          <li key={x.onde}><strong>{x.onde}</strong><span>{x.oque}</span><code>{x.quando}</code></li>
        ))}
      </ul>
    </section>
  )
}
