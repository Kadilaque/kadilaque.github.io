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
          Olá, me chamo <strong>Márcio Gabriel</strong> e esse é meu portfólio. Atualmente trabalho como auxiliar de
          despachante e como <span className="destaque">sonhador em tempo integral</span>. Desejo uma vaga na área de TI,
          para poder me aprimorar como profissional e botar em prática tantas coisas que tenho em mente.
        </p>
        <p>
          Faço <span className="destaque">Ciência da Computação na Universidade Veiga de Almeida</span>, e já venho
          desenvolvendo e estudando a área desde um pouco antes de entrar na faculdade. Com uma parte da minha família
          muito ligada à tecnologia, esse era o meu destino.
        </p>
        <p>
          Gosto da parte de solução de problemas, de automação e, claro, de ver as pessoas satisfeitas com o meu
          trabalho. Não tem nada que consiga descrever isso.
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
