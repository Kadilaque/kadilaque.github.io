import { pessoa } from '../conteudo.js'

export default function Abertura({ irPara }) {
  const ir = (alvo) => (e) => { e.preventDefault(); irPara(alvo) }
  return (
    <header className="abertura" id="topo">
      <div className="coluna">
        <p className="assinatura" aria-label={pessoa.nome}>
          <span aria-hidden="true">{pessoa.assinatura}</span>
        </p>
        <h1 className="frase">{pessoa.frase}</h1>
        <p className="apresento">
          Sou <strong>{pessoa.nome}</strong>, auxiliar de despachante na <span className="destaque">Salineira</span> e
          estudante de Ciência da Computação na <span className="destaque">UVA</span>.
        </p>
        <p>
          Fiz o <a href="#cisne" onClick={ir('#cisne')}>Cisne Branco</a>, o sistema que a portaria de um condomínio
          usa todo dia, e o site do meu <a href="#primeiro-cliente" onClick={ir('#primeiro-cliente')}>primeiro cliente</a>.
        </p>
        <p>
          Gosto de ir atrás do problema de verdade em vez de sair chutando. Agora estou procurando minha primeira vaga em TI.
        </p>
        <p>
          Me chama no <a href={`mailto:${pessoa.email}`}>e-mail</a> ou no{' '}
          <a href={pessoa.linkedin} target="_blank" rel="noopener">LinkedIn</a>.
        </p>
        <div className="acoes">
          <a className="botao" href="#cisne" onClick={ir('#cisne')}>Ver projetos</a>
          <a className="botao botao-2" href={pessoa.curriculo} download>Currículo</a>
        </div>
      </div>
      <a className="seta" href="#cisne" onClick={ir('#cisne')} aria-label="Ir para os projetos">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="m6 9 6 6 6-6" /></svg>
      </a>
    </header>
  )
}
