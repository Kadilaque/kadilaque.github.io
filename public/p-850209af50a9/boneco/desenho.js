// Desenho do boneco com as peças do ChatGPT (boneco/pecas, geradas por _molde-chatgpt/separar-pecas.py).
// Precisa de: window.BONECO_PECAS (pecas/pecas.js) e window.BonecoLoja (catalogo.js).
// As peças são cinza e o código põe a cor na hora, então não existe um arquivo para cada cor.
// desenhar(cfg) devolve o HTML de uma <boneco-fig>, que se pinta sozinha quando entra na tela.
(function(raiz){
'use strict';
const NODE=typeof module!=='undefined'&&module.exports;
const BL=NODE?require('./catalogo.js'):raiz.BonecoLoja;
const PECAS=NODE?require('./pecas/pecas.js'):raiz.BONECO_PECAS;
const P=n=>PECAS[n]||{};
const W=384;                              // largura da tela onde todas as peças se encaixam
const RECORTE={                           // x, y, largura, altura
  tudo:[0,5,384,960],rosto:[42,85,300,300],barba:[37,110,310,310],cabelo:[7,0,370,370],
  cima:[22,330,340,340],peito:[72,390,240,240],baixo:[12,560,360,360],pes:[72,745,240,240]};
const PEITO_Y={camiseta:490,longa:485,regata:525,cropped:462,time:510,moletom:490,sueter:500,polo:535}; // onde o adesivo fica em cada blusa
const ADESIVO={arteCisne:'emblema-cisne',arteEntrega:'encomenda',arteNoite:'predio'};
const NOME={caido:'gorro-caido',boneTras:'bone-tras',socialB:'social',socialP:'social',grauRedondo:'grau-redondo'};
const arquivo=(slot,peca)=>slot+'-'+(NOME[peca]||peca);

const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const lum=h=>{const[r,g,b]=rgb(h);return(r*.3+g*.59+b*.11)/255;};
// segunda cor das peças que têm (gravata, cinto, faixa)
function parDe(peca,cor){
  if(peca==='cima-blazer')return cor==='#DC2626'?'#1F2937':'#DC2626';
  if(peca==='baixo-baggy')return cor==='#A16207'?'#1F2937':'#8A5A2B';
  return lum(cor)>.6?'#1F2937':'#F8FAFC';
}

// ── o que desenhar, na ordem (de trás para a frente). Puro: não precisa de tela ──
function camadas(cfgCru){
  const c=BL.normalizarCfg(cfgCru,BL.CATALOGO.map(i=>i.id)),v={}; // só valida a forma; quem tem o quê é conferido antes
  for(const s of BL.SLOTS)v[s]=c.veste[s]?BL.item(c.veste[s]):null;
  const h=x=>'#'+x,cab=h(c.cabeloCor),saida=[];
  const roupa=(slot,it,extra={})=>{
    const nome=arquivo(slot,it.peca),especial=it.cor==='epico'||it.cor==='lend'?it.cor:null;
    const cor=especial?(especial==='epico'?'#7C3AED':'#F5A142'):(it.cor||'#64748B');
    saida.push({nome,cor,par:parDe(nome,cor),especial,est:it.est==='liso'?null:it.est,estCor:it.cor2,...extra});
  };
  saida.push({nome:'corpo',cor:h(c.pele)},{nome:'olhos-'+c.olhos},{nome:'boca-'+c.boca});
  const barra=P(arquivo('baixo',v.baixo.peca)).barra||0;
  roupa('pes',v.pes,barra>780?{desde:barra-16}:{});            // calça comprida cobre o cano da bota
  roupa('baixo',v.baixo);
  roupa('cima',v.cima,{tecido:v.tecido?'tecido-'+v.tecido.peca:null,
    adesivo:v.peito&&!v.tecido&&PEITO_Y[v.cima.peca]?{nome:'adesivo-'+(ADESIVO[v.peito.peca]||v.peito.peca),y:PEITO_Y[v.cima.peca]}:null});
  if(c.barba!=='nenhuma')saida.push({nome:'barba-'+c.barba,cor:cab});
  if(c.bigode!=='nenhum')saida.push({nome:'bigode-'+c.bigode,cor:cab});
  const pano=c.cabelo==='hijab'||c.cabelo==='turbante';
  // com hijab ou turbante só cabem o fone e a coroa por cima
  const ch=v.chapeu&&(!pano||v.chapeu.peca==='fone'||v.chapeu.peca==='coroa')?v.chapeu:null,chNome=ch&&arquivo('chapeu',ch.peca);
  if(c.cabelo!=='careca')saida.push({nome:(pano?'pano-':'cabelo-')+c.cabelo,cor:pano?h(c.panoCor):cab,par:h(c.panoCor),corte:chNome&&P(chNome).corte?chNome+'-corte':null});
  if(v.oculos)saida.push({nome:arquivo('oculos',v.oculos.peca)});
  if(ch)roupa('chapeu',ch);
  return saida;
}

// a peça sozinha, sem o boneco (roleta e guarda-roupa). null = emote que não tem desenho
function camadaDoItem(id){
  const it=BL.item(id);if(!it)return null;
  if(it.slot==='emote')return it.peca==='tchau'||it.peca==='joinha'?{nome:'mao-'+it.peca,cor:'#e0a878'}:null;
  if(it.slot==='peito')return{nome:'adesivo-'+(ADESIVO[it.peca]||it.peca)};
  const veste=it.slot==='tecido'?{cima:'cima.camiseta.branco.liso',tecido:id}:{[it.slot]:id},alvo=it.slot==='tecido'?'cima-camiseta':arquivo(it.slot,it.peca);
  const t=camadas({veste}).find(c=>c.nome===alvo);
  return t?{...t,desde:undefined}:null;
}

// ── daqui para baixo precisa de navegador ──
const PASTA=(()=>{try{return new URL('pecas/',document.currentScript.src).href;}catch(e){return'boneco/pecas/';}})();
const tela=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
const IMG=new Map();
function imagem(src){
  if(!IMG.has(src))IMG.set(src,new Promise((ok,erro)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>{IMG.delete(src);erro(new Error('boneco: não abriu '+src.slice(0,80)));};i.src=src;}));
  return IMG.get(src);
}
const peca=n=>imagem(PASTA+n+'.webp');
// guarda desenhos prontos até um limite de pixels (os mais antigos saem)
function guarda(limite){const m=new Map();let tot=0;return{
  get(k){const v=m.get(k);if(v){m.delete(k);m.set(k,v);}return v;},
  set(k,v){tot+=v.width*v.height;m.set(k,v);while(tot>limite&&m.size>1){const[a,b]=m.entries().next().value;m.delete(a);tot-=b.width*b.height;}},
  clear(){m.clear();tot=0;}};}
const PINTADAS=guarda(14e6),PRONTOS=guarda(14e6),FAZENDO=new Map();

// estampa = desenho repetido por cima da cor
function padrao(est,c2){return{
  listras:`<pattern id="p" width="20" height="20" patternUnits="userSpaceOnUse" patternTransform="scale(1.7)"><rect width="20" height="7" fill="${c2}"/></pattern>`,
  xadrez:`<pattern id="p" width="28" height="28" patternUnits="userSpaceOnUse" patternTransform="scale(1.7)"><rect width="12" height="28" fill="${c2}" opacity=".4"/><rect width="28" height="12" fill="${c2}" opacity=".4"/><path d="M19 0V28M0 19H28" stroke="${c2}" stroke-width="1.6" opacity=".7"/></pattern>`,
  poa:`<pattern id="p" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="scale(1.7)"><circle cx="5" cy="5" r="3.2" fill="${c2}"/><circle cx="14" cy="14" r="3.2" fill="${c2}"/></pattern>`,
  camuflado:`<pattern id="p" width="64" height="64" patternUnits="userSpaceOnUse" patternTransform="scale(1.5)"><path d="M4 8 Q16 0 26 8 Q30 20 18 22 Q6 24 4 8Z M38 30 Q52 22 60 34 Q58 46 46 44 Q34 42 38 30Z M10 40 Q20 36 24 46 Q20 58 10 54 Q2 48 10 40Z" fill="${c2}" opacity=".65"/><path d="M34 4 Q44 2 46 12 Q40 20 32 14Z M22 28 Q30 26 30 34 Q24 38 20 34Z M46 52 Q56 50 58 60 Q50 64 44 60Z" fill="#000" opacity=".35"/></pattern>`,
  tiedye:`<pattern id="p" width="84" height="84" patternUnits="userSpaceOnUse" patternTransform="translate(192 480) scale(1.7) translate(-42 -42)"><circle cx="42" cy="42" r="40" fill="#F15BB5" opacity=".55"/><circle cx="42" cy="42" r="28" fill="#FEE440" opacity=".6"/><circle cx="42" cy="42" r="15" fill="#00BBF9" opacity=".65"/><g fill="#9B5DE5" opacity=".6"><circle r="20"/><circle cx="84" cy="84" r="20"/><circle cx="84" r="20"/><circle cy="84" r="20"/></g></pattern>`,
  oncinha:`<pattern id="p" width="34" height="34" patternUnits="userSpaceOnUse" patternTransform="scale(1.4)"><path d="M5 8 Q10 2 16 7 Q18 14 11 15 Q4 15 5 8Z M21 22 Q27 17 31 23 Q31 30 25 30 Q19 29 21 22Z" fill="${c2}" opacity=".85"/><path d="M4 7 Q10 0 17 6 M16 9 Q18 15 10 16 M20 21 Q27 15 32 22 M31 26 Q30 31 24 31" stroke="#2B1B10" stroke-width="2.6" fill="none" stroke-linecap="round"/></pattern>`
}[est]||'';}
const DEGRADE={
  lend:'<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F5C842"/><stop offset=".5" stop-color="#FF7A59"/><stop offset="1" stop-color="#E64980"/></linearGradient>',
  epico:'<linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7C3AED"/><stop offset="1" stop-color="#0EA5E9"/></linearGradient>'};
// o "pano" que cobre a peça quando ela não é de uma cor lisa só
async function panoDe(t,x,[cx,cy,w,h]){
  if(t.tecido){
    const im=await peca(t.tecido),e=x.createPattern(im,'repeat'),k=t.tecido==='tecido-faixas'?.5:.4;
    e.setTransform(new DOMMatrix().translate(W/2-cx,-cy).scale(k).translate(-256,0));x.fillStyle=e;x.fillRect(0,0,w,h);return;
  }
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${cx} ${cy} ${w} ${h}"><defs>${t.especial?DEGRADE[t.especial]:''}${t.est?padrao(t.est,t.estCor||'#F8FAFC'):''}</defs><rect x="${cx}" y="${cy}" width="${w}" height="${h}" fill="${t.especial?'url(#g)':t.cor}"/>${t.est?`<rect x="${cx}" y="${cy}" width="${w}" height="${h}" fill="url(#p)"/>`:''}</svg>`;
  x.drawImage(await imagem('data:image/svg+xml,'+encodeURIComponent(svg)),0,0);
}
// Pinta a peça: o cinza base vira a cor (mais escuro = sombra, mais claro = luz), a parte ciano vira a
// segunda cor e, nas peças marcadas "branco", o branco puro (sola, camisa por baixo) continua branco.
async function pintada(t){
  const info=P(t.nome);
  if(info.natural||!t.cor)return peca(t.nome);
  const k=[t.nome,t.cor,info.cor2?t.par:'',t.especial||'',t.est||'',t.estCor||'',t.tecido||''].join('|');
  const ja=PINTADAS.get(k);if(ja)return ja;
  const img=await peca(t.nome),[,,w,h]=info.caixa||[0,0,img.width,img.height],c=tela(w,h),x=c.getContext('2d',{willReadFrequently:true});
  const temPano=t.tecido||t.especial||t.est;let pano=null;
  try{
    if(temPano){await panoDe(t,x,info.caixa);pano=x.getImageData(0,0,w,h).data;x.clearRect(0,0,w,h);}
    x.drawImage(img,0,0);
    const d=x.getImageData(0,0,w,h),a=d.data,A=rgb(t.cor),B=info.cor2&&t.par?rgb(t.par):null,base=info.base||128,luz=pano?.45:.32+.53*lum(t.cor);
    for(let i=0;i<a.length;i+=4){
      if(!a[i+3])continue;
      const r=a[i],g=a[i+1],b=a[i+2];let s=0;
      if(B){s=Math.max(0,Math.min(g,b)-r)/255;if(s<.06)s=0;}
      if(!s&&Math.max(r,g,b)-Math.min(r,g,b)>40)continue;      // cor própria (sola caramelo)
      const L=s?Math.min(255,r/Math.max(1-s,.05)):(r+g+b)/3,br=info.branco?Math.min(1,Math.max(0,(L-215)/25)):0;
      for(let j=0;j<3;j++){
        const q=pano?pano[i+j]:A[j];let v=L<=base?q*L/base:q+(255-q)*(L-base)/(255-base)*luz;
        v=v*(1-br)+L*br;a[i+j]=s?v*(1-s)+B[j]*s:v;
      }
    }
    x.putImageData(d,0,0);
  }catch(e){
    // página aberta direto do arquivo (sem servidor): o navegador não deixa ler os pixels; pinta multiplicando
    if(e.name!=='SecurityError')throw e;
    const m=tela(w,h),y=m.getContext('2d');y.filter='brightness(1.45)';y.drawImage(img,0,0);y.filter='none';y.globalCompositeOperation='multiply';y.fillStyle=t.cor;y.fillRect(0,0,w,h);
    y.globalCompositeOperation='destination-in';y.drawImage(img,0,0);return m;
  }
  PINTADAS.set(k,c);return c;
}
// peça pronta para colar: [imagem, x, y]
async function camadaPronta(t){
  const im=await pintada(t),[x0,y0,w,h]=P(t.nome).caixa||[0,0,im.width,im.height];
  if(!t.adesivo&&!t.corte&&!t.desde)return[im,x0,y0];
  const c=tela(w,h),x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(im,0,0);
  if(t.desde)x.clearRect(0,0,w,t.desde-y0);
  if(t.adesivo){const ad=await peca(t.adesivo.nome),e=78/Math.max(ad.width,ad.height);x.globalCompositeOperation='source-atop';x.drawImage(ad,W/2-x0-ad.width*e/2,t.adesivo.y-y0-ad.height*e/2,ad.width*e,ad.height*e);}
  if(t.corte){const q=P(t.corte).caixa;x.globalCompositeOperation='destination-out';x.drawImage(await peca(t.corte),q[0]-x0,q[1]-y0);}
  return[c,x0,y0];
}
async function montar(cfg,recorte,larg){
  const prontas=await Promise.allSettled(camadas(cfg).map(camadaPronta)),[rx,ry,rw,rh]=RECORTE[recorte],e=larg/rw;
  const c=tela(larg,Math.round(rh*e)),x=c.getContext('2d');x.imageSmoothingQuality='high';
  if(recorte==='tudo'){x.save();x.translate(larg/2,(945-ry)*e);x.scale(1,.12);x.fillStyle='rgba(0,0,0,.25)';x.beginPath();x.arc(0,0,130*e,0,7);x.fill();x.restore();}
  let falhou=false;
  for(const p of prontas){
    if(p.status==='rejected'){falhou=true;console.warn(p.reason);continue;} // faltou uma peça: desenha o resto
    const[im,x0,y0]=p.value;x.drawImage(im,(x0-rx)*e,(y0-ry)*e,im.width*e,im.height*e);
  }
  c.falhou=falhou;return c;
}
async function montarItem(id,larg){
  const c=tela(larg,larg),[im]=await camadaPronta(camadaDoItem(id)),x=c.getContext('2d'),e=Math.min((larg-8)/im.width,(larg-8)/im.height,1.6);
  x.imageSmoothingQuality='high';x.drawImage(im,(larg-im.width*e)/2,(larg-im.height*e)/2,im.width*e,im.height*e);return c;
}
function pronto(chave){
  const [cfg,recorte,larg]=JSON.parse(chave);
  if(!FAZENDO.has(chave))FAZENDO.set(chave,(recorte==='item'?montarItem(cfg,larg):montar(cfg,recorte,larg)).then(c=>{if(!c.falhou)PRONTOS.set(chave,c);return c;}).finally(()=>FAZENDO.delete(chave)));
  return FAZENDO.get(chave);
}
if(!NODE&&raiz.customElements&&!customElements.get('boneco-fig')){
  customElements.define('boneco-fig',class extends HTMLElement{
    connectedCallback(){
      if(this.firstChild)return;
      const chave=this.dataset.b,c=document.createElement('canvas');this.append(c);
      const cola=p=>{c.width=p.width;c.height=p.height;c.getContext('2d').drawImage(p,0,0);};
      const ja=PRONTOS.get(chave);
      this.feito=ja?(cola(ja),Promise.resolve()):pronto(chave).then(cola).catch(e=>console.warn('boneco',e));
      const m=this.dataset.mao;
      if(m){const mao=document.createElement('canvas');mao.className='mao';this.append(mao);
        const pele='#'+JSON.parse(chave)[0].pele;
        pintada({nome:'mao-'+m,cor:pele}).then(p=>{mao.width=p.width;mao.height=p.height;mao.getContext('2d').drawImage(p,0,0);}).catch(e=>console.warn('boneco',e));}
    }
  });
}
const esc=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
// opts: classe ('danca' faz dançar), recorte (um nome de RECORTE), larg (largura do desenho em pixels)
function desenhar(cfg,opts={}){
  const c=BL.normalizarCfg(cfg,BL.CATALOGO.map(i=>i.id)),em=c.emote&&BL.item(c.emote).peca,recorte=RECORTE[opts.recorte]?opts.recorte:'tudo';
  const chave=JSON.stringify([{...c,emote:null},recorte,opts.larg||(recorte==='tudo'?320:180)]);
  const inteiro=recorte==='tudo',cls=[inteiro?'fig':'fig-mini',opts.classe,inteiro&&em?'emote-'+em:''].filter(Boolean).join(' ');
  return`<boneco-fig class="${esc(cls)}" data-b="${esc(chave)}"${inteiro&&(em==='tchau'||em==='joinha')?` data-mao="${em}"`:''}></boneco-fig>`;
}
const ICONE_EMOTE={pulinho:'ti-arrow-big-up-lines',danca:'ti-music'};
function desenharItem(id,larg=160){
  if(!camadaDoItem(id)){const it=BL.item(id);return`<span class="fig-item so-icone"><i class="ti ${ICONE_EMOTE[it&&it.peca]||'ti-shirt'}"></i></span>`;}
  return`<boneco-fig class="fig-item" data-b="${esc(JSON.stringify([id,'item',larg]))}"></boneco-fig>`;
}
// espera os desenhos de dentro de um elemento (no máximo ms)
const esperar=(el,ms)=>Promise.race([Promise.all([...el.querySelectorAll('boneco-fig')].map(f=>f.feito)),new Promise(r=>setTimeout(r,ms))]);
const API={desenhar,desenharItem,esperar,camadas,camadaDoItem,RECORTE,ACEITA_ADESIVO:Object.keys(PEITO_Y),limparCache:()=>{PINTADAS.clear();PRONTOS.clear();}};
if(NODE)module.exports=API;else raiz.BonecoDesenho=API;
})(typeof window!=='undefined'?window:globalThis);
