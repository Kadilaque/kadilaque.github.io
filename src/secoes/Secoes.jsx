import JanelaDemo from './JanelaDemo.jsx'
import { pessoa, cisne, landing, ateAqui, contato, rodape } from '../conteudo.js'
import { MARCOS } from '../particulas/formas.js'

// Onde cada marco fica na tela, casando com a linha de pontos (escala 0.82 em sequencia.js).
const posMarco = (s) => 50 + ((-1.1 + 2.2 * s) / 1.1) * 0.82 * 50

export function Abertura({ irPara, interativo }) {
  return (
    <header className="abertura" id="topo">
      <div className="abertura-texto">
        <p className="rotulo" data-entrada>{pessoa.rotulo}</p>
        <h1 data-entrada>
          {pessoa.nome.split(' ').map((p) => <span key={p}>{p}{' '}</span>)}
          <em>{pessoa.sobrenome}</em>
        </h1>
        <p className="abertura-frase" data-entrada>{pessoa.frase}</p>
        <div className="acoes" data-entrada>
          <a className="botao" href="#cisne" onClick={(e) => { e.preventDefault(); irPara('#cisne') }}>Ver os projetos</a>
          <a className="botao botao-linha" href={pessoa.curriculo} download>Currículo (PDF)</a>
        </div>
      </div>
      {interativo && <p className="abertura-dica" aria-hidden="true">passe o mouse nos pontos</p>}
      <span className="ancora" data-p="0" />
    </header>
  )
}

export function Cisne() {
  const [a, b, c, d] = cisne.paragrafos
  return (
    <section className="secao projeto" id="cisne" aria-labelledby="cisne-titulo">
      <div className="projeto-cab" data-revelar>
        <p className="rotulo">{cisne.rotulo}</p>
        <h2 id="cisne-titulo">{cisne.titulo}</h2>
        <p className="projeto-linha">{cisne.linha}</p>
      </div>
      <span className="ancora" data-p="1" />

      <article className="historia">
        <h3 data-revelar>{cisne.chamada}</h3>
        <p data-revelar>{a}</p>
        <p data-revelar>{b}</p>
        <span className="ancora" data-p="1" />
        <p data-revelar>{c}</p>
        <p data-revelar>{d}</p>
        <p className="desfecho" data-revelar>
          <strong>{cisne.desfechoForte}</strong> {cisne.desfecho}
        </p>
      </article>

      <ul className="numeros" data-revelar>
        {cisne.numeros.map((n) => (
          <li key={n.texto}><strong>{n.valor}</strong><span>{n.texto}</span></li>
        ))}
      </ul>
      <span className="ancora" data-p="2" />
      <p className="tecnologias" data-revelar>{cisne.tecnologias}</p>

      <JanelaDemo {...cisne.demo} sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals" />
    </section>
  )
}

export function Landing() {
  return (
    <section className="secao projeto" id="primeiro-cliente" aria-labelledby="landing-titulo">
      <div className="projeto-cab" data-revelar>
        <p className="rotulo">{landing.rotulo}</p>
        <h2 id="landing-titulo">{landing.titulo}</h2>
      </div>
      <span className="ancora" data-p="3" />
      <article className="historia">
        <h3 data-revelar>{landing.chamada}</h3>
        {landing.paragrafos.map((t) => <p key={t} data-revelar>{t}</p>)}
      </article>
      <p className="tecnologias" data-revelar>{landing.tecnologias}</p>
      <JanelaDemo {...landing.demo} sandbox="allow-scripts allow-same-origin allow-popups" />
    </section>
  )
}

export function AteAqui() {
  return (
    <section className="secao ate-aqui" id="ate-aqui" aria-labelledby="ate-titulo">
      <div className="projeto-cab" data-revelar>
        <p className="rotulo">{ateAqui.rotulo}</p>
        <h2 id="ate-titulo">{ateAqui.titulo}</h2>
      </div>
      <div className="sobre">
        {ateAqui.sobre.map((t) => <p key={t} data-revelar>{t}</p>)}
      </div>
      <div className="trilho">
        <span className="ancora" data-p="4" data-desenho="0" />
        <div className="trilho-fixo">
          <ol className="marcos">
            {ateAqui.marcos.map((m, i) => (
              <li key={m.quando} style={{ '--x': `${posMarco(MARCOS[i])}%`, '--limiar': MARCOS[i] }}>
                <span className="marco-quando">{m.quando}</span>
                <strong>{m.titulo}</strong>
                <span>{m.texto}</span>
              </li>
            ))}
          </ol>
        </div>
        <span className="ancora fim-trilho" data-desenho="1" data-p="4" />
      </div>
    </section>
  )
}

export function Contato() {
  return (
    <section className="secao contato" id="contato" aria-labelledby="contato-titulo">
      <span className="ancora" data-p="5" />
      <div className="contato-texto">
        <p className="rotulo" data-revelar>{contato.rotulo}</p>
        <h2 id="contato-titulo" data-revelar>{contato.titulo}</h2>
        <p data-revelar>{contato.texto}</p>
        <a className="contato-email" href={`mailto:${pessoa.email}`} data-revelar>{pessoa.email}</a>
        <ul className="contato-links" data-revelar>
          <li><a href={pessoa.linkedin} target="_blank" rel="noopener">LinkedIn ↗</a></li>
          <li><a href={pessoa.github} target="_blank" rel="noopener">GitHub ↗</a></li>
          <li><a href={pessoa.curriculo} download>Currículo (PDF) ↓</a></li>
        </ul>
      </div>
      <footer className="rodape">{rodape}</footer>
    </section>
  )
}
