import { useEffect, useRef } from 'react'
import { aoCompilar } from '../motor.js'

// Esfera de vidro iridescente (WebGL, three.js carregado sob demanda).
// Nasce quando o topo termina de ser "programado". Sem WebGL: um círculo em degradê no CSS.

const VERT = /* glsl */ `
uniform float uT; uniform float uForca; uniform vec2 uMouse;
varying vec3 vN; varying vec3 vV; varying float vD;
float onda(vec3 p, float t) {
  return sin(p.x * 2.1 + t) * sin(p.y * 2.4 + t * 1.3) * sin(p.z * 1.9 + t * 0.8)
       + 0.5 * sin(p.x * 4.3 - t * 1.1) * sin(p.z * 3.7 + t * 0.6);
}
void main() {
  vec3 p = position;
  float d = onda(normalize(p) * 1.6 + vec3(uMouse * 0.6, 0.0), uT * 0.6) * (0.10 + 0.08 * uForca);
  p += normal * d;
  vD = d;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vN = normalize(normalMatrix * normal);
  vV = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}`

const FRAG = /* glsl */ `
uniform float uT;
varying vec3 vN; varying vec3 vV; varying float vD;
void main() {
  vec3 n = normalize(vN), v = normalize(vV);
  float f = pow(1.0 - max(dot(n, v), 0.0), 2.2);           // borda (fresnel)
  float h = dot(n, vec3(0.35, 0.75, 0.2)) * 1.4 + f * 2.2 + vD * 5.0 + uT * 0.05;
  vec3 roxo = vec3(0.55, 0.36, 0.98), azul = vec3(0.24, 0.55, 1.0), rosa = vec3(0.96, 0.45, 0.75);
  vec3 c = mix(roxo, azul, 0.5 + 0.5 * sin(h * 3.1));
  c = mix(c, rosa, smoothstep(0.55, 1.0, 0.5 + 0.5 * sin(h * 2.3 + 1.7)));
  vec3 arco = 0.5 + 0.5 * cos(6.2831 * (h + vec3(0.0, 0.33, 0.67)));
  c = mix(c, arco, 0.22);
  vec3 l = normalize(vec3(-0.5, 0.8, 0.6));
  float brilho = pow(max(dot(reflect(-l, n), v), 0.0), 40.0);
  vec3 cor = c * (0.18 + 1.05 * f) + vec3(1.0) * brilho * 0.9 + c * 0.12;
  gl_FragColor = vec4(cor, 0.55 + 0.45 * f);
}`

export default function Esfera({ animar = true }) {
  const caixa = useRef(null)

  useEffect(() => {
    let vivo = true, parar = () => {}
    const el = caixa.current
    import('three').then((THREE) => {
      if (!vivo) return
      let renderer
      try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }) } catch { el.classList.add('esfera-reserva'); return }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
      el.appendChild(renderer.domElement)
      const cena = new THREE.Scene()
      const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50)
      camera.position.z = 6
      const geo = new THREE.IcosahedronGeometry(1.55, 48)
      const mat = new THREE.ShaderMaterial({
        vertexShader: VERT, fragmentShader: FRAG, transparent: true,
        uniforms: { uT: { value: 0 }, uForca: { value: 0 }, uMouse: { value: new THREE.Vector2() } },
      })
      const bola = new THREE.Mesh(geo, mat)
      bola.scale.setScalar(0.001)
      cena.add(bola)

      const ajustar = () => { const w = el.clientWidth, h = el.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix() }
      const ro = new ResizeObserver(ajustar); ro.observe(el); ajustar()

      const m = { x: 0, y: 0, ax: 0, ay: 0, forca: 0, af: 0 }
      const mover = (e) => {
        const r = el.getBoundingClientRect()
        m.ax = ((e.clientX - r.left) / r.width - 0.5) * 2; m.ay = -((e.clientY - r.top) / r.height - 0.5) * 2
        m.af = Math.max(0, 1 - Math.hypot(m.ax, m.ay) / 1.6)
      }
      window.addEventListener('pointermove', mover, { passive: true })

      // nasce quando o topo.jsx termina de ser digitado
      let alvoEscala = 0
      const sair = aoCompilar((e) => { if (e.progresso[0] >= 1) alvoEscala = 1 })

      let visivel = true
      const io = new IntersectionObserver(([e]) => { visivel = e.isIntersecting }); io.observe(el)
      let raf, ultimo = performance.now(), t = 0
      const quadro = (agora) => {
        raf = requestAnimationFrame(quadro)
        if (!visivel) return
        const dt = Math.min(0.05, (agora - ultimo) / 1000); ultimo = agora
        t += animar ? dt : 0
        m.x += (m.ax - m.x) * dt * 3; m.y += (m.ay - m.y) * dt * 3; m.forca += (m.af - m.forca) * dt * 2.5
        const s = bola.scale.x + (alvoEscala - bola.scale.x) * Math.min(1, dt * 2.2)
        bola.scale.setScalar(Math.max(0.001, s))
        bola.rotation.y = t * 0.15 + m.x * 0.35
        bola.rotation.x = -m.y * 0.25
        mat.uniforms.uT.value = t
        mat.uniforms.uForca.value = m.forca
        mat.uniforms.uMouse.value.set(m.x, m.y)
        renderer.render(cena, camera)
      }
      raf = requestAnimationFrame(quadro)
      el.classList.add('ligado')
      parar = () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); sair(); window.removeEventListener('pointermove', mover); geo.dispose(); mat.dispose(); renderer.dispose(); renderer.domElement.remove() }
    }).catch(() => el.classList.add('esfera-reserva'))
    return () => { vivo = false; parar() }
  }, [animar])

  return (
    <div className="esfera" ref={caixa} aria-hidden="true">
      <svg className="aneis" viewBox="0 0 400 400"><circle cx="200" cy="200" r="150" /><circle cx="200" cy="200" r="178" /><circle cx="200" cy="200" r="199" /></svg>
    </div>
  )
}
