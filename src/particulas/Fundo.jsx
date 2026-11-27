import { useMemo } from 'react'
import { Canvas } from '@react-three/fiber'
import CampoDePontos from './CampoDePontos.jsx'
import { SEQUENCIA, CELULAR } from './sequencia.js'
import { caixa, molecula, linha, decodificar } from './formas.js'
import rostoJson from './formas/rosto.json'
import cisneJson from './formas/cisne.json'

// Carregado sob demanda (lazy) pelo App: three.js e os pontos não atrasam o texto aparecer.
export default function Fundo() {
  const n = typeof window !== 'undefined' && window.innerWidth < CELULAR ? 6000 : 16000

  const { formas, ordem } = useMemo(() => {
    const l = linha(n)
    const porNome = {
      rosto: decodificar(rostoJson, n),
      cisne: decodificar(cisneJson, n),
      caixa: caixa(n),
      molecula: molecula(n),
      linha: l,
    }
    return { formas: SEQUENCIA.map((nome) => porNome[nome]), ordem: l.ordem }
  }, [n])

  return (
    <div className="fundo" aria-hidden="true">
      <Canvas
        camera={{ position: [0, 0, 6], fov: 40 }}
        dpr={[1, 2]}
        gl={{ antialias: false, alpha: true, powerPreference: 'high-performance' }}
      >
        <CampoDePontos formas={formas} ordem={ordem} n={n} />
      </Canvas>
    </div>
  )
}
