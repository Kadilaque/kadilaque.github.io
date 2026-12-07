import Esfera from './Esfera.jsx'
import { pessoa } from '../conteudo.js'

export default function Abertura({ irPara, animar }) {
  const ir = (alvo) => (e) => { e.preventDefault(); irPara(alvo) }
  return (
    <header className="secao hero" id="topo" data-fase="0">
      <div className="hero-texto">
        <p className="rotulo" data-bloco="Aviso"><span><span className="dot dot-verde" /> {pessoa.aviso}</span></p>
        <h1 data-bloco="Titulo"><span>{pessoa.frase}</span></h1>
        <p className="hero-resumo" data-bloco="Resumo"><span>{pessoa.resumo}</span></p>
        <div className="acoes" data-bloco="Botoes">
          <span>
            <a className="link" href="#cisne" onClick={ir('#cisne')}>Ver projetos <i>→</i></a>
            <a className="link" href={pessoa.curriculo} download>Currículo <i>↓</i></a>
          </span>
        </div>
      </div>
      <div className="hero-esfera" data-bloco="Esfera"><Esfera animar={animar} /></div>
    </header>
  )
}
