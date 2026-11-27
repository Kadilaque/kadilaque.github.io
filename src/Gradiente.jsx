import { useEffect, useRef } from 'react'

// Degradê líquido roxo/azul desenhado direto na placa de vídeo (WebGL puro, sem biblioteca).
// Reage de leve ao mouse. Sem WebGL ou com "reduzir movimento": fica o degradê em CSS por baixo.

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uT;
uniform vec2 uMouse;

void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / min(uRes.x, uRes.y) * 2.2;
  float t = uT * 0.22;
  p += (uMouse - 0.5) * 0.6;

  // dobras em camadas: cada uma entorta a anterior, como um tecido escorrendo
  for (int i = 1; i < 7; i++) {
    float fi = float(i);
    p.x += 0.55 / fi * sin(fi * 1.6 * p.y + t + 0.6 * fi);
    p.y += 0.45 / fi * cos(fi * 1.3 * p.x - t * 0.8 + 1.1 * fi);
  }
  float v = sin(p.x * 1.3 + p.y * 0.9);          // faixas -1..1
  float w = sin(p.x * 0.7 - p.y * 1.2 + 1.7);    // segunda família de faixas

  vec3 noite = vec3(0.03, 0.02, 0.10);
  vec3 roxo  = vec3(0.40, 0.16, 0.92);
  vec3 azul  = vec3(0.14, 0.40, 1.00);
  vec3 ciano = vec3(0.42, 0.72, 1.00);
  vec3 lilas = vec3(0.86, 0.78, 1.00);

  vec3 c = mix(noite, roxo, smoothstep(-0.9, 0.2, v));
  c = mix(c, azul, smoothstep(0.1, 0.95, w) * smoothstep(-0.1, 0.85, v) * 0.85);
  c = mix(c, ciano, pow(smoothstep(0.6, 1.0, w), 2.0) * 0.45);
  // brilho fino na crista de cada faixa: é o que dá cara de seda
  c += lilas * pow(1.0 - abs(v - 0.82), 14.0) * 0.55;
  c += ciano * pow(1.0 - abs(w - 0.9), 18.0) * 0.35;
  c *= 0.82 + 0.28 * smoothstep(1.3, 0.1, length(uv - vec2(0.45, 0.6)));
  gl_FragColor = vec4(c, 1.0);
}
`
export default function Gradiente({ animar = true }) {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: false })
    if (!gl) return

    const compilar = (tipo, src) => {
      const s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s))
      return s
    }
    let prog
    try {
      prog = gl.createProgram()
      gl.attachShader(prog, compilar(gl.VERTEX_SHADER, VERT))
      gl.attachShader(prog, compilar(gl.FRAGMENT_SHADER, FRAG))
      gl.linkProgram(prog)
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog))
    } catch (e) { console.warn('Degradê desligado:', e.message); return }
    gl.useProgram(prog)

    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, 'p')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    const uRes = gl.getUniformLocation(prog, 'uRes')
    const uT = gl.getUniformLocation(prog, 'uT')
    const uMouse = gl.getUniformLocation(prog, 'uMouse')

    // meia resolução: é um degradê, não precisa de nitidez, e o celular agradece
    const escala = 0.5
    const ajustar = () => {
      const w = Math.max(1, Math.round(canvas.clientWidth * escala))
      const h = Math.max(1, Math.round(canvas.clientHeight * escala))
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h }
      gl.viewport(0, 0, w, h)
      gl.uniform2f(uRes, w, h)
    }
    const ro = new ResizeObserver(ajustar)
    ro.observe(canvas)
    ajustar()

    const mouse = { x: 0.5, y: 0.5, ax: 0.5, ay: 0.5 }
    const mover = (e) => {
      const r = canvas.getBoundingClientRect()
      mouse.ax = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width))
      mouse.ay = 1 - Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))
    }
    window.addEventListener('pointermove', mover, { passive: true })

    // só anima quando está na tela
    let visivel = true
    const io = new IntersectionObserver(([e]) => { visivel = e.isIntersecting })
    io.observe(canvas)

    let raf, inicio = performance.now(), ultimo = inicio
    const quadro = (agora) => {
      raf = requestAnimationFrame(quadro)
      if (!visivel) return
      const dt = Math.min(0.1, (agora - ultimo) / 1000); ultimo = agora
      mouse.x += (mouse.ax - mouse.x) * Math.min(1, dt * 2.5)
      mouse.y += (mouse.ay - mouse.y) * Math.min(1, dt * 2.5)
      gl.uniform1f(uT, (agora - inicio) / 1000 + 20)
      gl.uniform2f(uMouse, mouse.x, mouse.y)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    if (animar) raf = requestAnimationFrame(quadro)
    else { gl.uniform1f(uT, 20); gl.uniform2f(uMouse, 0.5, 0.5); gl.drawArrays(gl.TRIANGLES, 0, 3) }
    canvas.classList.add('ligado')

    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect()
      window.removeEventListener('pointermove', mover)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    }
  }, [animar])

  return <canvas ref={ref} className="gradiente" aria-hidden="true" />
}
