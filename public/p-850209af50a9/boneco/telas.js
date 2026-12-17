// Telas do boneco na prévia: quem veste o quê, guardado só neste navegador (localStorage).
// Usa os globais da prévia (EU, toast, $...) — por isso é carregado depois do script principal.
(function(){
'use strict';
const L=window.BonecoLoja;
const ler=k=>{try{return JSON.parse(localStorage.getItem(k));}catch(e){return null;}};
const gravar=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true;}catch(e){return false;}};

window.carteiraDe=function(login){
  if(login===EU)return L.normalizarCarteira(ler('previa_carteira_'+login));
  const m=L.cfgDeMentira(login);return{...L.carteiraVazia(),itens:m.itens};
};
// itens que a pessoa pode vestir = kit (grátis) + o que ganhou/comprou
window.itensDe=login=>[...new Set([...L.KIT,...carteiraDe(login).itens])];
window.cfgDe=function(login){
  if(login===EU){const c=ler('previa_boneco_'+login);return L.normalizarCfg(c&&typeof c==='object'?c:L.cfgPadrao(login),itensDe(login));}
  return L.cfgDeMentira(login).cfg;
};
window.temBoneco=login=>login===EU?!!ler('previa_boneco_'+login):true;
window.salvarBoneco=cfg=>gravar('previa_boneco_'+EU,L.normalizarCfg(cfg,itensDe(EU)));
window.salvarCarteira=c=>gravar('previa_carteira_'+EU,L.normalizarCarteira(c));

// ── CRIADOR / GUARDA-ROUPA ──
const NOME_ROSTO={
  olhos:{default:'Normal',happy:'Feliz',wink:'Piscando',squint:'Apertado',side:'De lado',surprised:'Surpreso',hearts:'Apaixonado',winkWacky:'Maluquinho'},
  bocas:{smile:'Sorriso',default:'Normal',twinkle:'Sorrisinho',tongue:'Língua',serious:'Sério',eating:'Comendo'},
  barbas:{nenhuma:'Nenhuma',beardLight:'Rala',beardMedium:'Média',beardMajestic:'Cheia',moustacheFancy:'Bigode fino',moustacheMagnum:'Bigodão'}
};
const NOME_SLOT={cima:'Parte de cima',baixo:'Parte de baixo',pes:'Calçado',chapeu:'Chapéu',manga:'Manga',peito:'Desenho no peito',oculos:'Óculos'};
const OPCIONAL=['chapeu','manga','peito','oculos'];
const RAR_COR={comum:'#94A3B8',raro:'#3B82F6',epico:'#A855F7',lend:'#F5C842'};
let CR=null; // {modo, cfg, aba, contorno, danca}
const bolinha=r=>`<i class="cr-rar" style="background:${RAR_COR[r]}" title="${L.RAR_NOME[r]}"></i>`;
const NOME_CABELO={shortFlat:'Curto liso',shortRound:'Curto redondo',shortWaved:'Curto ondulado',shortCurly:'Curto cacheado',theCaesar:'Baixinho',theCaesarAndSidePart:'Baixinho com risca',
  sides:'Só dos lados',shavedSides:'Raspado dos lados',fro:'Black power',froBand:'Black power com faixa',dreads:'Dreads',dreads01:'Dreads curtos',frizzle:'Crespo',shaggy:'Desfiado',
  shaggyMullet:'Mullet',bob:'Chanel',bun:'Coque',curly:'Cacheado',curvy:'Ondulado longo',bigHair:'Volumoso',longButNotTooLong:'Médio',miaWallace:'Franja reta',
  straight01:'Liso longo',straight02:'Liso longo II',straightAndStrand:'Liso com mecha',frida:'Trança com flores',hijab:'Hijab',turban:'Turbante'};
function pilulas(chave,lista,nomes,ativo){
  return lista.map(v=>`<button class="pilula${ativo===v?' on':''}" data-cr="${chave}" data-v="${v}">${nomes?nomes[v]||v:v}</button>`).join('');
}
function bolinhasCor(chave,lista,ativo){
  return lista.map(v=>`<button class="cr-cor${ativo===v?' on':''}" data-cr="${chave}" data-v="${v}" style="background:#${v}" aria-label="Cor ${v}"></button>`).join('');
}
function abaRosto(c){
  const R=L.ROSTO;
  return `<div class="rot">Pele</div><div class="cr-ops">${bolinhasCor('pele',R.peles,c.pele)}</div>
    <div class="rot">Cabelo</div><div class="cr-ops">${pilulas('cabelo',R.cabelos,NOME_CABELO,c.cabelo)}</div>
    <div class="rot">Cor do cabelo</div><div class="cr-ops">${bolinhasCor('cabeloCor',R.cabeloCores,c.cabeloCor)}</div>
    <div class="rot">Olhos</div><div class="cr-ops">${pilulas('olhos',R.olhos,NOME_ROSTO.olhos,c.olhos)}</div>
    <div class="rot">Boca</div><div class="cr-ops">${pilulas('boca',R.bocas,NOME_ROSTO.bocas,c.boca)}</div>
    <div class="rot">Barba</div><div class="cr-ops">${pilulas('barba',R.barbas,NOME_ROSTO.barbas,c.barba)}</div>`;
}
function abaRoupa(c){
  const tem=itensDe(EU).map(id=>L.item(id)).filter(Boolean);
  const grupo=slot=>{
    const meus=tem.filter(i=>i.slot===slot);
    const nenhum=OPCIONAL.includes(slot)?`<button class="pilula${!c.veste[slot]?' on':''}" data-cr="veste" data-slot="${slot}" data-v="">Nenhum</button>`:'';
    const bts=meus.map(i=>`<button class="pilula${c.veste[slot]===i.id?' on':''}" data-cr="veste" data-slot="${slot}" data-v="${i.id}">${bolinha(i.rar)}${i.nome}</button>`).join('');
    return `<div class="rot">${NOME_SLOT[slot]} <small class="rot-dir">${meus.length}</small></div><div class="cr-ops">${nenhum}${bts||'<span class="cr-vazio">Ganhe na Loja</span>'}</div>`;
  };
  const emotes=tem.filter(i=>i.slot==='emote');
  return L.SLOTS.map(grupo).join('')+`<div class="rot">Emote favorito <small class="rot-dir">toca quando passam o mouse no seu boneco</small></div>
    <div class="cr-ops"><button class="pilula${!c.emote?' on':''}" data-cr="emote" data-v="">Nenhum</button>${emotes.map(i=>`<button class="pilula${c.emote===i.id?' on':''}" data-cr="emote" data-v="${i.id}">${bolinha(i.rar)}${i.nome}</button>`).join('')||''}</div>
    ${emotes.length?'':'<div class="cr-vazio" style="margin-top:6px">Emotes saem na Loja.</div>'}`;
}
function desenharCriador(){
  const c=CR.cfg,el=document.getElementById('modal-criador-in');
  const fig=BonecoDesenho.desenhar(c,{semente:EU,contorno:CR.contorno?'natural':false,classe:CR.danca?'danca':''});
  const rolagem=el.querySelector('.cr-lado')?.scrollTop||0;
  el.innerHTML=`<div class="painel-cab"><i class="ti ti-shirt" style="color:var(--azul)"></i><span style="font-size:15px">${CR.modo==='primeiro'?'Crie seu boneco':'Meu boneco'}</span><div class="espaco"></div>
      ${CR.modo==='primeiro'?'':'<button class="btn-ic" data-cr="fechar" aria-label="Fechar"><i class="ti ti-x"></i></button>'}</div>
    <div class="cr-corpo">
      <div class="cr-palco"><div class="boneco">${fig}</div>
        <div class="cr-bts"><button class="pilula${CR.danca?' on':''}" data-cr="danca"><i class="ti ti-music"></i> Dancinha</button><button class="pilula" data-cr="contorno"><i class="ti ti-pencil"></i> ${CR.contorno?'Tirar contorno':'Pôr contorno'}</button></div>
        ${CR.modo==='primeiro'?'<p class="cr-dica">Corpo e rosto são livres. As roupas do começo são o kit básico — o resto você ganha trabalhando e troca na Loja.</p>':''}</div>
      <div class="cr-lado"><div class="abas"><button class="aba${CR.aba==='rosto'?' on':''}" data-cr="aba" data-v="rosto">Rosto</button><button class="aba${CR.aba==='roupa'?' on':''}" data-cr="aba" data-v="roupa">Roupa</button></div>
        ${CR.aba==='rosto'?abaRosto(c):abaRoupa(c)}</div>
    </div>
    <div class="painel-pe">${CR.modo==='primeiro'?'<button class="btn" data-cr="depois">Fazer depois</button>':''}<button class="btn pri" data-cr="pronto"><i class="ti ti-check"></i> Pronto</button></div>`;
  const lado=el.querySelector('.cr-lado');if(lado)lado.scrollTop=rolagem;
}
window.abrirCriador=function(modo){
  const m=document.getElementById('modal-perfil');if(m)m.classList.remove('on');
  CR={modo:modo==='primeiro'?'primeiro':'editar',cfg:JSON.parse(JSON.stringify(cfgDe(EU))),aba:'rosto',contorno:true,danca:false};
  desenharCriador();document.getElementById('modal-criador').classList.add('on');
};
window.fecharCriador=function(){document.getElementById('modal-criador').classList.remove('on');CR=null;};
function pronto(){
  const primeiro=CR.modo==='primeiro';
  if(primeiro){const c=carteiraDe(EU);c.itens=[...new Set([...L.KIT,...c.itens])];salvarCarteira(c);}
  const ok=salvarBoneco(CR.cfg);fecharCriador();
  if(!ok){toast('Não deu pra guardar neste navegador.');return;}
  toast(primeiro?'Boneco pronto! Ganhe moedas trabalhando e passe na Loja.':'Boneco salvo.');
  if(typeof RENDER!=='undefined'&&RENDER[telaAtual])RENDER[telaAtual]();
}
document.getElementById('modal-criador').addEventListener('click',e=>{
  const b=e.target.closest('[data-cr]');if(!b||!CR)return;
  const k=b.dataset.cr,v=b.dataset.v;
  if(k==='fechar'||k==='depois'){fecharCriador();return;}
  if(k==='pronto'){pronto();return;}
  if(k==='aba')CR.aba=v;
  else if(k==='danca')CR.danca=!CR.danca;
  else if(k==='contorno')CR.contorno=!CR.contorno;
  else if(k==='veste')CR.cfg.veste[b.dataset.slot]=v||null;
  else if(k==='emote')CR.cfg.emote=v||null;
  else CR.cfg[k]=v;
  desenharCriador();
});
// ── LOJA ──
window.MES_LANCAMENTO_LOJA='2026-11';
window.saldoDeEu=()=>L.saldo({fechados:MESES_FECHADOS,atual:MES_ATUAL,login:EU,lancamento:MES_LANCAMENTO_LOJA,carteira:carteiraDe(EU)});
const RAR_CSS={comum:'#64748B',raro:'#3B82F6',epico:'#A855F7',lend:'#F5C842'};
let LJ_ABA='vitrine',SORTEANDO=false;
const nfmt=n=>Number(n).toLocaleString('pt-BR');
const selo=r=>`<span class="lj-rar ${r}" style="--rc:${RAR_CSS[r]}">${L.RAR_NOME[r]}</span>`;
// a peça vestida no boneco da pessoa (emote vira o emote favorito, dançando)
function provar(it){
  const c=JSON.parse(JSON.stringify(cfgDe(EU)));
  if(it.slot==='emote')c.emote=it.id;
  else{c.veste[it.slot]=it.id;if(it.slot==='manga'&&!['longa','moletom','jaqueta','social','sueter','puffer','blazer'].includes(L.item(c.veste.cima)?.peca))c.veste.cima='cima.longa.preto.liso';
    if(it.slot==='peito'&&!['camiseta','longa','regata','cropped','moletom','sueter'].includes(L.item(c.veste.cima)?.peca))c.veste.cima='cima.camiseta.branco.liso';}
  return c;
}
const figProva=(it,extra='')=>{
  // usa todos os itens do catálogo só para desenhar a prova (não dá nada a ninguém)
  try{return BonecoDesenho.desenhar(provar(it),{semente:EU+'|'+it.id,classe:extra});}catch(e){console.warn(e);return'';}
};
const CAIXA_SVG=`<svg class="cx" viewBox="0 0 120 120" aria-hidden="true"><defs><linearGradient id="ljcx" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7C3AED"/><stop offset="1" stop-color="#0EA5E9"/></linearGradient></defs>
  <rect x="18" y="48" width="84" height="58" rx="8" fill="url(#ljcx)"/><rect x="12" y="34" width="96" height="20" rx="6" fill="#8B5CF6"/><rect x="54" y="34" width="12" height="72" fill="#F5C842"/>
  <path d="M60 34 C44 14 30 22 40 32 Z M60 34 C76 14 90 22 80 32 Z" fill="#F5C842" stroke="#B8860B" stroke-width="2"/><text x="60" y="86" text-anchor="middle" font-size="26" font-weight="700" fill="#fff" font-family="sans-serif">?</text></svg>`;
function diasParaSegunda(){const d=new Date();const n=(8-d.getDay())%7;return n===0?7:n;}
function cabLoja(){
  const sv=L.saldoVisivel(saldoDeEu());
  document.getElementById('lj-sub').textContent='gaste moedas em roupas e emotes';
  document.getElementById('lj-saldo').innerHTML=`<span class="moeda"><i class="ti ti-coin"></i></span><div><b id="lj-moedas">${nfmt(sv)}</b> <span style="font-size:13px">moedas</span><small>1 ponto = 1 moeda · gastar não tira do ranking</small></div>`;
  document.getElementById('lj-abas').innerHTML=[['vitrine','Vitrine'],['caixa','Caixa surpresa'],['guarda','Meu guarda-roupa']].map(([k,n])=>`<button class="aba${LJ_ABA===k?' on':''}" data-lj="aba" data-v="${k}">${n}</button>`).join('');
  return sv;
}
function htmlVitrine(sv){
  const c=carteiraDe(EU),dias=diasParaSegunda();
  const cards=L.vitrineDaSemana(new Date()).map(it=>{
    const ja=c.itens.includes(it.id)||L.KIT.includes(it.id),falta=it.preco-sv;
    const bt=ja?'<div class="lj-ja"><i class="ti ti-check"></i> Já é sua</div>'
      :falta>0?`<button class="btn" disabled>Faltam ${nfmt(falta)} moedas</button>`
      :`<button class="btn pri" data-lj="comprar" data-v="${it.id}">Comprar</button>`;
    return `<div class="lj-card" style="--rc:${RAR_CSS[it.rar]}"><div class="boneco">${figProva(it)}</div>${selo(it.rar)}<div class="nome">${it.nome}</div><div class="lj-preco"><i class="ti ti-coin"></i>${nfmt(it.preco)}</div>${bt}</div>`;
  }).join('');
  return `<p class="lj-dica">Troca toda segunda · faltam ${dias} ${dias===1?'dia':'dias'}. Lendário só sai na caixa surpresa.</p><div class="lj-grade">${cards}</div>`;
}
function htmlCaixa(sv){
  const c=carteiraDe(EU),n=Math.max(0,L.GARANTIA-c.caixasSemEpico),falta=L.PRECO_CAIXA-sv;
  const ult=c.historico.filter(h=>h.tipo==='caixa').slice(0,5).map(h=>{const it=L.item(h.id);if(!it)return'';
    return `<div class="l">${selo(it.rar)}<span>${it.nome}</span><small>${h.repetida?'repetida · +'+L.DEVOLVE_REPETIDA:new Date(h.em).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})}</small></div>`;}).join('');
  return `<div class="lj-caixa-wrap"><div class="lj-caixa">${CAIXA_SVG}
      <div class="lj-preco" style="font-size:18px"><i class="ti ti-coin"></i>${L.PRECO_CAIXA}</div>
      <div class="chances">Comum ${L.CHANCE.comum} % · Raro ${L.CHANCE.raro} % · Épico ${L.CHANCE.epico} % · Lendário ${L.CHANCE.lend} %</div>
      <div class="chances">Repetida devolve ${L.DEVOLVE_REPETIDA} moedas</div>
      <div class="garantia${n===0?' ja':''}" id="lj-garantia">${n===0?'A próxima é Épico garantido!':`Faltam ${n} ${n===1?'caixa':'caixas'} para Épico garantido`}</div>
      ${falta>0?`<button class="btn" id="lj-abrir" disabled>Faltam ${nfmt(falta)} moedas</button>`:`<button class="btn pri" id="lj-abrir" data-lj="abrir"><i class="ti ti-gift"></i> Abrir caixa</button>`}
    </div>
    <div class="lj-hist"><h3>Últimos sorteios</h3>${ult||'<div style="font-size:12.5px;color:var(--txt3)">Nenhuma caixa aberta ainda.</div>'}</div></div>`;
}
function htmlGuarda(){
  const tem=new Set(itensDe(EU)),cont={comum:0,raro:0,epico:0,lend:0};
  for(const id of tem){const it=L.item(id);if(it)cont[it.rar]++;}
  return `<div class="lj-guarda">${Object.entries(cont).map(([r,n])=>`<div class="q" style="border-color:color-mix(in srgb,${RAR_CSS[r]} 45%,var(--borda))"><b>${n}</b><span>${L.RAR_NOME[r]}</span></div>`).join('')}
      <div class="q"><b>${tem.size}</b><span>de ${nfmt(L.CATALOGO.length)} peças</span></div></div>
    <div style="padding:16px 12px"><button class="btn pri" data-lj="guarda"><i class="ti ti-hanger"></i> Abrir guarda-roupa</button></div>`;
}
function renderLoja(){
  const sv=cabLoja();
  document.getElementById('lj-corpo').innerHTML=LJ_ABA==='caixa'?htmlCaixa(sv):LJ_ABA==='guarda'?htmlGuarda():htmlVitrine(sv);
}
RENDER.loja=renderLoja;
// ── sorteio da caixa: trava na hora, cobra uma vez, anima até 3 s (um clique pula) ──
let SORTEIO=null;
function abrirUmaCaixa(){
  if(SORTEANDO)return;
  if(!L.podeGastar(saldoDeEu(),L.PRECO_CAIXA)){toast('Moedas não bastam para a caixa.');return;}
  SORTEANDO=true;
  const b=document.getElementById('lj-abrir');if(b)b.disabled=true;
  const r=L.abrirCaixa(carteiraDe(EU));
  if(!salvarCarteira(r.carteira)){SORTEANDO=false;toast('Não deu pra guardar neste navegador.');renderLoja();return;}
  const el=document.getElementById('lj-sorteio'),it=r.item;
  document.getElementById('lj-sorteio-in').innerHTML=`<div class="brilho" style="--rc:${RAR_CSS[it.rar]}"></div>${CAIXA_SVG.replaceAll('ljcx','ljcx2')}
    <div class="res"><div class="boneco">${figProva(it)}</div>${selo(it.rar)}<h2>${it.nome}</h2>
      ${r.repetida?`<div class="rep">Repetida — +${L.DEVOLVE_REPETIDA} moedas</div>`:''}
      <div class="bts">${r.repetida?'':`<button class="btn pri" data-lj="vestir" data-v="${it.id}">Vestir agora</button>`}<button class="btn" data-lj="fecharSorteio" style="color:#fff">Fechar</button></div></div>
    <div class="pula" id="lj-pula">clique para pular</div>`;
  el.classList.remove('aberta');el.classList.add('on');
  SORTEIO={t:setTimeout(revelar,matchMedia('(prefers-reduced-motion:reduce)').matches?200:2600)};
}
function revelar(){
  if(!SORTEIO)return;clearTimeout(SORTEIO.t);SORTEIO=null;
  const el=document.getElementById('lj-sorteio');el.classList.add('aberta');
  const p=document.getElementById('lj-pula');if(p)p.remove();
  SORTEANDO=false;renderLoja();
}
function fecharSorteio(){revelar();document.getElementById('lj-sorteio').classList.remove('on','aberta');}
document.getElementById('lj-sorteio').addEventListener('click',e=>{
  const b=e.target.closest('[data-lj]');
  if(SORTEIO){revelar();return;}
  if(!b){if(e.target.id==='lj-sorteio')fecharSorteio();return;}
  if(b.dataset.lj==='fecharSorteio')fecharSorteio();
  else if(b.dataset.lj==='vestir'){
    const it=L.item(b.dataset.v),c=JSON.parse(JSON.stringify(cfgDe(EU)));
    if(it.slot==='emote')c.emote=it.id;else c.veste[it.slot]=it.id;
    salvarBoneco(c);fecharSorteio();toast('Vestido! Veja no ranking e no seu perfil.');
  }
});
document.getElementById('t-loja').addEventListener('click',e=>{
  const b=e.target.closest('[data-lj]');if(!b||b.disabled)return;
  const k=b.dataset.lj;
  if(k==='aba'){LJ_ABA=b.dataset.v;renderLoja();}
  else if(k==='guarda')abrirCriador('editar');
  else if(k==='abrir')abrirUmaCaixa();
  else if(k==='comprar'){
    const it=L.item(b.dataset.v);
    if(!it||!L.podeGastar(saldoDeEu(),it.preco)){toast('Moedas não bastam.');renderLoja();return;}
    const c=L.comprar(carteiraDe(EU),it.id);
    if(!c){renderLoja();return;}
    b.disabled=true;
    if(!salvarCarteira(c)){toast('Não deu pra guardar neste navegador.');renderLoja();return;}
    toast('Comprou! Já está no seu guarda-roupa.');renderLoja();
  }
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.getElementById('lj-sorteio').classList.contains('on'))fecharSorteio();});

// primeiro acesso: abre sozinho (a Leitora do scanner não tem boneco)
if(!temBoneco(EU)&&PAPEL!=='scanner')abrirCriador('primeiro');
})();
