import Terminal from './Terminal.jsx'
import { cisne, landing } from '../conteudo.js'

function Janela({ nome, children }) {
  return (
    <figure className="janela-print">
      <div className="janela-print-barra"><span className="pontos" aria-hidden="true"><i /><i /><i /></span><code>{nome}</code></div>
      <div className="imagem">{children}</div>
    </figure>
  )
}

export function Cisne({ abrir }) {
  return (
    <section className="secao projeto" id="cisne" data-fase="0" aria-labelledby="cisne-titulo">
      <p className="rotulo" data-bloco="Projeto"><span>01 · projeto · {cisne.status}</span></p>
      <h2 id="cisne-titulo" className="titulo-projeto" data-bloco="Projeto"><span>{cisne.titulo}</span></h2>
      <p className="projeto-linha" data-bloco="Descricao"><span>{cisne.linha}</span></p>
      <ul className="numeros" data-bloco="Numeros">
        {cisne.numeros.map((n) => <li key={n.texto}><strong>{n.valor}</strong><span>{n.texto}</span></li>)}
      </ul>
      <div className="cisne-grade">
        <div data-bloco="Terminal"><Terminal inicial={cisne.encomendas} /></div>
        <div className="prints" data-bloco="Prints">
          {cisne.prints.map((p) => <Janela nome={p.legenda} key={p.src}><img src={p.src} alt={p.alt} loading="lazy" /></Janela>)}
        </div>
      </div>
      <div className="acoes" data-bloco="Historia">
        <span>
          <button type="button" className="link" onClick={() => abrir(cisne, false)}>Ler a história <i>→</i></button>
          <button type="button" className="link" onClick={() => abrir(cisne, true)}>Testar a demo <i>→</i></button>
        </span>
      </div>
    </section>
  )
}

export function Consultorio({ abrir }) {
  return (
    <section className="secao projeto" id="primeiro-cliente" data-fase="0" aria-labelledby="landing-titulo">
      <p className="rotulo" data-bloco="Projeto"><span>02 · projeto · {landing.status}</span></p>
      <h2 id="landing-titulo" className="titulo-projeto" data-bloco="Projeto"><span>{landing.titulo}</span></h2>
      <p className="projeto-linha" data-bloco="Descricao"><span>{landing.linha}</span></p>
      <div className="landing-telas" data-bloco="Telas">
        <Janela nome={landing.link.texto}><img src={landing.print.src} alt={landing.print.alt} loading="lazy" /></Janela>
        <div className="celular imagem"><img src={landing.celular.src} alt={landing.celular.alt} loading="lazy" /></div>
      </div>
      <div className="acoes" data-bloco="Link">
        <span>
          <button type="button" className="link" onClick={() => abrir(landing, false)}>Ler a história <i>→</i></button>
          <a className="link" href={landing.link.href} target="_blank" rel="noopener">{landing.link.texto} <i>↗</i></a>
        </span>
      </div>
    </section>
  )
}
