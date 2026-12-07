import { useCallback, useEffect, useRef, useState } from 'react'
import Abertura from './secoes/Abertura.jsx'
import Projetos from './secoes/Projetos.jsx'
import { Sobre, Ferramentas, Experiencia } from './secoes/Sobre.jsx'
import Contato from './secoes/Contato.jsx'
import Folha from './secoes/Folha.jsx'
import { pessoa } from './conteudo.js'
import { iniciarRolagem } from './rolagem.js'

const LINKS = [['#projetos', 'Projetos'], ['#sobre', 'Sobre'], ['#contato', 'Contato']]

export default function App() {
  const [semMovimento] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const rolagem = useRef({ irPara: (a) => document.querySelector(a)?.scrollIntoView(), pausar() {}, voltar() {} })
  const [folha, setFolha] = useState(null)
  const [rolou, setRolou] = useState(false)

  useEffect(() => {
    const r = iniciarRolagem({ semMovimento })
    rolagem.current = r
    const aoRolar = () => setRolou(window.scrollY > 20)
    window.addEventListener('scroll', aoRolar, { passive: true })
    return () => { r.destruir(); window.removeEventListener('scroll', aoRolar) }
  }, [semMovimento])

  const irPara = (alvo) => rolagem.current.irPara(alvo)
  const clique = (href) => (e) => { e.preventDefault(); irPara(href) }
  const abrir = useCallback((projeto, demo) => { rolagem.current.pausar(); setFolha({ projeto, demo }) }, [])
  const fechar = useCallback(() => { rolagem.current.voltar(); setFolha(null) }, [])

  return (
    <>
      <a className="pular" href="#projetos">Pular para os projetos</a>
      <nav className={`nav${rolou ? ' nav-rolou' : ''}`} aria-label="Principal">
        <a href="#topo" className="nav-marca" onClick={clique('#topo')}>{pessoa.curto}</a>
        <ul>{LINKS.map(([h, n]) => <li key={h}><a href={h} onClick={clique(h)}>{n}</a></li>)}</ul>
        <a className="botao botao-pequeno" href={pessoa.curriculo} download>Currículo</a>
      </nav>
      <main>
        <Abertura irPara={irPara} animar={!semMovimento} />
        <Projetos abrir={abrir} />
        <Sobre />
        <Ferramentas />
        <Experiencia />
        <Contato />
      </main>
      <Folha aberta={folha} fechar={fechar} />
    </>
  )
}
