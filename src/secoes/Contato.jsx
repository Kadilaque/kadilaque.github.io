import { useEffect, useState } from 'react'
import { pessoa } from '../conteudo.js'
import { horaBrasilia } from '../util.js'

function Relogio() {
  const [hora, setHora] = useState(() => horaBrasilia())
  useEffect(() => { const id = setInterval(() => setHora(horaBrasilia()), 15000); return () => clearInterval(id) }, [])
  return <time>{hora}</time>
}

export default function Contato() {
  return (
    <section className="secao" id="contato" aria-labelledby="contato-titulo">
      <p className="secao-rotulo" data-revelar>contato</p>
      <h2 id="contato-titulo" className="titulo-secao" data-revelar>Bora conversar.</h2>
      <p className="contato-texto" data-revelar>Se você tem uma vaga, um projeto ou uma pergunta sobre o que eu fiz aqui, me chama.</p>
      <figure className="codigo" data-revelar>
        <div className="janela-print-barra"><span className="pontos" aria-hidden="true"><i /><i /><i /></span><code>contato.js</code></div>
        <pre>
          <span className="c-key">const</span> contato = {'{'}{'\n'}
          {'  '}email: <a className="c-str" href={`mailto:${pessoa.email}`}>"{pessoa.email}"</a>,{'\n'}
          {'  '}linkedin: <a className="c-str" href={pessoa.linkedin} target="_blank" rel="noopener">"{pessoa.linkedinUsuario}"</a>,{'\n'}
          {'  '}github: <a className="c-str" href={pessoa.github} target="_blank" rel="noopener">"{pessoa.githubUsuario}"</a>,{'\n'}
          {'}'}
        </pre>
      </figure>
      <div className="acoes" data-revelar>
        <a className="botao" href={`mailto:${pessoa.email}`}>Mandar um e-mail</a>
        <a className="link-seta" href={pessoa.curriculo} download>Baixar currículo <span aria-hidden="true">›</span></a>
      </div>
      <footer className="rodape">
        <a href={pessoa.github} target="_blank" rel="noopener">GitHub</a>
        <a href={pessoa.linkedin} target="_blank" rel="noopener">LinkedIn</a>
        <span>Brasília <Relogio /></span>
      </footer>
    </section>
  )
}
