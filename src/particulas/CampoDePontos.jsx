import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { vertex, fragment } from './shader.js'
import { SEQUENCIA, etapa, posicaoDaEtapa, CELULAR } from './sequencia.js'
import { estado } from '../estado.js'

const ROXO = new THREE.Color('#8b5cf6')
const AZUL = new THREE.Color('#60a5fa')

// giro de cada forma ao longo do tempo: [rotY, inclinação]
function giro(nome, tempo, mx, my) {
  switch (nome) {
    case 'rosto': return [mx * 0.35, -my * 0.15]
    case 'cisne': return [Math.sin(tempo * 0.4) * 0.3, 0]
    case 'caixa': return [tempo * 0.35, 0.42]
    case 'molecula': return [tempo * 0.25, 0.25]
    default: return [0, 0]
  }
}

/**
 * formas: lista na ordem de SEQUENCIA, cada uma { pos: Float32Array(n*3), luz: Float32Array(n) }
 * ordem: Float32Array(n) da linha do tempo (pra ela se desenhar)
 */
export default function CampoDePontos({ formas, ordem, n }) {
  const { viewport, size } = useThree()
  const atual = useRef({ de: -1, para: -1 })
  const mouse = useRef({ x: 9, y: 9, forca: 0, rx: 0, ry: 0 })

  const geometria = useMemo(() => {
    const g = new THREE.BufferGeometry()
    const semente = new Float32Array(n)
    for (let i = 0; i < n; i++) semente[i] = Math.random()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(formas[0].pos), 3))
    g.setAttribute('aFrom', new THREE.BufferAttribute(new Float32Array(n * 3), 3))
    g.setAttribute('aTo', new THREE.BufferAttribute(new Float32Array(n * 3), 3))
    g.setAttribute('aLuzDe', new THREE.BufferAttribute(new Float32Array(n), 1))
    g.setAttribute('aLuzPara', new THREE.BufferAttribute(new Float32Array(n), 1))
    g.setAttribute('aOrdem', new THREE.BufferAttribute(ordem, 1))
    g.setAttribute('aSemente', new THREE.BufferAttribute(semente, 1))
    return g
  }, [formas, ordem, n])

  const material = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uMix: { value: 0 }, uTempo: { value: 0 },
      uMouse: { value: new THREE.Vector2(99, 99) }, uForcaMouse: { value: 0 }, uRaio: { value: 0.9 },
      uDe: { value: new THREE.Vector4() }, uPara: { value: new THREE.Vector4() },
      uInclDe: { value: 0 }, uInclPara: { value: 0 },
      uDesenho: { value: 0 }, uPesoLinha: { value: 0 },
      uTamanho: { value: 2.2 }, uPixelRatio: { value: 1 },
      uCorA: { value: ROXO }, uCorB: { value: AZUL }, uOpacidade: { value: 0.9 },
    },
  }), [])

  useFrame((state, dt) => {
    const u = material.uniforms
    const tempo = state.clock.elapsedTime
    const { de, para, t } = etapa(estado.p)

    if (de !== atual.current.de || para !== atual.current.para) {
      const a = geometria.attributes
      a.aFrom.array.set(formas[de].pos); a.aFrom.needsUpdate = true
      a.aTo.array.set(formas[para].pos); a.aTo.needsUpdate = true
      a.aLuzDe.array.set(formas[de].luz); a.aLuzDe.needsUpdate = true
      a.aLuzPara.array.set(formas[para].luz); a.aLuzPara.needsUpdate = true
      atual.current = { de, para }
    }

    const hw = viewport.width / 2, hh = viewport.height / 2
    const k = Math.min(1, dt * 6)
    const m = mouse.current
    const alvoX = estado.mouse.ativo ? estado.mouse.x * hw : 99
    const alvoY = estado.mouse.ativo ? estado.mouse.y * hh : 99
    // não deixa o "empurrão" atravessar a tela quando o mouse entra
    if (Math.abs(m.x - alvoX) > 50) { m.x = alvoX; m.y = alvoY } else { m.x += (alvoX - m.x) * k; m.y += (alvoY - m.y) * k }
    m.forca += ((estado.mouse.ativo ? 1 : 0) - m.forca) * k
    m.rx += ((estado.mouse.ativo ? estado.mouse.x : 0) - m.rx) * dt * 2
    m.ry += ((estado.mouse.ativo ? estado.mouse.y : 0) - m.ry) * dt * 2

    const cfg = (i, vec) => {
      const c = posicaoDaEtapa(i, size.width, size.height)
      const emPe = size.width < CELULAR || size.height > size.width
      const base = emPe ? Math.min(hh, hw * 1.25) : hh
      const esc = c.largura ? (c.escala * hw) / 1.1 : c.escala * base
      const [ry, rx] = giro(SEQUENCIA[i], tempo, m.rx, m.ry)
      vec.set(c.x * hw, c.y * hh, esc, ry)
      return rx
    }
    u.uInclDe.value = cfg(de, u.uDe.value)
    u.uInclPara.value = cfg(para, u.uPara.value)
    u.uMix.value = t
    u.uTempo.value = tempo
    u.uMouse.value.set(m.x, m.y)
    u.uForcaMouse.value = m.forca
    u.uRaio.value = Math.min(hw, hh) * 0.24
    u.uPesoLinha.value = SEQUENCIA[para] === 'linha' ? t : SEQUENCIA[de] === 'linha' ? 1 - t : 0
    u.uDesenho.value = estado.desenho
    u.uPixelRatio.value = state.gl.getPixelRatio()
    const celular = size.width < CELULAR || size.height > size.width
    u.uTamanho.value = celular ? 3.2 : 3.1
    u.uOpacidade.value = celular ? 0.6 : 1
  })

  return <points geometry={geometria} material={material} frustumCulled={false} />
}
