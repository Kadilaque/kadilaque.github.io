import { Fragment } from 'react'
import JanelaDemo from './JanelaDemo.jsx'
import Gradiente from '../Gradiente.jsx'
import { pessoa, destaques, cisne, landing, ateAqui, contato, rodape } from '../conteudo.js'

export function Topo({ irPara, animar }) {
  return (
    <header className="topo" id="topo">
      <div className="bento">
        <div className="tile b-grad">
          <Gradiente animar={animar} />
          <p className="b-grad-rotulo">{pessoa.rotulo}</p>
          <div className="entalhe">
            <h1>
              {pessoa.nome.split(' ').map((p, i) => <Fragment key={p}><span style={{ '--i': i }}>{p}</span>{' '}</Fragment>)}
            </h1>
            <p className="topo-frase">{pessoa.frase}</p>
            <div className="acoes">
              <a className="botao" href="#projetos" onClick={(e) => { e.preventDefault(); irPara('#projetos') }}>Ver projetos</a>
              <a className="botao botao-linha" href={pessoa.curriculo} download>Currículo (PDF)</a>
            </div>
          </div>
        </div>
        {destaques.map((d, i) => (
          <div className={`tile b-num b-num-${i}`} key={d.valor}>
            <span className="b-num-rotulo">{d.rotulo}</span>
            <strong>{d.valor}</strong>
            <span>{d.texto}</span>
          </div>
        ))}
        <div className="tile b-status">
          <span className="ponto-vivo" aria-hidden="true" />
          <span>{pessoa.status}</span>
        </div>
      </div>
    </header>
  )
}

function Projeto({ dados, sandbox, children }) {
  return (
    <article className="projeto" id={dados.id} aria-labelledby={`${dados.id}-titulo`}>
      <div className="capa" data-revelar>
        <div className="capa-moldura">
          <img src={dados.imagem} alt={dados.imagemAlt} loading="lazy" decoding="async" />
        </div>
        <div className="capa-legenda">
          <p className="rotulo">{dados.rotulo}</p>
          <h2 id={`${dados.id}-titulo`}>{dados.titulo}</h2>
          <p>{dados.linha}</p>
        </div>
      </div>

      <div className="projeto-corpo">
        <div className="historia">
          <h3 data-revelar>{dados.chamada}</h3>
          {dados.paragrafos.map((t) => <p key={t} data-revelar>{t}</p>)}
          {dados.desfechoForte && (
            <p className="desfecho" data-revelar><strong>{dados.desfechoForte}</strong> {dados.desfecho}</p>
          )}
        </div>
        <aside className="ficha" data-revelar>
          {children}
          <p className="ficha-titulo">Feito com</p>
          <ul className="etiquetas">{dados.tecnologias.map((t) => <li key={t}>{t}</li>)}</ul>
        </aside>
      </div>

      <JanelaDemo {...dados.demo} sandbox={sandbox} />
    </article>
  )
}

export function Projetos() {
  return (
    <section className="projetos" id="projetos" aria-label="Projetos">
      <p className="rotulo-secao" data-revelar>Projetos</p>
      <Projeto dados={cisne} sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals">
        <ul className="numeros">
          {cisne.numeros.map((n) => <li key={n.texto}><strong>{n.valor}</strong><span>{n.texto}</span></li>)}
        </ul>
      </Projeto>
      <Projeto dados={landing} sandbox="allow-scripts allow-same-origin allow-popups" />
    </section>
  )
}

const Pilula = ({ src, gradiente }) => (
  <span className={`pilula${gradiente ? ' pilula-grad' : ''}`} aria-hidden="true">
    {src && <img src={src} alt="" loading="lazy" />}
  </span>
)

export function AteAqui() {
  return (
    <section className="ate-aqui" id="ate-aqui" aria-labelledby="ate-titulo">
      <p className="rotulo-secao" data-revelar>{ateAqui.rotulo}</p>
      <h2 id="ate-titulo" className="frase-pilulas" data-revelar>
        Do primeiro <Pilula src={landing.imagem} /> cliente ao sistema <Pilula src="/assets/projetos/cisne-modos.png" /> que
        uma portaria usa <Pilula gradiente /> todo dia.
      </h2>
      <div className="sobre">
        {ateAqui.sobre.map((t) => <p key={t} data-revelar>{t}</p>)}
      </div>
      <div className="linha-tempo">
        <span className="ancora" data-desenho="0" />
        <div className="trilha" aria-hidden="true"><span /></div>
        <ol className="marcos">
          {ateAqui.marcos.map((m, i) => (
            <li key={m.quando} style={{ '--limiar': (i + 0.5) / ateAqui.marcos.length }}>
              <span className="marco-quando">{m.quando}</span>
              <strong>{m.titulo}</strong>
              <span>{m.texto}</span>
            </li>
          ))}
        </ol>
        <span className="ancora" data-desenho="1" />
      </div>
    </section>
  )
}

export function Contato() {
  return (
    <section className="contato" id="contato" aria-labelledby="contato-titulo">
      <div className="contato-card" data-revelar>
        <div className="contato-brilho" aria-hidden="true" />
        <p className="rotulo">{contato.rotulo}</p>
        <h2 id="contato-titulo">{contato.titulo}</h2>
        <p className="contato-texto">{contato.texto}</p>
        <a className="contato-email" href={`mailto:${pessoa.email}`}>{pessoa.email.split('@')[0]}<wbr />@{pessoa.email.split('@')[1]}</a>
        <ul className="contato-links">
          <li><a href={pessoa.linkedin} target="_blank" rel="noopener">LinkedIn ↗</a></li>
          <li><a href={pessoa.github} target="_blank" rel="noopener">GitHub ↗</a></li>
          <li><a href={pessoa.curriculo} download>Currículo (PDF) ↓</a></li>
        </ul>
      </div>
      <footer className="rodape">{rodape}</footer>
    </section>
  )
}
