// Shader dos pontos: mistura a forma "de" com a forma "para", empurra os pontos perto do mouse
// e desenha cada ponto como um brilho redondo e suave.

export const vertex = /* glsl */ `
uniform float uMix;
uniform float uTempo;
uniform vec2  uMouse;
uniform float uForcaMouse;
uniform float uRaio;
uniform vec4  uDe;      // x, y, escala, rotY
uniform vec4  uPara;
uniform float uInclDe;  // rotação em X (inclinação)
uniform float uInclPara;
uniform float uDesenho; // 0..1: quanto da linha já foi desenhada
uniform float uPesoLinha;
uniform float uTamanho;
uniform float uPixelRatio;

attribute vec3 aFrom;
attribute vec3 aTo;
attribute float aLuzDe;
attribute float aLuzPara;
attribute float aOrdem;
attribute float aSemente;

varying float vLuz;
varying float vCor;
varying float vVisivel;

vec3 girar(vec3 p, float ry, float rx) {
  float c = cos(ry), s = sin(ry);
  p = vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z);
  c = cos(rx); s = sin(rx);
  return vec3(p.x, c * p.y - s * p.z, s * p.y + c * p.z);
}

void main() {
  // cada ponto sai num momento um pouco diferente: a troca fica orgânica, não "em bloco"
  float m = clamp(uMix * 1.5 - aSemente * 0.5, 0.0, 1.0);
  m = m * m * (3.0 - 2.0 * m);

  vec3 a = girar(aFrom, uDe.w, uInclDe) * uDe.z + vec3(uDe.xy, 0.0);
  vec3 b = girar(aTo, uPara.w, uInclPara) * uPara.z + vec3(uPara.xy, 0.0);
  vec3 pos = mix(a, b, m);

  // no meio da viagem os pontos se espalham num redemoinho leve
  float meio = sin(m * 3.14159);
  float ang = aSemente * 6.2831 + uTempo * 0.3;
  pos += vec3(cos(ang), sin(ang * 1.3), sin(ang)) * meio * 0.45 * (0.4 + aSemente);

  // respiração: nunca fica totalmente parado
  pos += vec3(sin(uTempo * 0.6 + aSemente * 40.0), cos(uTempo * 0.45 + aSemente * 31.0), 0.0) * 0.012;

  // mouse empurra
  vec2 d = pos.xy - uMouse;
  float dist = length(d);
  float f = uForcaMouse * smoothstep(uRaio, 0.0, dist);
  pos.xy += (d / max(dist, 0.0001)) * f * 0.32;

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mv;

  vLuz = mix(aLuzDe, aLuzPara, m);
  vCor = clamp(mix(aFrom.x, aTo.x, m) * 0.35 - mix(aFrom.y, aTo.y, m) * 0.25 + 0.5 + (aSemente - 0.5) * 0.25, 0.0, 1.0);

  // linha do tempo: só aparece o trecho já "desenhado"
  float desenhado = smoothstep(uDesenho + 0.02, uDesenho - 0.02, aOrdem);
  vVisivel = mix(1.0, desenhado, uPesoLinha);

  gl_PointSize = uTamanho * uPixelRatio * (0.55 + 0.9 * vLuz) * (6.0 / -mv.z) * (1.0 + meio * 0.6);
}
`

export const fragment = /* glsl */ `
uniform vec3 uCorA;
uniform vec3 uCorB;
uniform float uOpacidade;
varying float vLuz;
varying float vCor;
varying float vVisivel;

void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  float a = pow(1.0 - d * 2.0, 1.6);
  vec3 cor = mix(uCorA, uCorB, vCor) * (0.55 + 0.75 * vLuz);
  gl_FragColor = vec4(cor, a * uOpacidade * (0.45 + 0.55 * vLuz) * vVisivel);
}
`
