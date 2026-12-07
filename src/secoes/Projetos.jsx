import Terminal from './Terminal.jsx'
import { cisne, landing } from '../conteudo.js'

const IconeCaixa = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#fff" strokeWidth="1.5" aria-hidden="true">
    <path d="M21 8 12 3 3 8v8l9 5 9-5V8Z" /><path d="m3 8 9 5 9-5M12 13v8" />
  </svg>
)
const IconeFolha = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#fff" strokeWidth="1.5" aria-hidden="true">
    <path d="M5 19c8 0 14-6 14-14C11 5 5 11 5 19Z" /><path d="M5 19 13 11" />
  </svg>
)

function Janela({ nome, children }) {
  return (
    <figure className="janela-print">
      <div className="janela-print-barra"><span className="pontos" aria-hidden="true"><i /><i /><i /></span><code>{nome}</code></div>
      {children}
    </figure>
  )
}

function Cabeca({ icone, titulo, status, linha, tecnologias }) {
  return (
    <div className="projeto-cabeca">
      <span className="icone-caixa">{icone}</span>
      <h3>{titulo}</h3>
      <p className="status"><span className="dot dot-verde" />{status}</p>
      <p className="projeto-linha">{linha}</p>
      <ul className="badges">{tecnologias.map((t) => <li key={t}>{t}</li>)}</ul>
    </div>
  )
}

export default function Projetos({ abrir }) {
  return (
    <section className="secao" id="projetos" aria-labelledby="projetos-titulo">
      <p className="secao-rotulo" data-revelar>projetos</p>
      <h2 id="projetos-titulo" className="titulo-secao" data-revelar>O que já está no ar.</h2>

      <article className="painel" id={cisne.id} data-revelar>
        <div className="painel-topo">
          <Cabeca icone={<IconeCaixa />} titulo={cisne.titulo} status={cisne.status} linha={cisne.linha} tecnologias={cisne.tecnologias} />
          <Terminal inicial={cisne.encomendas} />
        </div>
        <ul className="numeros">
          {cisne.numeros.map((n) => <li key={n.texto}><strong>{n.valor}</strong><span>{n.texto}</span></li>)}
        </ul>
        <div className="prints">
          {cisne.prints.map((p) => (
            <Janela nome={p.legenda} key={p.src}><img src={p.src} alt={p.alt} loading="lazy" /></Janela>
          ))}
        </div>
        <div className="acoes">
          <button type="button" className="link-seta" onClick={() => abrir(cisne, false)}>Ler a história <span aria-hidden="true">›</span></button>
          <button type="button" className="botao" onClick={() => abrir(cisne, true)}>Testar a demo</button>
        </div>
      </article>

      <article className="painel painel-landing" id={landing.id} data-revelar>
        <Cabeca icone={<IconeFolha />} titulo={landing.titulo} status={landing.status} linha={landing.linha} tecnologias={landing.tecnologias} />
        <div className="landing-telas">
          <Janela nome={landing.link.texto}><img src={landing.print.src} alt={landing.print.alt} loading="lazy" /></Janela>
          <div className="celular"><img src={landing.celular.src} alt={landing.celular.alt} loading="lazy" /></div>
        </div>
        <div className="acoes">
          <button type="button" className="link-seta" onClick={() => abrir(landing, false)}>Ler a história <span aria-hidden="true">›</span></button>
          <a className="botao" href={landing.link.href} target="_blank" rel="noopener">Ver o site no ar</a>
        </div>
      </article>
    </section>
  )
}
