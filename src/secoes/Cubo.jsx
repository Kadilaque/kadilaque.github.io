import { useEffect, useRef, useState } from 'react'

// Cubo preto em 3D (WebGL), girando devagar, com as arestas em grafite.
// three.js só é baixado depois que a página aparece. Sem WebGL: um cubo desenhado em SVG.
export default function Cubo({ animar = true }) {
  const caixa = useRef(null)
  const [falhou, setFalhou] = useState(false)

  useEffect(() => {
    let parar = () => {}
    let vivo = true
    import('three').then((THREE) => {
      if (!vivo) return
      const el = caixa.current
      let renderer
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
      } catch { setFalhou(true); return }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
      el.appendChild(renderer.domElement)

      const cena = new THREE.Scene()
      const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50)
      camera.position.set(0, 0, 7.2)

      const geo = new THREE.BoxGeometry(2, 2, 2)
      const corpo = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 0.32, metalness: 0.75 }))
      const arestas = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: 0x4a5055 }))
      const cubo = new THREE.Group()
      cubo.add(corpo, arestas)
      cubo.rotation.set(0.55, 0.75, 0)
      cena.add(cubo)

      // luz fraca: só o suficiente pra separar as faces do preto do fundo
      cena.add(new THREE.AmbientLight(0xffffff, 0.15))
      const luz = new THREE.DirectionalLight(0xffffff, 1.4); luz.position.set(-3, 4, 5); cena.add(luz)
      const contra = new THREE.DirectionalLight(0x9281f7, 0.5); contra.position.set(4, -2, -3); cena.add(contra)

      const ajustar = () => {
        const w = el.clientWidth, h = el.clientHeight
        renderer.setSize(w, h, false)
        camera.aspect = w / h
        camera.updateProjectionMatrix()
      }
      const ro = new ResizeObserver(ajustar); ro.observe(el); ajustar()

      const mouse = { x: 0, y: 0, ax: 0, ay: 0 }
      const mover = (e) => { mouse.ax = (e.clientX / window.innerWidth - 0.5) * 2; mouse.ay = (e.clientY / window.innerHeight - 0.5) * 2 }
      window.addEventListener('pointermove', mover, { passive: true })

      let visivel = true
      const io = new IntersectionObserver(([e]) => { visivel = e.isIntersecting }); io.observe(el)

      let raf, ultimo = performance.now()
      const quadro = (agora) => {
        raf = requestAnimationFrame(quadro)
        if (!visivel) return
        const dt = Math.min(0.05, (agora - ultimo) / 1000); ultimo = agora
        mouse.x += (mouse.ax - mouse.x) * dt * 2; mouse.y += (mouse.ay - mouse.y) * dt * 2
        if (animar) cubo.rotation.y += dt * 0.22
        cubo.rotation.x = 0.55 + mouse.y * 0.18
        cubo.position.x = mouse.x * 0.08
        renderer.render(cena, camera)
      }
      if (animar) raf = requestAnimationFrame(quadro)
      else renderer.render(cena, camera)
      el.classList.add('ligado')

      parar = () => {
        cancelAnimationFrame(raf); ro.disconnect(); io.disconnect()
        window.removeEventListener('pointermove', mover)
        geo.dispose(); renderer.dispose(); renderer.domElement.remove()
      }
    }).catch(() => setFalhou(true))
    return () => { vivo = false; parar() }
  }, [animar])

  return (
    <div className="cubo" ref={caixa} aria-hidden="true">
      {falhou && (
        <svg viewBox="0 0 200 200" className="cubo-reserva">
          <path d="M100 20 170 60v80l-70 40-70-40V60z M30 60l70 40 70-40 M100 100v80" fill="#050505" stroke="#4a5055" strokeWidth="1.2" />
        </svg>
      )}
    </div>
  )
}
