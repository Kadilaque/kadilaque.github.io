import { pessoa } from '../conteudo.js'
import { Palavras, Rotulo } from './Pecas.jsx'

// O banner: só a constelação (que fica atrás da página), sem texto. Uma setinha chama pra rolar.
export function Banner({ irPara }) {
  return (
    <header className="banner" id="topo">
      <h1 className="so-leitor">{pessoa.nome} · portfólio</h1>
      <a className="banner-seta" href="#oi" onClick={(e) => { e.preventDefault(); irPara('#oi') }} aria-label="Rolar para o conteúdo">
        <span className="banner-mouse"><i /></span>
      </a>
    </header>
  )
}

// A primeira coisa escrita do site, logo depois do banner.
export function Apresentacao({ irPara }) {
  const ir = (alvo) => (e) => { e.preventDefault(); irPara(alvo) }
  return (
    <section className="secao apresentacao" id="oi" aria-labelledby="oi-titulo">
      <Rotulo n="00">{pessoa.nome}</Rotulo>
      <Palavras texto={pessoa.frase} id="oi-titulo" className="titulo-gigante" />
      <div className="apresentacao-pe">
        <p className="aviso" data-surgir><span className="ponto-vivo" /> {pessoa.aviso}</p>
        <p className="texto-corrido" data-surgir>{pessoa.resumo}</p>
        <p className="acoes" data-surgir>
          <a className="link" href="#cisne" onClick={ir('#cisne')}>Ver projetos <i>↓</i></a>
          <a className="link" href={pessoa.curriculo} download>Currículo <i>↓</i></a>
        </p>
      </div>
    </section>
  )
}
