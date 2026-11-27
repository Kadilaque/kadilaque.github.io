import { useCallback, useEffect, useRef, useState } from 'react'
import Abertura from './secoes/Abertura.jsx'
import Projeto from './secoes/Projeto.jsx'
import Folha from './secoes/Folha.jsx'
import Sobre from './secoes/Sobre.jsx'
import BarraFixa from './secoes/BarraFixa.jsx'
import Tema from './secoes/Tema.jsx'
import { cisne, landing } from './conteudo.js'
import { iniciarRolagem } from './rolagem.js'

const ITENS = [
  [cisne.id, cisne.menu],
  [landing.id, landing.menu],
  ['sobre', 'Sobre'],
]

export default function App() {
  const [semMovimento] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const rolagem = useRef({ irPara: (a) => document.querySelector(a)?.scrollIntoView(), pausar() {}, voltar() {} })
  const [folha, setFolha] = useState(null)

  useEffect(() => {
    const r = iniciarRolagem({ semMovimento })
    rolagem.current = r
    return () => r.destruir()
  }, [semMovimento])

  const irPara = (alvo) => rolagem.current.irPara(alvo)
  const abrir = useCallback((projeto, demo) => { rolagem.current.pausar(); setFolha({ projeto, demo }) }, [])
  const fechar = useCallback(() => { rolagem.current.voltar(); setFolha(null) }, [])

  return (
    <>
      <a className="pular" href="#cisne">Pular para os projetos</a>
      <Tema />
      <main>
        <Abertura irPara={irPara} />
        <Projeto dados={cisne} abrir={abrir} />
        <Projeto dados={landing} abrir={abrir} />
        <Sobre />
      </main>
      <BarraFixa itens={ITENS} irPara={irPara} />
      <Folha aberta={folha} fechar={fechar} />
    </>
  )
}
