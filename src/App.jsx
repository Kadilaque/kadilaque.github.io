import { useCallback, useEffect, useRef, useState } from 'react'
import Abertura from './secoes/Abertura.jsx'
import { Cisne, Consultorio } from './secoes/Projetos.jsx'
import { Sobre, Ferramentas, Experiencia } from './secoes/Sobre.jsx'
import Contato from './secoes/Contato.jsx'
import Folha from './secoes/Folha.jsx'
import Editor from './secoes/Editor.jsx'
import { pessoa } from './conteudo.js'
import { iniciarMotor } from './motor.js'

const LINKS = [['#cisne', 'Projetos'], ['#sobre', 'Sobre'], ['#contato', 'Contato']]

export default function App() {
  const [semMovimento] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const motor = useRef({ irPara: (a) => document.querySelector(a)?.scrollIntoView(), pausar() {}, voltar() {}, compilarTudo() {} })
  const [folha, setFolha] = useState(null)
  const [editorAberto, setEditorAberto] = useState(true)

  useEffect(() => {
    const m = iniciarMotor({ semMovimento })
    motor.current = m
    return () => m.destruir()
  }, [semMovimento])

  const irPara = (alvo) => motor.current.irPara(alvo)
  const clique = (href) => (e) => { e.preventDefault(); irPara(href) }
  const abrir = useCallback((projeto, demo) => { motor.current.pausar(); setFolha({ projeto, demo }) }, [])
  const fechar = useCallback(() => { motor.current.voltar(); setFolha(null) }, [])

  return (
    <div className={`palco${editorAberto ? '' : ' palco-cheio'}`}>
      <a className="pular" href="#cisne">Pular para os projetos</a>
      <Editor compilarTudo={() => motor.current.compilarTudo()} aberto={editorAberto} setAberto={setEditorAberto} />
      <nav className="nav" aria-label="Principal">
        <a href="#topo" className="nav-marca" onClick={clique('#topo')}>{pessoa.curto}</a>
        <ul>{LINKS.map(([h, n]) => <li key={h}><a href={h} onClick={clique(h)}>{n}</a></li>)}</ul>
      </nav>
      <main>
        <Abertura irPara={irPara} animar={!semMovimento} />
        <Cisne abrir={abrir} />
        <Consultorio abrir={abrir} />
        <Sobre />
        <Ferramentas />
        <Experiencia />
        <Contato />
      </main>
      <Folha aberta={folha} fechar={fechar} />
    </div>
  )
}
