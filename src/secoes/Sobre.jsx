import { useEffect, useState } from 'react'
import { pessoa, sobre } from '../conteudo.js'
import { horaBrasilia } from '../util.js'

function Relogio() {
  const [hora, setHora] = useState(() => horaBrasilia())
  useEffect(() => {
    const id = setInterval(() => setHora(horaBrasilia()), 15000)
    return () => clearInterval(id)
  }, [])
  return <time>{hora}</time>
}

export default function Sobre() {
  return (
    <section className="sobre" id="sobre" aria-labelledby="sobre-titulo">
      <div className="coluna">
        <h2 id="sobre-titulo" data-revelar>Experiência</h2>
        <ul className="experiencia" data-revelar>
          {sobre.experiencia.map((x) => (
            <li key={x.onde}><strong>{x.onde}</strong><span>{x.oque} / {x.quando}</span></li>
          ))}
        </ul>
        <details className="comecei" data-revelar>
          <summary>Como eu comecei <span aria-hidden="true">⌄</span></summary>
          {sobre.comecei.map((t) => <p key={t}>{t}</p>)}
        </details>
        <div className="contato" data-revelar>
          <p>Bora conversar? Me chama em <a href={`mailto:${pessoa.email}`}>{pessoa.email}</a></p>
          <ul>
            <li><a href={pessoa.linkedin} target="_blank" rel="noopener">LinkedIn ↗</a></li>
            <li><a href={pessoa.github} target="_blank" rel="noopener">GitHub ↗</a></li>
            <li><a href={pessoa.curriculo} download>Currículo ↓</a></li>
          </ul>
        </div>
        <footer className="rodape">márcio. 2026 · Brasília <Relogio /></footer>
      </div>
    </section>
  )
}
