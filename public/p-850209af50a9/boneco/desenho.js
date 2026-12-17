// Desenho do boneco: cfg (o que se grava) → SVG. Porta o teste aprovado (_teste-boneco/index.html).
// Precisa de: window.DiceBear (vendor/dicebear.js), window.AVATAAARS_DEF (vendor/avataaars.js), window.BonecoLoja (catalogo.js).
// No Node, os mesmos três ficam em globalThis. Testes: boneco/desenho.test.js
(function(raiz){
'use strict';
const {Style,Avatar}=raiz.DiceBear,BL=raiz.BonecoLoja;
const def=JSON.parse(JSON.stringify(raiz.AVATAAARS_DEF));
// tira os ombros e a roupa do DiceBear: fica só cabeça + pescoço (o corpo é nosso)
def.canvas.elements[0].attributes.d='M140 36a56 56 0 0 0-56 56v6.17A12 12 0 0 0 74 110v14a12 12 0 0 0 10.3 11.88 56 56 0 0 0 31.7 44.73V212h48v-31.39a56 56 0 0 0 31.7-44.73A12 12 0 0 0 206 124v-14a12 12 0 0 0-10-11.83V92a56 56 0 0 0-56-56';
const ELS=def.canvas.elements.filter(e=>e.name!=='clothes');
// 3 camadas: rosto / cabelo / (barba + óculos) — assim dá pra cortar só o cabelo embaixo do chapéu
const camada=f=>new Style({...def,canvas:{...def.canvas,elements:ELS.filter(f)}});
const ST_ROSTO=camada(e=>!['top','facialHair','accessories'].includes(e.name));
const ST_CABELO=camada(e=>e.name==='top');
const ST_EXTRA=camada(e=>['facialHair','accessories'].includes(e.name));
const COM_DESENHO=['camiseta','longa','regata','cropped','moletom','sueter'];
const MANGA_LONGA=['longa','moletom','jaqueta','uniforme','social','sueter','puffer','blazer'];
// linha do chapéu: o cabelo acima dela some (fica "dentro" do chapéu)
const CORTE={caido:80,bone:86,boneTras:84,gorro:80,bucket:88,palha:80};
const sombra='rgba(0,0,0,.12)';
// contorno: 'natural' (linha da cor da peça, mais escura), 'fino', 'forte' ou false
const FILTRO={
  natural:'<feMorphology in="SourceGraphic" operator="dilate" radius="1.5" result="d"/><feComponentTransfer in="d" result="o"><feFuncR type="linear" slope=".38"/><feFuncG type="linear" slope=".38"/><feFuncB type="linear" slope=".42"/></feComponentTransfer><feMerge><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge>',
  fino:'<feMorphology in="SourceAlpha" operator="dilate" radius="1.3" result="d"/><feFlood flood-color="#2A2238" flood-opacity=".75"/><feComposite in2="d" operator="in" result="o"/><feMerge><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge>',
  forte:'<feMorphology in="SourceAlpha" operator="dilate" radius="2.4" result="d"/><feFlood flood-color="#1A1528"/><feComposite in2="d" operator="in" result="o"/><feMerge><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge>'
};
let CONTORNO='natural'; // vale só durante um desenhar()
const G=x=>CONTORNO&&x?`<g filter="url(#ct)">${x}</g>`:x;

function cabeca(o){
  const comChapeu=o.chapeu!=='nenhum'&&o.chapeu!=='fone';
  const cabelo=o.cabeloDB||(comChapeu&&['hijab','turban'].includes(o.cabelo)?'shortFlat':o.cabelo);
  const a={seed:o._semente,skinColor:[o.pele],hairColor:[o.cabeloCor],hatColor:[o.chapeuCor.replace('#','')],
    topVariant:[cabelo],topProbability:100,
    eyesVariant:[o.olhos],mouthVariant:[o.boca],eyebrowsVariant:['defaultNatural'],
    accessoriesVariant:[o.oculos==='nenhum'?'round':o.oculos],accessoriesProbability:o.oculos==='nenhum'?0:100,
    facialHairVariant:[o.barba==='nenhuma'?'beardLight':o.barba],facialHairProbability:o.barba==='nenhuma'?0:100,facialHairColor:[o.cabeloCor]};
  // cada camada tem seus próprios ids (o DiceBear repete o id do recorte nas três)
  const svg=(st,t)=>prefixar(new Avatar(st,a).toString().replace('<svg ','<svg x="0" y="0" width="280" height="280" '),t+'-');
  const linha=CORTE[o.chapeu];
  const cab=linha?`<clipPath id="corte${o._id}"><path d="M-60 520 V${linha+46} C30 ${linha+46} 58 ${linha} 84 ${linha} H196 C222 ${linha} 250 ${linha+46} 340 ${linha+46} V520 Z"/></clipPath><g clip-path="url(#corte${o._id})">${G(svg(ST_CABELO,'c'))}</g>`:G(svg(ST_CABELO,'c'));
  return G(svg(ST_ROSTO,'r'))+cab+G(o.oculos!=='nenhum'||o.barba!=='nenhuma'?svg(ST_EXTRA,'x'):'');
}
function tinta(o,peca){const r=o.rar[peca]||'comum';if(r==='lend')return`url(#lend${o._id})`;if(r==='epico')return`url(#epi${o._id})`;if(r==='raro')return (o.neon||{})[peca]||NEON[0];return o.cores[peca];}
const claro=c=>{if(!/^#[0-9a-f]{6}$/i.test(c))return false;const n=parseInt(c.slice(1),16);return(.299*(n>>16)+.587*(n>>8&255)+.114*(n&255))>170;};

// estampa = desenho repetido por cima da cor (funciona até com degradê)
function padrao(id,est,c2){
  const P={
    listras:`<pattern id="${id}" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="7" fill="${c2}"/></pattern>`,
    xadrez:`<pattern id="${id}" width="28" height="28" patternUnits="userSpaceOnUse"><rect width="12" height="28" fill="${c2}" opacity=".4"/><rect width="28" height="12" fill="${c2}" opacity=".4"/><path d="M19 0V28M0 19H28" stroke="${c2}" stroke-width="1.6" opacity=".7"/></pattern>`,
    poa:`<pattern id="${id}" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="5" cy="5" r="3.2" fill="${c2}"/><circle cx="14" cy="14" r="3.2" fill="${c2}"/></pattern>`,
    camuflado:`<pattern id="${id}" width="64" height="64" patternUnits="userSpaceOnUse"><path d="M4 8 Q16 0 26 8 Q30 20 18 22 Q6 24 4 8Z M38 30 Q52 22 60 34 Q58 46 46 44 Q34 42 38 30Z M10 40 Q20 36 24 46 Q20 58 10 54 Q2 48 10 40Z" fill="${c2}" opacity=".55"/><path d="M34 4 Q44 2 46 12 Q40 20 32 14Z M22 28 Q30 26 30 34 Q24 38 20 34Z M46 52 Q56 50 58 60 Q50 64 44 60Z" fill="#000" opacity=".28"/></pattern>`,
    tiedye:`<pattern id="${id}" width="84" height="84" patternUnits="userSpaceOnUse"><circle cx="42" cy="42" r="40" fill="#F15BB5" opacity=".45"/><circle cx="42" cy="42" r="28" fill="#FEE440" opacity=".5"/><circle cx="42" cy="42" r="15" fill="#00BBF9" opacity=".55"/><circle cx="0" cy="0" r="20" fill="#9B5DE5" opacity=".5"/><circle cx="84" cy="84" r="20" fill="#9B5DE5" opacity=".5"/><circle cx="84" cy="0" r="20" fill="#9B5DE5" opacity=".5"/><circle cx="0" cy="84" r="20" fill="#9B5DE5" opacity=".5"/></pattern>`,
    oncinha:`<pattern id="${id}" width="34" height="34" patternUnits="userSpaceOnUse"><path d="M5 8 Q10 2 16 7 Q18 14 11 15 Q4 15 5 8Z M21 22 Q27 17 31 23 Q31 30 25 30 Q19 29 21 22Z" fill="${c2}" opacity=".85"/><path d="M4 7 Q10 0 17 6 M16 9 Q18 15 10 16 M20 21 Q27 15 32 22 M31 26 Q30 31 24 31" stroke="#2B1B10" stroke-width="2.6" fill="none" stroke-linecap="round"/></pattern>`
  };
  return P[est]||'';
}
// troca a cor-marcador pela cor real e, se tiver estampa, põe uma cópia com a estampa logo em cima
function pintar(html,marca,cor,est,id){
  const base=el=>el.replaceAll(marca,cor);
  if(!est||est==='liso')return html.replaceAll(marca,cor);
  const url=`url(#${id})`;
  return html.replace(/<(path|rect|circle|ellipse)\b[^>]*\/>/g,el=>{
    if(!el.includes(marca))return el;
    const copia=el.includes(`fill="${marca}"`)?el.replace(/ stroke(-[a-z]+)?="[^"]*"/g,'').replace(`fill="${marca}"`,`fill="${url}"`):el.replace(`stroke="${marca}"`,`stroke="${url}"`);
    return base(el)+copia.replaceAll(marca,'none');
  });
}
function desenhoPeito(o){
  if(!COM_DESENHO.includes(o.cima)||o.desenho==='nenhum')return'';
  const c=o.rar.cima==='comum'&&claro(o.cores.cima)?'#1F2937':o.rar.cima==='raro'?'#1F2937':'#F8FAFC';
  const fundo=tinta(o,'cima'),y=o.cima==='moletom'?246:o.cima==='cropped'?252:258;
  const D={
    coracao:`<path d="M0 14 C-22 0 -18 -18 -6 -16 C-2 -15 0 -12 0 -10 C0 -12 2 -15 6 -16 C18 -18 22 0 0 14Z" fill="#EF4444"/>`,
    raio:`<path d="M4 -20 L-12 3 H-1 L-5 20 L12 -4 H1 Z" fill="#FACC15" stroke="#1F2937" stroke-width="1.5" stroke-linejoin="round"/>`,
    estrela:`<path d="M0 -19 L5.6 -6 L19 -5.9 L8.8 3.2 L11.8 17 L0 9.6 L-11.8 17 L-8.8 3.2 L-19 -5.9 L-5.6 -6 Z" fill="${c}"/>`,
    carinha:`<circle r="17" fill="#FACC15"/><circle cx="-6" cy="-4" r="2.6" fill="#1F2937"/><circle cx="6" cy="-4" r="2.6" fill="#1F2937"/><path d="M-8 4 Q0 12 8 4" stroke="#1F2937" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    cisne:`<path d="M-18 8 Q-10 19 8 15 Q21 11 18 -2 Q10 7 2 5 Q-3 -3 3 -11 Q6 -18 -1 -19 Q-7 -19 -7 -13 Q-5 -9 -6 -6 Q-10 2 -5 8 Q-11 10 -18 8Z" fill="${c}"/><path d="M-7 -14 L-13 -11 L-7 -10Z" fill="#F59E0B"/>`,
    chama:`<path d="M0 -20 Q14 -6 10 6 Q8 16 0 18 Q-10 16 -11 6 Q-12 -4 -4 -8 Q-2 -2 2 0 Q6 -10 0 -20Z" fill="#F97316"/><path d="M0 2 Q6 8 3 13 Q0 16 -3 13 Q-5 8 0 2Z" fill="#FDE047"/>`,
    arteCisne:`<text y="-29" font-size="11.5" font-family="Impact,'Arial Black',sans-serif" text-anchor="middle" fill="${c}" letter-spacing=".6">CISNE CREW</text><rect x="-30" y="-24" width="60" height="40" fill="#0E3B2C"/><circle cx="16" cy="-14" r="6.5" fill="#D9F99D"/><path d="M-30 6 Q-15 1 0 6 T30 6 V16 H-30Z" fill="#14532D"/><path d="M-30 6 Q-15 1 0 6 T30 6 M-30 11 Q-15 6 0 11 T30 11" stroke="#86EFAC" stroke-width="1.2" fill="none"/><g transform="translate(-6 -4) scale(.8)"><path d="M-18 8 Q-10 19 8 15 Q21 11 18 -2 Q10 7 2 5 Q-3 -3 3 -11 Q6 -18 -1 -19 Q-7 -19 -7 -13 Q-5 -9 -6 -6 Q-10 2 -5 8 Q-11 10 -18 8Z" fill="#F8FAFC"/><path d="M-7 -14 L-13 -11 L-7 -10Z" fill="#F59E0B"/></g><path d="M-30 -24 H30 V16 H-30Z" fill="none" stroke="${c}" stroke-width="1.5"/><text y="29" font-size="9.5" font-family="Impact,'Arial Black',sans-serif" text-anchor="middle" fill="${c}" letter-spacing=".6">PORTARIA 24H</text>`,
    arteEntrega:`<text y="-29" font-size="11.5" font-family="Impact,'Arial Black',sans-serif" text-anchor="middle" fill="${c}" letter-spacing=".6">ENTREGA</text><rect x="-30" y="-24" width="60" height="40" fill="#7C2D12"/><path d="M0 -4 L-30 -24 M0 -4 L30 -24 M0 -4 L-30 16 M0 -4 L30 16 M0 -4 V-24 M0 -4 H-30 M0 -4 H30" stroke="#F59E0B" stroke-width="5" opacity=".45"/><path d="M-11 -6 Q-27 -16 -28 -1 Q-21 1 -11 1Z M11 -6 Q27 -16 28 -1 Q21 1 11 1Z" fill="#F8FAFC"/><path d="M-11 -12 L0 -17 L11 -12 L11 4 L0 9 L-11 4Z" fill="#D6A15E"/><path d="M-11 -12 L0 -7 L11 -12 M0 -7 V9" stroke="#8B5A2B" stroke-width="1.3" fill="none"/><path d="M-5.5 -14.5 L5.5 -9.5" stroke="#F8FAFC" stroke-width="2.2"/><path d="M-26 10 H-16 M-24 13 H-18 M16 10 H26 M18 13 H24" stroke="#FDE68A" stroke-width="1.5"/><text y="29" font-size="10" font-family="Impact,'Arial Black',sans-serif" text-anchor="middle" fill="${c}" letter-spacing=".6">CHEGOU!</text>`,
    arteNoite:`<text y="-29" font-size="11" font-family="Impact,'Arial Black',sans-serif" text-anchor="middle" fill="${c}" letter-spacing=".6">TURNO DA</text><rect x="-30" y="-24" width="60" height="40" fill="#1E1B4B"/><circle cx="-14" cy="-12" r="7" fill="#FDE68A"/><circle cx="-10.5" cy="-14" r="6" fill="#1E1B4B"/><circle cx="8" cy="-18" r="1" fill="#fff"/><circle cx="20" cy="-10" r="1" fill="#fff"/><circle cx="-2" cy="-8" r=".9" fill="#fff"/><path d="M-30 16 V2 H-22 V-6 H-14 V4 H-6 V-10 H4 V0 H12 V-4 H20 V6 H30 V16Z" fill="#0B0A1F"/>${[[-26,6],[-19,-2],[-11,8],[-2,-6],[1,2],[8,4],[15,0],[24,10]].map(([x,y])=>`<rect x="${x}" y="${y}" width="2.6" height="2.6" fill="#FDE047"/>`).join('')}<path d="M-30 -24 H30 V16 H-30Z" fill="none" stroke="${c}" stroke-width="1.5"/><text y="29" font-size="11" font-family="Impact,'Arial Black',sans-serif" text-anchor="middle" fill="${c}" letter-spacing=".6">NOITE</text>`,
    planeta:`<circle r="11" fill="#8B5CF6"/><ellipse rx="20" ry="6" fill="none" stroke="${c}" stroke-width="3" transform="rotate(-18)"/><path d="M-11 0 A11 11 0 0 1 11 0" fill="#8B5CF6" transform="rotate(-18)"/>`
  }[o.desenho];
  const arte=o.desenho.startsWith('arte');
  const esc=!arte?1:o.cima==='moletom'?.72:o.cima==='cropped'?.78:o.cima==='regata'?.85:1;
  const yy=!arte?y:o.cima==='moletom'?240:o.cima==='cropped'?250:264;
  return `<g transform="translate(140 ${yy}) scale(${esc})">${D}</g>`;
}

// dobra do tecido: tom mais escuro da própria cor (em peça muito escura, um brilho claro)
const escuro=c=>{if(!/^#[0-9a-f]{6}$/i.test(c))return false;const n=parseInt(c.slice(1),16);return(.299*(n>>16)+.587*(n>>8&255)+.114*(n&255))<70;};
const corDobra=c=>escuro(c)?'rgba(255,255,255,.20)':'rgba(0,0,0,.22)';
const dobra=(d,t,w=2.2,cls='dobra')=>{
  const n=d.match(/-?[\d.]+/g).map(Number),f=v=>Math.round(v*10)/10,k=w*1.7;
  const pts=[[n[0],n[1]]],segs=[];
  for(let i=2;i+3<n.length;i+=4){segs.push([n[i],n[i+1],n[i+2],n[i+3]]);pts.push([n[i+2],n[i+3]]);}
  const lado=segs.map(([cx,cy,ex,ey],i)=>{const [px,py]=pts[i],dx=ex-px,dy=ey-py,L=Math.hypot(dx,dy)||1;let nx=-dy/L,ny=dx/L;
    if(ny<-.3||(Math.abs(ny)<=.3&&nx<0)){nx=-nx;ny=-ny;}return [nx,ny];});
  const ida=`M${f(pts[0][0])} ${f(pts[0][1])}`+segs.map(([cx,cy,ex,ey])=>` Q${f(cx)} ${f(cy)} ${f(ex)} ${f(ey)}`).join('');
  const volta=m=>segs.map(([cx,cy],i)=>[cx,cy,i]).reverse().map(([cx,cy,i])=>` Q${f(cx+lado[i][0]*m)} ${f(cy+lado[i][1]*m)} ${f(pts[i][0])} ${f(pts[i][1])}`).join('');
  return `<path class="${cls}" d="${ida}${volta(2*k)} Z" fill="${t.som}"/><path class="dobra-luz" d="${ida}${volta(-1.2*k)} Z" fill="${t.rea}"/>`;
};
// cel shading: blocos sólidos por cima da cor da peça — luz, sombra e sombra funda (nada de degradê)
const hsl=c=>{const n=parseInt(c.slice(1),16),r=(n>>16)/255,g=(n>>8&255)/255,b=(n&255)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2;
  let h=0,s=0;if(mx!==mn){const d=mx-mn;s=l>.5?d/(2-mx-mn):d/(mx+mn);h=(mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4)/6;}return[h,s,l];};
const rgbDe=(h,s,l)=>{if(!s)return[l*255,l*255,l*255];const q=l<.5?l*(1+s):l+s-l*s,p=2*l-q,f=t=>{t=(t+1)%1;return t<1/6?p+(q-p)*6*t:t<.5?q:t<2/3?p+(q-p)*(2/3-t)*6:p;};return[f(h+1/3)*255,f(h)*255,f(h-1/3)*255];};
// bloco por cima da cor base que resulta exatamente no tom alvo (e ainda deixa a estampa aparecer um pouco)
const tomSobre=(base,alvo,a)=>`rgba(${alvo.map((t,i)=>Math.round(Math.min(255,Math.max(0,(t-(1-a)*base[i])/a)))).join(',')},${a})`;
const tons=c=>{
  if(!/^#[0-9a-f]{6}$/i.test(c)||escuro(c))return{luz:'rgba(255,255,255,.16)',som:'rgba(0,0,0,.32)',fun:'rgba(0,0,0,.55)',ocl:'rgba(0,0,0,.72)',rea:'rgba(255,255,255,.26)',cos:'rgba(255,255,255,.45)'};
  const [h,s,l]=hsl(c),base=rgbDe(h,s,l),f=Math.max(0,(l-.6)/.4),a=.9,lim=v=>Math.max(0,Math.min(1,v));
  const t=(L,S=s)=>tomSobre(base,rgbDe(h,lim(S),lim(L)),a);
  return{luz:t(l+(1-l)*.12),som:t(l*(.76+.1*f),s*1.08),fun:t(l*(.58+.12*f),s*1.12),ocl:t(l*(.44+.12*f),s*1.12),rea:t(l+(1-l)*.27),cos:l>.72?t(l*.6):'rgba(255,255,255,.55)'};
};
const LINHA='rgba(20,24,34,.85)'; // contorno de cada peça, como na referência
const contorno=h=>h.replace(/<path d="/g,`<path class="contorno-peca" fill="none" stroke="${LINHA}" stroke-width="1.5" stroke-linejoin="round" d="`);
const bloco=(cls,d,cor)=>`<path class="${cls}" d="${d}" fill="${cor}"/>`;
const traco=(cls,d,cor,w=1.5,extra='')=>`<path class="${cls}" d="${d}" stroke="${cor}" stroke-width="${w}" fill="none" stroke-linecap="round"${extra}/>`;
const espelho=h=>h?`<g transform="translate(280 0) scale(-1 1)">${h}</g>`:'';
const par=h=>h+espelho(h); // desenha o lado esquerdo e repete espelhado no direito
function corpo(o){
  const pele='#'+o.pele,uni=o.cima==='uniforme';
  const cC=uni?'#1F3F9E':tinta(o,'cima'),cB=tinta(o,'baixo'),cP=tinta(o,'pes');
  const tC=tons(cC),tB=tons(cB),tP=tons(cP),dC=tC,dB=tB,dP=tP;
  const c2C=o.cor2.cima,c2B=o.cor2.baixo;
  const longa=MANGA_LONGA.includes(o.cima),semManga=o.cima==='regata',grossa=o.cima==='puffer'?34:o.cima==='moletom'?31:o.cima==='longa'?36:29;
  const C='§C§',B='§B§';
  // braços (pele + manga) — em grupo pra poder mexer (emotes)
  const AO_PELE='rgba(0,0,0,.22)';
  const curta=`<path class="contato-braco" d="M73.5 266 Q84 274 95.5 267 L94 275 Q83.5 281 72 273 Z" fill="${AO_PELE}"/><path class="manga-curta" d="M104 200 Q80 200 70 218 C62 236 59 250 57 262 Q82 274 110 265 L110 226 Z" fill="${C}"/>`
    +bloco('cel-luz','M98 203 Q80 205 72 221 C67 233 64 244 62 254 L71 256 C74 240 80 224 98 208 Z',tC.luz)
    +bloco('cel-sombra','M110 226 L110 265 Q99 269 88 269 C92 250 98 236 106 222 Z',tC.som)
    +bloco('cel-funda','M58 258 Q83 268 109 260 L110 265 Q82 274 57 262 Z',tC.fun)
    +`<path class="costura" d="M60 253 Q83 262 108 255" stroke="${tC.cos}" stroke-width="1.1" stroke-dasharray="2.5 2" fill="none"/>`
    +`<path class="costura" d="M103 204 Q95 232 108 262" stroke="${tC.cos}" stroke-width="1.1" stroke-dasharray="2.5 2" fill="none"/>`
    +bloco('cel-realce','M86 209 Q77 219 72 232 Q79 222 90 213 Z',tC.rea)
    +bloco('cel-oclusao','M95 263 Q102 266 110 264 L110 266 Q101 270 93 268 Z',tC.ocl)
    +traco('espessura','M59 257 Q83 267 109 259',tC.rea,1.3)
    +dobra('M73 230 Q79 246 76 259',dC)+bloco('cel-sombra','M73 230 Q79 246 76 259 Q81 246 77 232 Z',tC.som)+dobra('M92 238 Q96 252 94 264',dC,1.8)
    +`<path class="contorno-peca" d="M104 200 Q80 200 70 218 C62 236 59 250 57 262 Q82 274 110 265 M103 201 Q106 232 109 264" fill="none" stroke="${LINHA}" stroke-width="1.5" stroke-linejoin="round"/>`;
  const somManga=`<path class="cel-luz" d="M87 213 L66 302" stroke="${tC.luz}" stroke-width="6" stroke-linecap="round"/><path class="cel-sombra" d="M105 217 L84 306" stroke="${tC.som}" stroke-width="10" stroke-linecap="round"/>`;
  const punho=traco('espessura','M61 298 Q75 305 89 300',tC.fun,3)+traco('cel-realce','M62 294 Q75 300 88 296',tC.rea,1.2);
  const rugas=somManga+(o.cima==='longa'?'':punho)+(o.cima==='puffer'?'':dobra('M97 257 Q88 251 76 250',dC,2.4)+dobra('M97 260 Q87 266 75 271',dC,1.4)+bloco('cel-oclusao','M98 254 L91 258.5 L98 263 Z',tC.ocl)+dobra('M66 292 Q74 297 85 294',dC,1.1));
  const lado=x=>x<140?(h=>h):espelho;
  // punho franzido da manga longa: tecido sobrando que embola no pulso, com barra canelada
  const franzido=`<path class="punho-franzido" d="M66 256 C61 280 57 296 57 308 Q60 319 76 319 Q94 320 101 312 C103 296 104 278 103 256 Z" fill="${C}"/>`
    +bloco('cel-sombra','M90 258 C97 280 100 296 99 312 Q95 317 88 317 C92 298 91 280 85 258 Z',tC.som)
    +dobra('M70 268 Q84 275 101 270',tC,1.3)+dobra('M61 282 Q78 290 101 283',tC,1.9)+dobra('M59 297 Q76 304 101 298',tC,1.6)
    +bloco('cel-realce','M63 276 Q66 268 70 266 Q67 274 66 284 Z',tC.rea)
    +`<path class="contorno-peca" d="M66 256 C61 280 57 296 57 308 Q60 319 76 319 Q94 320 101 312 C103 296 104 278 103 256" fill="none" stroke="${LINHA}" stroke-width="1.5"/>`
    +`<path class="canelado" d="M60 311 Q78 318 99 311 L98 322 Q78 328 61 322 Z" fill="${C}" stroke="${LINHA}" stroke-width="1.5"/>`+bloco('cel-sombra','M60 311 Q78 318 99 311 L99 314 Q78 321 60 314 Z',tC.fun)+bloco('cel-sombra','M84 315 Q92 314 98 312 L98 322 Q91 325 83 325 Z',tC.som);
  const manga=(x1,x2,x3)=>semManga?'':longa?`${lado(x1)(`<path class="contato-braco" d="M61 320 Q73 329 83.5 319.5 Q74 333 62 324 Z" fill="${AO_PELE}"/>`)}<path class="contorno-peca" d="M${x1} 214 L${x2} 306" stroke="${LINHA}" stroke-width="${grossa+3}" stroke-linecap="round" fill="none"/><path d="M${x1} 214 L${x2} 306" stroke="${C}" stroke-width="${grossa}" stroke-linecap="round"/><path d="M${x2+(x2<140?2:-2)} 300 L${x2+(x2<140?-1:1)} 312" stroke="${sombra}" stroke-width="${grossa}" stroke-linecap="round"/>${o.cima==='puffer'?`<path d="M${x1-(x1<140?5:-5)} 244 l${x1<140?20:-20} 4 M${x1-(x1<140?11:-11)} 274 l${x1<140?20:-20} 4" stroke="${sombra}" stroke-width="3"/>`:''}${lado(x1)(rugas+(o.cima==='longa'?franzido:''))}`:lado(x1)(curta);
  const mP=MANGA_LONGA.includes(o.cima)&&!uni?o.manga:'lisa';
  const mangaEsq={
    pneu:`<path d="M95 224 L75 298" stroke="#F8FAFC" stroke-width="12" stroke-dasharray="2.2 3.2" opacity=".85"/><path d="M101.8 225.6 L81.8 299.6 M88.2 222.4 L68.2 296.4" stroke="#F8FAFC" stroke-width="1.3" opacity=".85"/>`,
    faixa:`<path d="M85.3 220.4 L65.3 294.4 M89.6 221.5 L69.6 295.5" stroke="${c2C}" stroke-width="2.6"/>`,
    chamas:`<path d="M64 306 Q63 290 70 292 Q70 276 78 288 Q84 278 86 294 Q90 290 88 306 Z" fill="#F97316"/><path d="M70 306 Q70 296 75 298 Q78 290 81 300 Q84 298 83 306Z" fill="#FDE047"/>`
  }[mP]||'';
  const mangaDir=mangaEsq?`<g transform="translate(280 0) scale(-1 1)">${mangaEsq}</g>`:'';
  const bE=`<g class="braco-e"><path d="M96 214 L74 314" stroke="${pele}" stroke-width="24" stroke-linecap="round"/><circle cx="72" cy="324" r="13" fill="${pele}"/>${manga(96,74,88)}${mangaEsq}</g>`;
  const bD=`<g class="braco-d"><path d="M184 214 L206 314" stroke="${pele}" stroke-width="24" stroke-linecap="round"/><circle cx="208" cy="324" r="13" fill="${pele}"/>${manga(184,206,192)}${mangaDir}</g>`;
  const pernas=`<rect x="104" y="326" width="31" height="136" rx="14" fill="${pele}"/><rect x="145" y="326" width="31" height="136" rx="14" fill="${pele}"/>`;
  // parte de baixo
  const vinco=`<path d="M140 330 V354" stroke="${sombra}" stroke-width="2"/>`;
  const joelho=par(dobra('M101 389 Q112 383 125 388',dB,2.4)+dobra('M108 399 Q116 396 123 399',dB,1.2));
  const embolado=par(dobra('M80 452 Q88 444 98 441',dB,2.1,'embolado')+dobra('M99 442 Q107 447 113 455',dB,1.6)+dobra('M114 454 Q121 446 131 443',dB,2.1)+dobra('M86 432 Q94 427 103 428',dB,1.2)+dobra('M104 429 Q112 433 118 439',dB,1)+dobra('M112 352 Q118 372 116 388',dB,1.6));
  const acumula=par(dobra('M99 436 Q110 431 124 437',dB,1.5)+dobra('M108 446 Q117 443 128 447',dB,1.3));
  const joelhoLargo=par(dobra('M112 418 Q122 411 135 415',dB,2.3)+dobra('M108 428 Q116 424 126 426',dB,1.2)+dobra('M106 410 Q116 418 126 430',dB,1.4));
  const bolsoLateral=(x0,x1,y0,y1,botao,g=6,cos=tB.cos)=>{const m=(x0+x1)/2;return bloco('cel-oclusao',`M${x1} ${y0+4} L${x1+2.5} ${y0+6} L${x1+1.5} ${y1+1} Q${m} ${y1+6} ${x0+1} ${y1+2.5} L${x0} ${y1} Q${m} ${y1+4} ${x1-1} ${y1} Z`,tB.ocl)
    +`<path class="lateral-bolso" d="M${x0} ${y0+3} L${x0-g} ${y0+7} L${x0-g+1} ${y1+2} L${x0} ${y1} Z" fill="${B}" stroke="${LINHA}" stroke-width="1.5" stroke-linejoin="round"/>`+bloco('cel-funda',`M${x0} ${y0+3} L${x0-g} ${y0+7} L${x0-g+1} ${y1+2} L${x0} ${y1} Z`,tB.som)
    +`<path class="bolso-lateral" d="M${x0} ${y0+3} H${x1} L${x1-1} ${y1} Q${m} ${y1+4} ${x0} ${y1} Z" fill="${B}" stroke="${LINHA}" stroke-width="1.5" stroke-linejoin="round"/>`
    +bloco('cel-sombra',`M${x0} ${y1-6} Q${m} ${y1-2} ${x1-1} ${y1-7} L${x1-1} ${y1} Q${m} ${y1+4} ${x0} ${y1} Z`,tB.som)
    +bloco('bolso-fundo',`M${x0} ${y0+14} Q${m} ${y0+19} ${x1} ${y0+14} V${y0+20} Q${m} ${y0+25} ${x0} ${y0+20} Z`,tB.ocl)
    +`<path class="costura" d="M${x0+4} ${y0+20} V${y1-3} Q${m} ${y1+1} ${x1-5} ${y1-3} V${y0+20}" stroke="${cos}" stroke-width="1.1" stroke-dasharray="2.5 2" fill="none"/>`
    +`<path class="aba" d="M${x0-2} ${y0} H${x1+2} V${y0+13} Q${m} ${y0+18} ${x0-2} ${y0+13} Z" fill="${B}" stroke="${LINHA}" stroke-width="1.5" stroke-linejoin="round"/>`
    +bloco('cel-realce',`M${x0-1} ${y0+1} H${x1+1} V${y0+3.5} H${x0-1} Z`,tB.rea)+bloco('cel-sombra',`M${x0-1} ${y0+10} Q${m} ${y0+15} ${x1+1} ${y0+10} V${y0+13} Q${m} ${y0+18} ${x0-1} ${y0+13} Z`,tB.som)
    +`<path class="costura" d="M${x0+1} ${y0+10} Q${m} ${y0+14} ${x1-1} ${y0+10}" stroke="${cos}" stroke-width="1.1" stroke-dasharray="2.5 2" fill="none"/>`
    +(botao?`<circle class="botao" cx="${m}" cy="${y0+9}" r="2.3" fill="#CBD5E1" stroke="${LINHA}" stroke-width="1"/>`:'');};
  const bolsosL=o.baixo==='baggy'?par(bolsoLateral(73,112,371,407,true)):o.baixo==='cargo'?par(bolsoLateral(77,104,364,403,false,3.5,tB.som)):'';
  const bolsoCargo=x=>`<rect x="${x}" y="372" width="22" height="34" rx="3" fill="${sombra}"/>`
    +bloco('cel-oclusao',`M${x+22} 377 V403 Q${x+22} 406 ${x+19} 406 H${x+3} V408.5 H${x+20} Q${x+24.5} 408.5 ${x+24.5} 404 V377 Z`,tB.ocl)
    +`<path class="costura" d="M${x+3} 386 V401 Q${x+3} 403 ${x+5} 403 H${x+17} Q${x+19} 403 ${x+19} 401 V386" stroke="${tB.cos}" stroke-width="1.1" stroke-dasharray="2.5 2" fill="none"/>`
    +bloco('bolso-fundo',`M${x} 381 H${x+22} V387 Q${x+11} 389 ${x} 387 Z`,tB.ocl)
    +`<path class="aba" fill="${B}" d="M${x-1} 371 H${x+23} V380 Q${x+11} 384 ${x-1} 380 Z"/>`+bloco('cel-realce',`M${x} 372 H${x+22} V374 H${x} Z`,tB.rea)
    +`<path class="costura" d="M${x+2} 378 Q${x+11} 380.5 ${x+20} 378" stroke="${tB.cos}" stroke-width="1.1" stroke-dasharray="2.5 2" fill="none"/>`;
  const Bx={
    reta:`<path class="calca" d="M92 316 H188 C191 360 191 410 186 458 H147 C146 420 143 380 140 354 C137 380 134 420 133 458 H94 C89 410 89 360 92 316 Z" fill="${B}"/>${vinco}${joelho}${acumula}`,
    rasgada:`<path class="calca" d="M92 316 H188 C191 360 191 410 186 458 H147 C146 420 143 380 140 354 C137 380 134 420 133 458 H94 C89 410 89 360 92 316 Z" fill="${B}"/>${vinco}${par(dobra('M101 404 Q112 400 124 405',dB,1.8))}${acumula}<ellipse cx="116" cy="392" rx="9" ry="3.6" fill="${pele}"/><path d="M106 389 H126 M107 395 H125" stroke="#F8FAFC" stroke-width="1.3" opacity=".8"/><ellipse cx="166" cy="420" rx="8" ry="3.2" fill="${pele}"/><path d="M157 417 H175 M158 423 H174" stroke="#F8FAFC" stroke-width="1.3" opacity=".8"/><path d="M110 344 l6 4 M168 368 l-5 4 M120 436 l6 -2" stroke="#F8FAFC" stroke-width="1.5" opacity=".6"/>`,
    larga:`<path class="calca" d="M90 316 H190 C200 362 206 412 201 456 Q196 466 186 460 Q174 468 162 460 Q154 466 148 460 C147 420 144 386 140 360 C136 386 133 420 132 460 Q126 466 118 460 Q106 468 94 460 Q84 466 79 456 C74 412 80 362 90 316 Z" fill="${B}"/>${vinco}${joelho}${embolado}`,
    baggy:`<path class="calca" d="M86 316 H194 C204 330 210 345 211 360 C213 395 214 430 215 452 Q216 461 208 463 Q190 467 174 462 Q158 466 143 461 C143 430 142 400 141 372 C140.5 368 139.5 368 139 372 C138 400 137 430 137 461 Q122 466 106 462 Q90 467 72 463 Q64 461 65 452 C66 430 67 395 69 360 C70 345 76 330 86 316 Z" fill="${B}"/>${vinco}${joelhoLargo}${embolado}<path d="M98 338 Q112 360 132 352 M182 338 Q168 360 148 352" stroke="#fff" stroke-opacity=".4" stroke-width="1.3" stroke-dasharray="3 2.5" fill="none"/><circle cx="98" cy="338" r="2.3" fill="#CBD5E1"/><circle cx="182" cy="338" r="2.3" fill="#CBD5E1"/><circle cx="96" cy="386" r="2" fill="#CBD5E1"/><circle cx="184" cy="386" r="2" fill="#CBD5E1"/><rect x="190" y="344" width="5" height="16" rx="1" fill="#F2B33D"/>`,
    cargo:`<path class="calca" d="M90 316 H190 C198 326 204 336 206 350 C208 390 209 425 210 450 Q211 459 204 461 Q188 465 172 460 Q157 464 144 459 C144 430 143 400 141 370 C140.5 366 139.5 366 139 370 C137 400 136 430 136 459 Q122 464 108 460 Q92 465 76 461 Q69 459 70 450 C71 425 72 390 74 350 C76 336 82 326 90 316 Z" fill="${B}"/>${vinco}${joelhoLargo}${embolado}`,
    pantalona:`<path class="calca" d="M92 316 H188 C190 366 200 418 213 462 Q196 468 180 462 Q162 468 146 462 C145 420 143 386 140 362 C137 386 135 420 134 462 Q118 468 100 462 Q84 468 67 462 C80 418 90 366 92 316 Z" fill="${B}"/>${par(dobra('M104 360 Q98 410 90 456',dB,1.8))}${bloco('cel-sombra','M112 372 L100 462 H106 Z M168 372 L180 462 H186 Z',tB.som)}${vinco}`,
    jogger:`<path class="calca" d="M94 316 H186 C193 356 192 408 182 444 H148 C147 410 144 380 140 354 C136 380 133 410 132 444 H98 C88 408 87 356 94 316 Z" fill="${B}"/>${joelho}${par(dobra('M100 428 Q112 422 130 430',dB,1.8))}<rect x="98" y="440" width="36" height="14" rx="6" fill="${B}"/><rect x="146" y="440" width="36" height="14" rx="6" fill="${B}"/><rect x="98" y="440" width="36" height="14" rx="6" fill="${sombra}"/><rect x="146" y="440" width="36" height="14" rx="6" fill="${sombra}"/><path d="M112 322 V336 M168 322 V336" stroke="#fff" stroke-width="2" opacity=".7"/>`,
    socialB:`<path class="calca" d="M95 316 H185 C187 360 186 410 182 458 H148 C147 420 144 380 140 352 C136 380 133 420 132 458 H98 C94 410 93 360 95 316 Z" fill="${B}"/>${vinco}${bloco('cel-luz','M115 334 H116 L116.5 456 H112.5 Z M164 334 H165 L167.5 456 H163.5 Z',tB.luz)}${bloco('cel-sombra','M116 334 H117 L120 456 H116.5 Z M165 334 H166 L170 456 H167.5 Z',tB.som)}`,
    bermuda:`<path class="calca" d="M92 316 H188 C192 340 194 370 191 396 Q180 402 168 397 Q156 402 147 396 C146 380 144 364 140 352 C136 364 134 380 133 396 Q124 402 112 397 Q100 402 89 396 C86 370 88 340 92 316 Z" fill="${B}"/>${par(dobra('M100 376 Q112 370 126 378',dB,1.8))}`,
    short:`<path class="calca" d="M92 316 H188 C190 334 192 350 190 364 H147 C146 358 143 350 140 346 C137 350 134 358 133 364 H90 C88 350 90 334 92 316 Z" fill="${B}"/>`,
    saia:`<path class="calca" d="M96 316 H184 C192 344 200 376 206 404 Q140 414 74 404 C80 376 88 344 96 316 Z" fill="${B}"/>${bloco('cel-sombra','M118 330 L106 404 L113 406 Z M140 330 L140 410 L146 410 Z M162 330 L174 404 L180 403 Z',tB.som)}`
  }[o.baixo];
  const cinto=o.baixo==='saia'||o.baixo==='baggy'?'':`<rect x="92" y="314" width="96" height="9" rx="2" fill="${sombra}"/>`;
  const cP0=cP;{const cP='§P§';var P={
    retro:`<path d="M94 450 H134 Q140 462 136 470 H80 Q78 458 94 450 Z" fill="${cP}"/><path class="sola" d="M80 468 H138 V476 H80 Q77 472 80 468Z" fill="#C8955A"/><path d="M106 454 L113 467 M114 452 L121 466" stroke="#111827" stroke-width="3.2" stroke-linecap="round"/><path d="M97 455 h7" stroke="#F8FAFC" stroke-width="2"/><path d="M186 450 H146 Q140 462 144 470 H200 Q202 458 186 450 Z" fill="${cP}"/><path d="M200 468 H142 V476 H200 Q203 472 200 468Z" fill="#C8955A"/><path d="M174 454 L167 467 M166 452 L159 466" stroke="#111827" stroke-width="3.2" stroke-linecap="round"/><path d="M183 455 h-7" stroke="#F8FAFC" stroke-width="2"/>`,
    tenis:par(`<path d="M92 446 Q114 437 133 448 Q145 456 141 468 H77 Q73 454 92 446 Z" fill="${cP}"/>${dobra('M84 458 Q90 452 98 452',dP,1.8)}<path d="M106 448 l7 7 M115 446 l7 7" stroke="${escuro(cP)?'#F8FAFC':'#1F2937'}" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>${bloco('cel-sombra','M118 462 Q132 457 141 465 L141 468 H116 Z',tP.som)}<path class="sola" d="M75 466 H143 Q146 474 140 481 H80 Q73 477 75 466 Z" fill="#F8FAFC"/><path d="M78 473 H142" stroke="rgba(0,0,0,.18)" stroke-width="1.6"/>`),
    cano:`<path d="M100 436 H134 V462 Q140 466 134 476 H84 Q80 462 100 456 Z" fill="${cP}"/><path d="M84 472 H136" stroke="#F8FAFC" stroke-width="6" stroke-linecap="round"/><circle cx="117" cy="446" r="5" fill="#F8FAFC"/><path d="M146 436 H180 V456 Q200 462 196 476 H146 Q140 466 146 462 Z" fill="${cP}"/><path d="M144 472 H196" stroke="#F8FAFC" stroke-width="6" stroke-linecap="round"/><circle cx="163" cy="446" r="5" fill="#F8FAFC"/>`,
    bota:`<path d="M100 420 H136 V474 H84 Q82 460 100 456 Z" fill="${cP}"/><path d="M144 420 H180 V456 Q198 460 196 474 H144 Z" fill="${cP}"/>${bloco('cel-sombra','M126 420 H136 V470 H124 Z M170 420 H180 V470 H168 Z',tP.som)}<path d="M84 470 H136 M144 470 H196" stroke="#1F2937" stroke-width="6"/><path class="brilho" d="M89 463 Q95 457 104 458 Q97 461 92 467 Z" fill="rgba(255,255,255,.5)"/><path class="brilho" d="M106 426 L106 448" stroke="rgba(255,255,255,.4)" stroke-width="3" stroke-linecap="round"/><path class="brilho" d="M150 426 L150 448" stroke="rgba(255,255,255,.4)" stroke-width="3" stroke-linecap="round"/><path class="brilho" d="M148 458 Q156 455 164 459 Q156 459 150 464 Z" fill="rgba(255,255,255,.5)"/>`,
    socialP:`<path d="M98 454 H134 Q140 464 134 474 H82 Q78 460 98 454 Z" fill="${cP}"/><path d="M146 454 H182 Q202 460 198 474 H146 Q140 464 146 454 Z" fill="${cP}"/><path class="brilho" d="M88 462 Q95 456 106 457 Q96 460 91 466 Z" fill="rgba(255,255,255,.5)"/><path class="brilho" d="M192 462 Q185 456 174 457 Q184 460 189 466 Z" fill="rgba(255,255,255,.5)"/><path d="M82 473 H136 M144 473 H198" stroke="#000" stroke-width="3" opacity=".35"/>`,
    chinelo:`<ellipse cx="112" cy="466" rx="20" ry="9" fill="${pele}"/><ellipse cx="168" cy="466" rx="20" ry="9" fill="${pele}"/><rect x="88" y="470" width="48" height="6" rx="3" fill="${cP}"/><rect x="144" y="470" width="48" height="6" rx="3" fill="${cP}"/><path d="M104 470 L116 458 L126 470 M160 470 L172 458 L182 470" stroke="${cP}" stroke-width="4" fill="none"/>`
  }[o.pes];}
  // parte de cima
  const tronco='M96 204 Q140 194 184 204 Q197 210 196 228 C199 262 197 300 192 326 Q140 334 88 326 C83 300 81 262 84 228 Q83 210 96 204 Z';
  const TRONCO_LARGO='M98 200 Q140 190 182 200 Q202 206 204 228 C208 270 207 310 201 346 Q140 354 79 346 C73 310 72 270 76 228 Q78 206 98 200 Z';
  const dobrasLargo=par(dobra('M86 246 Q102 262 110 288',dC)+dobra('M82 300 Q92 316 90 342',dC,1.8)+'')+`<path d="M78 230 L80 345 Q90 341 96 343 L92 236 Z" fill="${sombra}"/>`;
  const dobrasTronco=par(dobra('M90 248 Q102 262 108 282',dC)+dobra('M120 306 Q127 318 123 330',dC,1.8));
  const gola=`<path d="M122 202 L140 214 L131 228 Z M158 202 L140 214 L149 228 Z" fill="${C}"/><path d="M122 202 L140 214 L131 228 Z M158 202 L140 214 L149 228 Z" fill="${sombra}"/>`;
  const Cx={
    camiseta:`<path d="${TRONCO_LARGO}" fill="${C}"/><path d="M121 201 Q140 217 159 201" stroke="${sombra}" stroke-width="6" fill="none"/>${dobrasLargo}`,
    longa:`<path d="${tronco}" fill="${C}"/>${dobrasTronco}<path d="M120 203 Q140 220 160 203" stroke="${C}" stroke-width="7" fill="none"/><path d="M120 203 Q140 220 160 203" stroke="${sombra}" stroke-width="7" fill="none"/><path class="canelado" d="M88 314 Q140 322 192 314 L192 326 Q140 334 88 326 Z" fill="${C}" stroke="${LINHA}" stroke-width="1.5"/><path d="M88 314 Q140 322 192 314 L192 318 Q140 326 88 318 Z" fill="${sombra}"/>${par(dobra('M100 298 Q106 306 108 313',dC,1.6,'compressao'))}`,
    regata:`<path d="M114 203 Q140 226 166 203 L172 205 Q184 216 188 238 L192 326 Q140 334 88 326 L92 238 Q96 216 108 205 Z" fill="${C}"/>${par(dobra('M120 306 Q127 318 123 330',dC,1.8))}`,
    cropped:`<path d="M96 204 Q140 194 184 204 Q197 210 196 228 L192 292 Q140 300 88 292 L84 228 Q83 210 96 204 Z" fill="${C}"/><path d="M90 292 Q140 302 190 292 L192 322 Q140 330 88 322 Z" fill="${pele}"/>`,
    polo:`<path d="${tronco}" fill="${C}"/>${dobrasTronco}${gola}<path d="M140 214 V250" stroke="${sombra}" stroke-width="2"/><circle cx="140" cy="228" r="2.6" fill="${sombra}"/><circle cx="140" cy="242" r="2.6" fill="${sombra}"/>`,
    social:`<path d="${tronco}" fill="${C}"/>${dobrasTronco}${gola}<path d="M140 214 V330" stroke="${sombra}" stroke-width="2"/>${[232,256,280,304].map(y=>`<circle cx="144" cy="${y}" r="2.4" fill="${sombra}"/>`).join('')}<rect x="152" y="236" width="22" height="20" rx="2" fill="${sombra}"/>`,
    time:`<path d="${tronco}" fill="${C}"/>${dobrasTronco}<path d="M120 202 L140 226 L160 202" stroke="${c2C}" stroke-width="6" fill="none" stroke-linejoin="round"/><path d="M88 236 L90 326 M192 236 L190 326" stroke="${c2C}" stroke-width="6"/><text x="140" y="290" font-size="46" font-weight="900" text-anchor="middle" fill="${c2C}" font-family="Arial Black,Arial,sans-serif">${o.numero}</text>`,
    moletom:`<path d="M100 214 Q104 186 140 186 Q176 186 180 214 Z" fill="${C}"/><path d="M100 214 Q104 186 140 186 Q176 186 180 214 Z" fill="${sombra}"/><path d="${tronco}" fill="${C}"/>${dobrasTronco}<path d="M108 284 H172 L180 318 H100 Z" fill="${sombra}"/>${par(bloco('bolso-fundo','M108 284 L100 318 H105 L111.5 287 Z',tC.ocl)+bloco('cel-realce','M92 224 Q100 210 115 206 Q103 217 97 232 Z',tC.rea)+dobra('M94 296 Q101 308 104 317',tC,2.6,'compressao')+dobra('M113 304 Q117 311 117 318',tC,1.6,'compressao'))}${bloco('cel-oclusao','M88 315 Q140 324 192 315 L192 319 Q140 328 88 319 Z',tC.ocl)}<path d="M132 214 L130 246 M148 214 L150 246" stroke="#F8FAFC" stroke-width="3" stroke-linecap="round"/><path d="M88 318 Q140 328 192 318 L192 326 Q140 334 88 326 Z" fill="${sombra}"/>`,
    sueter:`<path d="${tronco}" fill="${C}"/>${dobrasTronco}<path d="M118 203 Q140 222 162 203" stroke="${C}" stroke-width="10" fill="none"/><path d="M118 203 Q140 222 162 203" stroke="${sombra}" stroke-width="10" fill="none"/><path d="M88 314 Q140 324 192 314 L192 326 Q140 334 88 326 Z" fill="${sombra}"/>${[100,112,124,136,148,160,172,184].map(x=>`<path d="M${x} 317 V328" stroke="${sombra}" stroke-width="2"/>`).join('')}`,
    jaqueta:`<path d="${tronco}" fill="${C}"/><path d="M126 204 L154 204 L150 330 L130 330 Z" fill="#F1F5F9"/><path d="M126 204 L114 238 L134 254 Z M154 204 L166 238 L146 254 Z" fill="${sombra}"/><path d="M128 300 V330 M152 300 V330" stroke="${sombra}" stroke-width="2"/>`,
    puffer:`<path d="M90 200 Q140 186 190 200 Q204 208 202 230 L198 330 Q140 340 82 330 L78 230 Q76 208 90 200 Z" fill="${C}"/><path d="M104 192 Q140 184 176 192 L178 212 Q140 204 102 212 Z" fill="${C}"/><path d="M104 192 Q140 184 176 192 L178 212 Q140 204 102 212 Z" fill="${sombra}"/>${[240,266,292,316].map(y=>bloco('cel-sombra',`M78 ${y-7} Q140 ${y+1} 202 ${y-7} L202 ${y} Q140 ${y+8} 78 ${y} Z`,tC.som)+`<path d="M80 ${y} Q140 ${y+8} 200 ${y}" stroke="${tC.fun}" stroke-width="3" fill="none"/>`).join('')}${[214,246,272,298].map(y=>`<path class="brilho" d="M94 ${y} Q112 ${y-4} 128 ${y} Q112 ${y+3} 96 ${y+5} Z" fill="rgba(255,255,255,.38)"/>`).join('')}<path d="M140 206 V334" stroke="${sombra}" stroke-width="3"/><rect x="137" y="214" width="6" height="10" rx="2" fill="#CBD5E1"/>`,
    blazer:`<path d="${tronco}" fill="${C}"/><path d="M124 204 L156 204 L144 300 L136 300 Z" fill="#F8FAFC"/><path d="M136 208 L144 208 L147 216 L143 278 L140 284 L137 278 L133 216 Z" fill="${c2C}"/><path d="M124 204 L110 244 L136 288 Z M156 204 L170 244 L144 288 Z" fill="${C}"/><path d="M124 204 L110 244 L136 288 Z M156 204 L170 244 L144 288 Z" fill="${sombra}"/><circle cx="140" cy="306" r="3" fill="${sombra}"/><path d="M160 252 H178" stroke="${sombra}" stroke-width="3"/>`,
    uniforme:`<path d="${tronco}" fill="${C}"/>${dobrasTronco}<path d="M122 203 L140 222 L158 203" fill="#F8FAFC"/><rect x="104" y="244" width="26" height="16" rx="3" fill="#F8FAFC"/><text x="117" y="256" font-size="9" text-anchor="middle" fill="#1F3F9E" font-family="sans-serif" font-weight="700">CB</text><path d="M140 222 V326" stroke="${sombra}" stroke-width="2"/>`
  }[o.cima];
  const estC=uni?'liso':o.est.cima,estB=o.est.baixo,estP=o.est.pes;
  const cinturao=o.baixo==='baggy'&&o.cima!=='camiseta'?`<rect x="86" y="321" width="108" height="11" rx="2" fill="#111827"/><rect x="99" y="319" width="5" height="15" rx="1" fill="#111827"/><rect x="176" y="319" width="5" height="15" rx="1" fill="#111827"/><rect x="132" y="319" width="17" height="15" rx="3" fill="#1F2937" stroke="#CBD5E1" stroke-width="2.6"/><path d="M140 322 V331" stroke="#CBD5E1" stroke-width="2"/><path d="M149 328 Q161 340 156 352" stroke="#111827" stroke-width="5" fill="none" stroke-linecap="round"/>`:'';
  const pC=h=>pintar(h,C,cC,estC,`estc${o._id}`),pB=h=>pintar(h,B,cB,estB,`estb${o._id}`);
  const silhueta=(h,m)=>[...h.matchAll(new RegExp('<path\\b[^>]*\\bd="([^"]+)"[^>]*fill="'+m+'"','g'))].map(x=>`<path d="${x[1]}"/>`).join('');
  const K={cargo:8,larga:12,baggy:18,pantalona:16,bermuda:2,saia:14}[o.baixo]||0;
  const yb={short:366,bermuda:400,saia:412}[o.baixo]||470,longaB=yb===470;
  const hem={camiseta:352,cropped:0,puffer:344}[o.cima]??338; // onde a parte de cima acaba (sombra de contato na calça)
  const onda=h=>`M40 316 H240 V${h} Q220 ${h+5} 204 ${h+1} Q186 ${h+9} 166 ${h} Q150 ${h+4} 134 ${h+2} Q112 ${h+8} 96 ${h} Q70 ${h+6} 40 ${h+1} Z`;
  const largaRef=['baggy','cargo'].includes(o.baixo);
  const celB=(largaRef?par(bloco('cel-sombra','M120 360 C118 390 117 420 119 458 L139 460 C139 425 139 395 140 372 Z',tB.som)+bloco('cel-funda','M131 378 C130 405 130 430 131 460 L139 460 C139 430 139 400 140 376 Z',tB.fun)
        +bloco('cel-sombra','M60 350 C58 390 58 425 59 462 L70 462 C69 425 69 390 72 352 Z',tB.som)+bloco('cel-luz','M82 410 C80 425 80 440 82 455 L97 455 C96 440 97 424 101 410 Z',tB.luz)
        +bloco('cel-realce','M99 338 C98 350 98 360 99 369 L104 369 C103 359 104 349 106 338 Z',tB.rea)+bloco('cel-sombra','M138 352 L124 343 L127 349 Z M139 362 L127 368 L131 369 Z',tB.som))
        +bloco('cel-sombra','M196 348 C199 390 200 425 201 466 H220 V348 Z',tB.som)
      :bloco('cel-luz',`M40 318 H106 C${101-K} 360 ${99-K} 410 ${103-K*.6} ${yb} H40 Z`,tB.luz)
    +bloco('cel-sombra',`M142 330 C136 372 130 420 127 ${yb} H142 Z`,tB.som)
    +bloco('cel-sombra',`M240 318 H${176+K*.2} C${182+K} 360 ${184+K} 410 ${178+K*.6} ${yb} H240 Z`,tB.som)
    +bloco('cel-funda',`M240 318 H${189+K*.6} C${193+K} 360 ${195+K} 410 ${189+K*.7} ${yb} H240 Z`,tB.fun))
    +bloco('cel-funda','M124 336 Q140 350 156 336 L142 378 Z',tB.fun)
    +bloco('cel-oclusao','M132 340 Q140 347 148 340 L141 362 Z',tB.ocl)
    +bloco('cel-realce','M100 340 Q104 334 111 336 Q105 341 102 354 Z',tB.rea)
    +(longaB&&!largaRef?par(bloco('cel-sombra','M135 350 Q123 366 112 381 Q125 368 137 356 Z',tB.som)+bloco('cel-realce','M104 379 Q113 374 122 378 Q113 377 106 382 Z',tB.rea)+bloco('cel-oclusao','M103 391 Q113 387 123 391 Q113 390 105 394 Z',tB.ocl)):'')
    +(longaB&&!largaRef?par(bloco('cel-sombra','M101 389 Q112 384 124 390 Q113 389 103 395 Z',tB.som)):'')
    +(['larga','baggy','cargo','pantalona'].includes(o.baixo)?par(bloco('cel-sombra','M82 457 L98 446 L113 460 L131 448 V464 H78 Z',tB.som)+bloco('cel-oclusao','M97.5 446 L101.5 445 L113 457.5 L109 459 Z',tB.ocl)+bloco('cel-funda','M88 436 L103 431 L117 441 L104 434.5 Z',tB.fun)):'')
    +(hem?`<path class="contato" d="${onda(hem)}" fill="${tB.fun}"/>`:bloco('cel-funda',onda(324),tB.som));
  const jeans=['reta','rasgada','larga','baggy','bermuda','short'].includes(o.baixo);
  const barraReta=['reta','rasgada','socialB'].includes(o.baixo)?par(traco('espessura','M95 451 Q113 454 132 451',tB.fun,1.8)+traco('cel-realce','M95 448 Q113 451 132 448',tB.rea,1)):'';
  const COST=o.baixo==='baggy'?'rgba(226,232,240,.7)':'rgba(224,168,79,.85)',pesponto=d=>`<path class="costura" d="${d}" stroke="${COST}" stroke-width="1.2" stroke-dasharray="3 2.2" fill="none"/>`;
  const costB=(jeans&&['reta','rasgada'].includes(o.baixo)?par(pesponto('M96 446 Q113 449 131 446')):'')+(jeans?pesponto('M92 326 Q140 330 188 326')+pesponto('M140 330 V346 Q141 352 150 350')+par(pesponto(`M${97-K*.4} 332 C${93-K} 370 ${93-K} 410 ${97-K*.6} ${yb-14}`)):'');
  const celC=bloco('cel-luz',`M40 190 H104 C96 240 94 290 98 360 H40 Z`,tC.luz)
    +bloco('cel-sombra',`M240 190 H176 C186 240 188 290 182 360 H240 Z`,tC.som)
    +bloco('cel-sombra',`M40 360 V${(hem||300)-10} Q140 ${(hem||300)-2} 240 ${(hem||300)-10} V360 Z`,tC.som)
    +`<path class="contato" d="M114 201 Q140 226 166 201 Q157 215 140 219 Q123 215 114 201 Z" fill="${tC.fun}"/>`
    +(semManga?'':longa?par(bloco('cel-funda','M110 214 Q104 260 92 312 L99 312 Q111 260 117 214 Z',tC.fun)):par(bloco('cel-funda','M108 214 Q117 238 112 270 L107 270 Z',tC.fun)))
    +(o.cima==='camiseta'?par(bloco('cel-sombra','M86 246 Q102 262 110 288 Q99 266 89 254 Z',tC.som)):'')
    +bloco('cel-realce','M100 207 Q116 200 131 201 Q116 208 106 217 Z',tC.rea)
    +bloco('cel-realce','M100 238 Q108 233 117 237 Q108 237 102 247 Z',tC.rea)
    +(o.cima==='camiseta'?bloco('cel-sombra','M176 232 Q162 250 153 274 Q165 254 180 238 Z',tC.som)
      +bloco('cel-sombra','M100 300 Q138 318 186 306 Q178 322 150 326 Q118 326 100 300 Z',tC.som)
      +bloco('cel-sombra','M79 262 C82 290 83 318 80 346 L92 347 C93 318 92 290 88 262 Z',tC.som):'')
    +(o.cima==='longa'?bloco('cel-funda','M102 302 Q140 292 178 286 Q150 300 108 308 Z',tC.fun)+bloco('cel-sombra','M152 258 L170 270 L159 274 Z',tC.som)+bloco('cel-realce','M118 232 Q124 228 131 230 Q124 233 119 237 Z',tC.rea)
      +par(`<path class="raglan" d="M121 205 Q113 250 101 290" stroke="${tC.fun}" stroke-width="1.5" fill="none" stroke-linecap="round"/>`):'')
    +(semManga?'':longa?par(bloco('cel-oclusao','M111 216 Q106 258 96 306 L99 306 Q109 258 114 216 Z',tC.ocl)):par(bloco('cel-oclusao','M109 216 Q115 236 111 263 L108 263 Z',tC.ocl)))
    +(['moletom','puffer','blazer','jaqueta','social','polo'].includes(o.cima)?'':traco('espessura','M118 202 Q140 221 162 202',tC.rea,2.4)+traco('espessura','M120 207 Q140 225 160 207',tC.ocl,1.4))
    +(o.cima==='camiseta'?traco('espessura','M81 342 Q140 350 199 342',tC.ocl,1.6):['cropped','puffer'].includes(o.cima)?'':traco('espessura','M89 321 Q140 329 191 321',tC.ocl,1.6));
  const volDefs=`<clipPath id="recB">${silhueta(Bx,B)}</clipPath><clipPath id="recC">${silhueta(Cx,C)}</clipPath><clipPath id="recP">${silhueta(P,'§P§')}</clipPath>`;
  const volB=`<g clip-path="url(#recB)">${celB}</g>${contorno(silhueta(Bx,B))}${barraReta}${costB}`;
  const volC=`<g clip-path="url(#recC)">${celC}</g>${contorno(silhueta(Cx,C))}`;
  const hb={reta:458,rasgada:458,socialB:458,jogger:452,larga:460,baggy:462,cargo:460,pantalona:462}[o.baixo];
  const contatoP=hb?`<g clip-path="url(#recP)"><path class="contato" d="M40 ${hb-14} H240 V${hb+5} Q204 ${hb+10} 162 ${hb+5} Q140 ${hb+7} 118 ${hb+6} Q78 ${hb+11} 40 ${hb+5} Z" fill="${tP.fun}"/></g>`:'';
  return {
    defs:volDefs+padrao(`estc${o._id}`,estC,c2C)+padrao(`estb${o._id}`,estB,c2B)+padrao(`estp${o._id}`,estP,o.cor2.pes),
    antes:G(pernas)+G(pintar(P,'§P§',cP0,estP,`estp${o._id}`)+contatoP)+G(pB(Bx)+volB+pB(bolsosL)+cinto),tronco:G(pC(Cx)+desenhoPeito(o)+volC)+G(cinturao),bE:G(pC(bE)),bD:G(pC(bD))
  };
}
function chapeuNosso(o){
  const h=chapeuDesenho(o,'§H§');
  return G(pintar(h,'§H§',tinta(o,'chapeu'),o.est.chapeu,`esth${o._id}`));
}
function chapeuDesenho(o,c){
  const domo='M86 86 Q86 34 140 32 Q194 34 194 86 Z';
  if(o.chapeu==='bone')return`<path d="${domo}" fill="${c}"/><path d="M86 86 Q86 34 140 32" stroke="${sombra}" stroke-width="4" fill="none"/><path d="M84 84 Q140 70 222 92 Q210 104 186 98 Q140 88 84 96 Z" fill="${c}"/><path d="M84 92 Q140 82 222 92" stroke="${sombra}" stroke-width="3" fill="none"/><circle cx="140" cy="34" r="5" fill="${sombra}"/>`;
  if(o.chapeu==='boneTras')return`<path d="M180 50 Q206 30 230 28 Q222 46 196 66 Z" fill="${c}"/><path d="M180 50 Q206 30 230 28 Q222 46 196 66 Z" fill="${sombra}"/><path d="${domo}" fill="${c}"/><path d="M118 86 Q140 58 162 86 Z" fill="#${o.cabeloCor}"/><path d="M118 86 Q140 58 162 86" stroke="${sombra}" stroke-width="3" fill="none"/><rect x="120" y="76" width="40" height="6" rx="3" fill="${sombra}"/><circle cx="140" cy="34" r="5" fill="${sombra}"/>`;
  if(o.chapeu==='gorro')return`<path d="M84 76 Q82 24 140 22 Q198 24 196 76 Z" fill="${c}"/>${[104,122,140,158,176].map(x=>`<path d="M${x} ${x===140?24:30} Q${x+(x-140)*.1} 50 ${x+(x-140)*.12} 70" stroke="${sombra}" stroke-width="3" fill="none"/>`).join('')}<path d="M80 88 Q140 72 200 88 L200 66 Q140 50 80 66 Z" fill="${c}"/><path d="M80 88 Q140 72 200 88 L200 66 Q140 50 80 66 Z" fill="${sombra}"/><circle cx="140" cy="20" r="13" fill="${c}"/><circle cx="140" cy="20" r="13" fill="#fff" opacity=".25"/>`;
  if(o.chapeu==='caido')return`<path d="M84 72 Q78 20 132 12 Q190 6 212 42 Q218 62 198 72 Z" fill="${c}"/><path d="M150 16 Q178 30 190 62 M118 16 Q128 40 126 66" stroke="${sombra}" stroke-width="3" fill="none"/><path d="M80 90 Q140 74 200 90 L200 66 Q140 52 80 66 Z" fill="${c}"/><path d="M80 90 Q140 74 200 90 L200 66 Q140 52 80 66 Z" fill="${sombra}"/>${[88,98,108,118,128,138,148,158,168,178,190].map(x=>{const k=((x-140)/60)**2;return`<path d="M${x} ${66-7*(1-k)+3} V${90-8*(1-k)-3}" stroke="${sombra}" stroke-width="2"/>`;}).join('')}`;
  if(o.chapeu==='bucket')return`<path d="M86 86 Q88 30 140 30 Q192 30 194 86 Z" fill="${c}"/><path d="M66 98 Q140 66 214 98 Q200 106 188 92 Q140 80 92 92 Q80 106 66 98 Z" fill="${c}"/><path d="M90 74 Q140 62 190 74" stroke="${sombra}" stroke-width="5" fill="none"/>`;
  if(o.chapeu==='palha')return`<ellipse cx="140" cy="82" rx="94" ry="17" fill="#E9C46A"/><ellipse cx="140" cy="82" rx="94" ry="17" fill="none" stroke="#C9A227" stroke-width="3"/><path d="M92 80 Q94 30 140 28 Q186 30 188 80 Z" fill="#E9C46A"/>${[44,56].map(y=>`<path d="M98 ${y} Q140 ${y-8} 182 ${y}" stroke="#C9A227" stroke-width="2" fill="none"/>`).join('')}<path d="M92 80 Q140 70 188 80 L188 66 Q140 56 92 66 Z" fill="${c}"/>`;
  if(o.chapeu==='fone')return`<path d="M80 104 Q76 22 140 20 Q204 22 200 104" stroke="${c}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M80 104 Q76 22 140 20 Q204 22 200 104" stroke="${sombra}" stroke-width="9" fill="none" stroke-linecap="round"/><rect x="62" y="94" width="26" height="44" rx="11" fill="${c}"/><rect x="192" y="94" width="26" height="44" rx="11" fill="${c}"/><rect x="80" y="100" width="8" height="32" rx="4" fill="${sombra}"/><rect x="192" y="100" width="8" height="32" rx="4" fill="${sombra}"/>`;
  if(o.chapeu==='coroa')return`<g transform="rotate(-10 140 40)"><path d="M104 62 L108 22 L124 42 L140 14 L156 42 L172 22 L176 62 Z" fill="#F5C842" stroke="#B8860B" stroke-width="3" stroke-linejoin="round"/><circle cx="140" cy="48" r="5" fill="#E74C3C"/><circle cx="120" cy="52" r="3.5" fill="#3B82F6"/><circle cx="160" cy="52" r="3.5" fill="#3B82F6"/></g>`;
  return'';
}

// ── cfg (ids do catálogo) → o formato que as funções acima usam ──
function paraDesenho(cfg,semente){
  const c=BL.normalizarCfg(cfg,BL.CATALOGO.map(i=>i.id)); // aqui só valida forma; quem tem o quê é conferido antes
  const it=s=>BL.item(c.veste[s]);
  const o={pele:c.pele,cabelo:c.cabelo,cabeloCor:c.cabeloCor,olhos:c.olhos,boca:c.boca,barba:c.barba,
    oculos:it('oculos')?.peca||'nenhum',manga:it('manga')?.peca||'lisa',desenho:it('peito')?.peca||'nenhum',
    numero:1+BL.hashStr(semente)%99,chapeu:'nenhum',chapeuCor:'#2A52C4',cabeloDB:null,
    cores:{},est:{},cor2:{},rar:{},neon:{}};
  for(const s of ['cima','baixo','pes','chapeu']){
    const i=it(s);
    if(!i){o.cores[s]='#2A52C4';o.est[s]='liso';o.cor2[s]='#F8FAFC';o.rar[s]='comum';continue;}
    o.rar[s]=i.cor==='epico'?'epico':i.cor==='lend'?'lend':'comum';
    o.cores[s]=i.cor&&i.cor.startsWith('#')?i.cor:'#2A52C4';
    o.est[s]=i.est||'liso';
    o.cor2[s]=i.cor2||(s==='cima'&&i.peca==='blazer'?'#DC2626':'#F8FAFC');
    if(s==='chapeu'){
      if(BL.DB_CHAPEU[i.peca]){o.cabeloDB=BL.DB_CHAPEU[i.peca];o.chapeuCor=o.cores.chapeu;}
      else o.chapeu=i.peca;
    }else o[s]=i.peca;
  }
  return o;
}
// cada boneco ganha um prefixo próprio nos ids (assim vários na mesma tela não se misturam)
function prefixar(svg,p){
  return svg.replace(/\bid="([^"]+)"/g,(m,id)=>`id="${p}${id}"`).replace(/url\(#([^)]+)\)/g,(m,id)=>`url(#${p}${id})`).replace(/(xlink:)?href="#([^"]+)"/g,(m,x,id)=>`${x||''}href="#${p}${id}"`);
}
const CACHE=new Map();let VEZ=0; // cada desenho na tela ganha ids novos, mesmo vindo do cache
function desenhar(cfg,opts={}){
  const contorno=opts.contorno===undefined?'natural':opts.contorno,classe=opts.classe||'';
  const semente=opts.semente||String((cfg&&cfg.pele)||'')+((cfg&&cfg.cabelo)||'');
  const chave=JSON.stringify([cfg,contorno,classe,semente]);
  const pfx=()=>'b'+BL.hashStr(semente+'|'+contorno).toString(36)+'x'+(++VEZ).toString(36)+'-';
  if(CACHE.has(chave))return CACHE.get(chave).replaceAll('bnPFX-',pfx());
  const o=paraDesenho(cfg,semente);o._semente=semente;o._id='';
  const emote=BL.item(cfg&&cfg.emote);
  const cls=['fig',classe,emote&&emote.slot==='emote'?'emote-'+emote.peca:''].filter(Boolean).join(' ');
  CONTORNO=FILTRO[contorno]?contorno:false;
  let svg;
  try{
    const b=corpo(o);
    svg=`<svg class="${cls}" viewBox="40 6 200 480" xmlns="http://www.w3.org/2000/svg">
    <defs>
      ${CONTORNO?`<filter id="ct" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB">${FILTRO[CONTORNO]}</filter>`:''}
      <linearGradient id="lend" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F5C842"/><stop offset=".5" stop-color="#FF7A59"/><stop offset="1" stop-color="#E64980"/></linearGradient>
      <linearGradient id="epi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7C3AED"/><stop offset="1" stop-color="#0EA5E9"/></linearGradient>
      ${b.defs}${padrao('esth',o.est.chapeu,o.cor2.chapeu)}
    </defs>
    <ellipse cx="140" cy="476" rx="70" ry="8" fill="rgba(0,0,0,.25)"/>
    ${b.antes}${b.tronco}${b.bE}${b.bD}
    ${cabeca(o)}
    ${chapeuNosso(o)}
  </svg>`;
  }finally{CONTORNO='natural';}
  svg=prefixar(svg,'bnPFX-');
  if(CACHE.size>400)CACHE.clear();
  CACHE.set(chave,svg);
  return svg.replaceAll('bnPFX-',pfx());
}
// só a cabeça (para lugares pequenos)
function cabecaSo(cfg,opts={}){
  return desenhar(cfg,opts).replace('viewBox="40 6 200 480"','viewBox="40 20 200 200"');
}
const API={desenhar,cabeca:cabecaSo,limparCache:()=>CACHE.clear()};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else raiz.BonecoDesenho=API;
})(typeof window!=='undefined'?window:globalThis);
