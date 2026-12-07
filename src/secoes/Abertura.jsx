import Cubo from './Cubo.jsx'
import { pessoa } from '../conteudo.js'

export default function Abertura({ irPara, animar }) {
  const ir = (alvo) => (e) => { e.preventDefault(); irPara(alvo) }
  return (
    <header className="hero" id="topo">
      <div className="hero-texto">
        <a className="pilula" href="#contato" onClick={ir('#contato')}>
          <span className="ponto-vivo" aria-hidden="true" />{pessoa.aviso}<span className="chevron" aria-hidden="true">›</span>
        </a>
        <h1>{pessoa.frase}</h1>
        <p className="hero-resumo">{pessoa.resumo}</p>
        <div className="acoes">
          <a className="botao" href="#projetos" onClick={ir('#projetos')}>Ver projetos</a>
          <a className="link-seta" href={pessoa.curriculo} download>Currículo <span aria-hidden="true">›</span></a>
        </div>
      </div>
      <Cubo animar={animar} />
    </header>
  )
}
