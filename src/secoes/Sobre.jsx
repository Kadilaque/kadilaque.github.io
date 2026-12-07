import { sobre, ferramentas, experiencia } from '../conteudo.js'
import Letrinhas from './Letrinhas.jsx'
import { Palavras, Rotulo } from './Pecas.jsx'

export function Sobre({ animar }) {
  return (
    <section className="secao" id="sobre" aria-labelledby="sobre-titulo">
      <div className="zigue">
        <div className="zigue-midia sobre-tela" data-surgir>
          <Letrinhas animar={animar} />
          <p className="sobre-dica">passa o mouse</p>
        </div>
        <div className="zigue-texto">
          <Rotulo n="03">Sobre mim</Rotulo>
          <Palavras texto={sobre.titulo} id="sobre-titulo" className="titulo-secao" />
          {sobre.paragrafos.map((t) => <p className="texto-corrido" data-surgir key={t}>{t}</p>)}
        </div>
      </div>
      <div className="dupla">
        {sobre.cartoes.map((c, i) => (
          <article key={c.titulo} data-surgir style={{ '--atraso': `${i * 140}ms` }}>
            <h3>{c.titulo}</h3>
            <p>{c.texto}</p>
          </article>
        ))}
      </div>
    </section>
  )
}

function Faixa({ reversa }) {
  const lista = reversa ? [...ferramentas].reverse() : ferramentas
  const itens = (oculto) => lista.map(([slug, nome]) => (
    <li key={slug + oculto} aria-hidden={oculto || undefined}>
      <img src={`https://cdn.simpleicons.org/${slug}`} alt="" width="40" height="40" loading="lazy" />
      <span>{nome}</span>
    </li>
  ))
  return (
    <div className={`faixa${reversa ? ' faixa-reversa' : ''}`}>
      <ul>{itens(false)}{itens(true)}</ul>
    </div>
  )
}

export function Ferramentas() {
  return (
    <section className="secao ferramentas" id="ferramentas" aria-labelledby="ferramentas-titulo">
      <div className="centro">
        <Rotulo n="04">Ferramentas</Rotulo>
        <Palavras texto="O que eu uso." id="ferramentas-titulo" className="titulo-secao" />
      </div>
      <div data-surgir className="faixas">
        <Faixa />
        <Faixa reversa />
      </div>
    </section>
  )
}

export function Experiencia() {
  return (
    <section className="secao" id="experiencia" aria-labelledby="exp-titulo">
      <Rotulo n="05">Experiência</Rotulo>
      <Palavras texto="Até aqui." id="exp-titulo" className="titulo-secao" />
      <ul className="lista-exp">
        {experiencia.map((x, i) => (
          <li key={x.onde} data-surgir style={{ '--atraso': `${i * 110}ms` }}>
            <strong>{x.onde}</strong><span>{x.oque}</span><code>{x.quando}</code>
          </li>
        ))}
      </ul>
    </section>
  )
}
