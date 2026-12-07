import { useCallback, useEffect, useRef, useState } from 'react'
import Constelacao from './secoes/Constelacao.jsx'
import Entrada from './secoes/Entrada.jsx'
import { Banner, Apresentacao } from './secoes/Abertura.jsx'
import { Cisne, Consultorio } from './secoes/Projetos.jsx'
import { Sobre, Ferramentas, Experiencia } from './secoes/Sobre.jsx'
import Contato from './secoes/Contato.jsx'
import Folha from './secoes/Folha.jsx'
import { pessoa } from './conteudo.js'
import { cena } from './cena.js'
import { iniciarPalco } from './palco.js'

const LINKS = [['#cisne', 'Projetos'], ['#sobre', 'Sobre'], ['#contato', 'Contato']]

export default function App() {
  const [semMovimento] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [entrando, setEntrando] = useState(!semMovimento)
  const palco = useRef({ irPara: (a) => document.querySelector(a)?.scrollIntoView(), travar() {}, soltar() {} })
  const [folha, setFolha] = useState(null)

  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)
    if (semMovimento) cena.montar = 1
    const p = iniciarPalco({ semMovimento })
    palco.current = p
    if (!semMovimento) p.travar()
    return () => p.destruir()
  }, [semMovimento])

  const terminouEntrada = useCallback(() => { palco.current.soltar(); setEntrando(false) }, [])
  const irPara = (alvo) => palco.current.irPara(alvo)
  const clique = (href) => (e) => { e.preventDefault(); irPara(href) }
  const abrir = useCallback((projeto, demo) => { palco.current.travar(); setFolha({ projeto, demo }) }, [])
  const fechar = useCallback(() => { palco.current.soltar(); setFolha(null) }, [])

  return (
    <div className={`palco${entrando ? ' entrando' : ''}`}>
      <Constelacao animar={!semMovimento} />
      {!semMovimento && <Entrada aoTerminar={terminouEntrada} />}
      <a className="pular" href="#cisne">Pular para os projetos</a>
      <nav className="nav" aria-label="Principal">
        <a href="#topo" className="nav-marca" onClick={clique('#topo')}>{pessoa.curto}</a>
        <ul>{LINKS.map(([h, n]) => <li key={h}><a href={h} onClick={clique(h)}>{n}</a></li>)}</ul>
      </nav>
      <main>
        <Banner irPara={irPara} />
        <Apresentacao irPara={irPara} />
        <Cisne abrir={abrir} />
        <Consultorio abrir={abrir} />
        <Sobre animar={!semMovimento} />
        <Ferramentas />
        <Experiencia />
        <Contato />
      </main>
      <Folha aberta={folha} fechar={fechar} />
    </div>
  )
}
