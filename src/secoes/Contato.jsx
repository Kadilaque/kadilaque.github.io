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
    <section className="secao contato" id="contato" data-fase="0" aria-labelledby="contato-titulo">
      <p className="rotulo" data-bloco="Contato"><span>06 · contato</span></p>
      <h2 id="contato-titulo" className="titulo-gigante" data-bloco="Contato"><span>Bora conversar.</span></h2>
      <p className="contato-texto" data-bloco="Contato"><span>Se você tem uma vaga, um projeto ou uma pergunta sobre o que eu fiz aqui, me chama.</span></p>
      <ul className="contato-links" data-bloco="Email">
        <li><a className="link link-grande" href={`mailto:${pessoa.email}`}>{pessoa.email.split('@')[0]}<wbr />@{pessoa.email.split('@')[1]} <i>→</i></a></li>
        <li><a className="link" href={pessoa.linkedin} target="_blank" rel="noopener">LinkedIn <i>↗</i></a></li>
        <li><a className="link" href={pessoa.github} target="_blank" rel="noopener">GitHub <i>↗</i></a></li>
        <li><a className="link" href={pessoa.curriculo} download>Currículo <i>↓</i></a></li>
      </ul>
      <footer className="rodape">
        <span>{pessoa.nome}</span>
        <span>Brasília <Relogio /></span>
      </footer>
    </section>
  )
}
