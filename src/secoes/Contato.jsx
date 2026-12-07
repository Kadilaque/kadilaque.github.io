import { useEffect, useState } from 'react'
import { pessoa } from '../conteudo.js'
import { horaBrasilia } from '../util.js'
import { Ima, Palavras, Rotulo } from './Pecas.jsx'

function Relogio() {
  const [hora, setHora] = useState(() => horaBrasilia())
  useEffect(() => { const id = setInterval(() => setHora(horaBrasilia()), 15000); return () => clearInterval(id) }, [])
  return <time>{hora}</time>
}

export default function Contato() {
  return (
    <section className="secao contato" id="contato" aria-labelledby="contato-titulo">
      <Rotulo n="06">Contato</Rotulo>
      <Palavras texto="Bora conversar." id="contato-titulo" className="titulo-gigante" />
      <p className="texto-corrido" data-surgir>Se você tem uma vaga, um projeto ou uma pergunta sobre o que eu fiz aqui, me chama.</p>
      <div className="contato-acoes" data-surgir>
        <Ima href={`mailto:${pessoa.email}`}>Mandar um e-mail</Ima>
        <a className="link" href={pessoa.linkedin} target="_blank" rel="noopener">LinkedIn <i>↗</i></a>
        <a className="link" href={pessoa.github} target="_blank" rel="noopener">GitHub <i>↗</i></a>
        <a className="link" href={pessoa.curriculo} download>Currículo <i>↓</i></a>
      </div>
      <p className="contato-email" data-surgir>{pessoa.email}</p>
      <footer className="rodape">
        <span>{pessoa.nome}</span>
        <span>Horário de Brasília · <Relogio /></span>
      </footer>
    </section>
  )
}
