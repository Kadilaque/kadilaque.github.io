import { useEffect, useRef } from 'react'
import { gerarNuvem } from '../nuvem.js'
import { cena } from '../cena.js'

// Constelação de triângulos coloridos (WebGL). Fica atrás da página inteira.
const VERT = /* glsl */ `
uniform float uT, uMontar, uPixel, uTam, uForca, uZ;
uniform vec2 uMouse;
attribute vec3 aInicio, aCor;
attribute float aTam, aFase;
varying vec3 vCor; varying float vRot, vBrilho;
void main() {
  float m = clamp(uMontar * 1.5 - aFase * 0.5, 0.0, 1.0);
  m = 1.0 - pow(1.0 - m, 3.0);
  vec3 p = mix(aInicio, position, m);
  // a nuvem respira
  p += normalize(position + 0.0001) * 0.07 * sin(uT * 0.7 + aFase * 6.2831 + position.y * 2.2);
  p += vec3(sin(uT * 0.3 + aFase * 40.0), cos(uT * 0.25 + aFase * 30.0), 0.0) * 0.03;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  // o mouse empurra (no plano da tela)
  vec4 clip = projectionMatrix * mv;
  vec2 ndc = clip.xy / clip.w;
  vec2 d = ndc - uMouse;
  float f = uForca * smoothstep(0.32, 0.0, length(d));
  mv.xy += normalize(d + 0.0001) * f * 0.45;
  gl_Position = projectionMatrix * mv;
  vCor = aCor;
  vRot = aFase * 6.2831 + uT * (aFase - 0.5) * 0.8;
  vBrilho = 0.55 + 0.45 * sin(uT * 1.4 + aFase * 23.0);
  gl_PointSize = uTam * aTam * uPixel * (uZ / -mv.z);
}`

const FRAG = /* glsl */ `
uniform float uOpac;
varying vec3 vCor; varying float vRot, vBrilho;
// distância até um triângulo equilátero (contorno)
float tri(vec2 p, float r) {
  const float k = 1.7320508;
  p.x = abs(p.x) - r; p.y = p.y + r / k;
  if (p.x + k * p.y > 0.0) p = vec2(p.x - k * p.y, -k * p.x - p.y) / 2.0;
  p.x -= clamp(p.x, -2.0 * r, 0.0);
  return -length(p) * sign(p.y);
}
void main() {
  vec2 q = gl_PointCoord - 0.5;
  float c = cos(vRot), s = sin(vRot);
  q = mat2(c, -s, s, c) * q;
  float d = tri(q, 0.3);
  float a = 1.0 - smoothstep(0.035, 0.075, abs(d));
  if (a < 0.01) discard;
  gl_FragColor = vec4(vCor * (0.75 + 0.5 * vBrilho), a * uOpac * vBrilho * 0.58);
}`

export default function Constelacao({ animar = true }) {
  const caixa = useRef(null)

  useEffect(() => {
    let vivo = true, parar = () => {}
    const el = caixa.current
    import('three').then((THREE) => {
      if (!vivo) return
      let renderer
      try { renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true }) } catch { return }
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      renderer.setPixelRatio(dpr)
      el.appendChild(renderer.domElement)

      const celular = window.innerWidth < 760
      const n = celular ? 1700 : 3800
      const nv = gerarNuvem(n, 9)
      const inicio = new Float32Array(n * 3)
      for (let i = 0; i < n; i++) { // de onde cada triângulo vem na entrada: longe, em volta
        const a = Math.random() * Math.PI * 2, r = 6 + Math.random() * 6
        inicio[i * 3] = Math.cos(a) * r; inicio[i * 3 + 1] = Math.sin(a) * r * 0.7; inicio[i * 3 + 2] = -3 + Math.random() * 4
      }
      const geo = new THREE.BufferGeometry()
      geo.setAttribute('position', new THREE.BufferAttribute(nv.pos, 3))
      geo.setAttribute('aInicio', new THREE.BufferAttribute(inicio, 3))
      geo.setAttribute('aCor', new THREE.BufferAttribute(nv.cor, 3))
      geo.setAttribute('aTam', new THREE.BufferAttribute(nv.tam, 1))
      geo.setAttribute('aFase', new THREE.BufferAttribute(nv.fase, 1))
      const mat = new THREE.ShaderMaterial({
        vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        uniforms: { uT: { value: 0 }, uMontar: { value: 0 }, uPixel: { value: dpr }, uZ: { value: 6 }, uTam: { value: 13 }, uForca: { value: 0 }, uMouse: { value: new THREE.Vector2(9, 9) }, uOpac: { value: 1 } },
      })
      const pontos = new THREE.Points(geo, mat)
      pontos.frustumCulled = false
      const grupo = new THREE.Group(); grupo.add(pontos)
      const scene = new THREE.Scene(); scene.add(grupo)
      const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 60); camera.position.z = 5.4

      const ajustar = () => {
        const w = el.clientWidth, h = el.clientHeight
        renderer.setSize(w, h, false); camera.aspect = w / h
        // tela estreita (celular): afasta a câmera pra nuvem caber de lado a lado
        camera.position.z = Math.max(5.4, 3.9 / camera.aspect)
        camera.updateProjectionMatrix()
        mat.uniforms.uZ.value = camera.position.z + 0.6
        mat.uniforms.uPixel.value = dpr * Math.min(1.25, Math.max(0.6, h / 900))
      }
      window.addEventListener('resize', ajustar); ajustar()

      let raf, ultimo = performance.now(), t = 0, forca = 0
      const mx = { x: 9, y: 9 }
      const quadro = (agora) => {
        raf = requestAnimationFrame(quadro)
        const dt = Math.min(0.05, (agora - ultimo) / 1000); ultimo = agora
        if (animar) t += dt
        const r = cena.rolagem
        const alvoX = cena.mouse.ativo ? cena.mouse.x : 9, alvoY = cena.mouse.ativo ? cena.mouse.y : 9
        if (Math.abs(mx.x - alvoX) > 3) { mx.x = alvoX; mx.y = alvoY } else { mx.x += (alvoX - mx.x) * dt * 6; mx.y += (alvoY - mx.y) * dt * 6 }
        forca += ((cena.mouse.ativo ? 1 : 0) - forca) * dt * 4
        mat.uniforms.uT.value = t
        mat.uniforms.uMontar.value = cena.montar
        mat.uniforms.uMouse.value.set(mx.x, mx.y)
        mat.uniforms.uForca.value = forca * (1 - r * 0.6)
        // no celular o texto ocupa a tela toda: a nuvem quase some atrás dele
        mat.uniforms.uOpac.value = 1 - r * (celular ? 0.86 : 0.7)
        // girando devagar; ao rolar, a nuvem se afasta pro canto e diminui
        grupo.rotation.y = t * 0.05 + mx.x * 0.15 * forca
        grupo.rotation.x = Math.sin(t * 0.1) * 0.1
        grupo.position.set(r * (celular ? 0 : 2.4), r * (celular ? 2.2 : 1.2), -r * 1.5)
        renderer.render(scene, camera)
      }
      raf = requestAnimationFrame(quadro)
      parar = () => { cancelAnimationFrame(raf); window.removeEventListener('resize', ajustar); geo.dispose(); mat.dispose(); renderer.dispose(); renderer.domElement.remove() }
    }).catch(() => {})
    return () => { vivo = false; parar() }
  }, [animar])

  return <div className="constelacao" ref={caixa} aria-hidden="true" />
}
