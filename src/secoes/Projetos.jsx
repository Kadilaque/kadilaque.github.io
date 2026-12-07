import { cisne, landing } from '../conteudo.js'
import Terminal from './Terminal.jsx'
import { Inclinar, Numero, Palavras, Rotulo } from './Pecas.jsx'

export function Cisne({ abrir }) {
  return (
    <section className="secao projeto" id="cisne" aria-labelledby="cisne-titulo">
      <div className="zigue">
        <div className="zigue-texto">
          <Rotulo n="01">{cisne.status}</Rotulo>
          <Palavras texto={cisne.titulo} id="cisne-titulo" className="titulo-secao" />
          <p className="texto-corrido" data-surgir>{cisne.linha}</p>
          <ul className="numeros" data-surgir>
            <li><Numero alvo={55919} texto="55.919" /><span>encomendas registradas</span></li>
            <li><Numero alvo={10033} texto="10.033" /><span>só em outubro</span></li>
            <li><Numero desce={[25, '<1 s']} texto="menos de 1 segundo" /><span>pra abrir. Antes eram 25</span></li>
          </ul>
          <p className="acoes" data-surgir>
            <button type="button" className="link" onClick={() => abrir(cisne, false)}>Ler a história <i>→</i></button>
            <button type="button" className="link" onClick={() => abrir(cisne, true)}>Abrir a demo <i>↗</i></button>
          </p>
        </div>
        <div className="zigue-midia" data-surgir>
          <Terminal inicial={cisne.encomendas} />
        </div>
      </div>
      <div className="prints">
        {cisne.prints.map((p, i) => (
          <figure key={p.src} className="print" data-surgir style={{ '--atraso': `${i * 140}ms` }}>
            <Inclinar><img src={p.src} alt={p.alt} loading="lazy" /></Inclinar>
            <figcaption>{p.legenda}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}

export function Consultorio({ abrir }) {
  return (
    <section className="secao projeto" id="consultorio" aria-labelledby="consultorio-titulo">
      <div className="zigue zigue-invertido">
        <div className="zigue-midia profundidade" data-surgir>
          <Inclinar className="prof-tela"><img src={landing.print.src} alt={landing.print.alt} loading="lazy" /></Inclinar>
          <img className="prof-celular" src={landing.celular.src} alt={landing.celular.alt} loading="lazy" />
        </div>
        <div className="zigue-texto">
          <Rotulo n="02">Primeiro cliente · {landing.status}</Rotulo>
          <Palavras texto={landing.titulo} id="consultorio-titulo" className="titulo-secao" />
          <p className="texto-corrido" data-surgir>{landing.linha}</p>
          <ul className="etiquetas" data-surgir>{landing.tecnologias.map((t) => <li key={t}>{t}</li>)}</ul>
          <p className="acoes" data-surgir>
            <button type="button" className="link" onClick={() => abrir(landing, false)}>Ler a história <i>→</i></button>
            <a className="link" href={landing.link.href} target="_blank" rel="noopener">{landing.link.texto} <i>↗</i></a>
          </p>
        </div>
      </div>
    </section>
  )
}
