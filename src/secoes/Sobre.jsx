import { sobre, ferramentas, experiencia } from '../conteudo.js'

export function Sobre() {
  return (
    <section className="secao" id="sobre" aria-labelledby="sobre-titulo">
      <p className="secao-rotulo" data-revelar>sobre</p>
      <div className="sobre-grade">
        <h2 id="sobre-titulo" className="titulo-secao" data-revelar>{sobre.titulo}</h2>
        <div className="sobre-texto" data-revelar>
          {sobre.paragrafos.map((t) => <p key={t}>{t}</p>)}
        </div>
      </div>
      <div className="duas-colunas">
        {sobre.cartoes.map((c) => (
          <article className="cartao" key={c.titulo} data-revelar>
            <h3>{c.titulo}</h3>
            <p>{c.texto}</p>
          </article>
        ))}
      </div>
    </section>
  )
}

export function Ferramentas() {
  return (
    <section className="secao" id="ferramentas" aria-labelledby="ferramentas-titulo">
      <p className="secao-rotulo" data-revelar>ferramentas</p>
      <h2 id="ferramentas-titulo" className="titulo-secao" data-revelar>O que eu uso.</h2>
      <ul className="logos" data-revelar>
        {ferramentas.map(([slug, nome]) => (
          <li key={slug}>
            <img src={`https://cdn.simpleicons.org/${slug}`} alt="" width="34" height="34" loading="lazy" />
            <span>{nome}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function Experiencia() {
  return (
    <section className="secao" id="experiencia" aria-labelledby="exp-titulo">
      <p className="secao-rotulo" data-revelar>experiência</p>
      <h2 id="exp-titulo" className="titulo-secao" data-revelar>Até aqui.</h2>
      <ul className="lista-exp" data-revelar>
        {experiencia.map((x) => (
          <li key={x.onde}><strong>{x.onde}</strong><span>{x.oque}</span><code>{x.quando}</code></li>
        ))}
      </ul>
    </section>
  )
}
