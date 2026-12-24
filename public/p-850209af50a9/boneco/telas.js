// Telas do boneco na prévia: quem veste o quê, guardado só neste navegador (localStorage).
// Usa os globais da prévia (EU, toast, $...) — por isso é carregado depois do script principal.
(function(){
'use strict';
const L=window.BonecoLoja;
const ler=k=>{try{return JSON.parse(localStorage.getItem(k));}catch(e){return null;}};
const gravar=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true;}catch(e){return false;}};

window.carteiraDe=function(login){
  if(login===EU)return L.normalizarCarteira(ler('previa2_carteira_'+login));
  const m=L.cfgDeMentira(login);return{...L.carteiraVazia(),itens:m.itens};
};
// itens que a pessoa pode vestir = kit (grátis) + o que ganhou/comprou
window.itensDe=login=>[...new Set([...L.KIT,...carteiraDe(login).itens])];
window.cfgDe=function(login){
  if(login===EU){const c=ler('previa2_boneco_'+login);return L.normalizarCfg(c&&typeof c==='object'?c:L.cfgPadrao(login),itensDe(login));}
  return L.cfgDeMentira(login).cfg;
};
window.temBoneco=login=>login===EU?!!ler('previa2_boneco_'+login):true;
window.salvarBoneco=cfg=>gravar('previa2_boneco_'+EU,L.normalizarCfg(cfg,itensDe(EU)));
window.salvarCarteira=c=>gravar('previa2_carteira_'+EU,L.normalizarCarteira(c));

// ── CRIADOR / GUARDA-ROUPA ──
const NOME_ROSTO={
  olhos:{normal:'Tranquilo',feliz:'Sorrindo',piscando:'Piscando',surpreso:'Surpreso',apertados:'Rindo',lado:'De lado',bravo:'Bravo',cansado:'Cansado'},
  boca:{normal:'Leve',sorriso:'Sorriso',sorrisao:'Sorrisão',seria:'Séria',deboche:'Deboche',lingua:'Língua',comendo:'Mastigando',o:'Surpresa'},
  barba:{nenhuma:'Sem barba','por-fazer':'Por fazer',rala:'Rala',media:'Média',cheia:'Cheia',lenhador:'Lenhador',cavanhaque:'Cavanhaque',desenhada:'Desenhada',costeletas:'Costeletas'},
  bigode:{nenhum:'Sem bigode',chevron:'Grosso',fino:'Fino',enrolado:'Enrolado',cavanhaque:'Mosqueteiro'},
  cabelo:{careca:'Careca',raspado:'Raspado','curto-liso':'Curto liso',topete:'Topete',undercut:'Undercut',navalhado:'Navalhado','crespo-curto':'Crespo curto','curto-cacheado':'Cacheado',moicano:'Moicano',nago:'Nagô',samurai:'Samurai',mullet:'Mullet',repicado:'Repicado',
    'black-power':'Black power','black-faixa':'Black com faixa',dreads:'Dreads','box-braids':'Box braids',cortininha:'Cortininha',chanel:'Chanel',ombros:'Nos ombros','cacheado-medio':'Cachos médios',coque:'Coque',coquinhos:'Coquinhos',rabo:'Rabo de cavalo','comprido-liso':'Comprido',mecha:'Com mecha',ondulado:'Ondulado',hijab:'Hijab',turbante:'Turbante'}
};
const NOME_SLOT={cima:'Parte de cima',baixo:'Parte de baixo',pes:'Calçado',chapeu:'Chapéu',peito:'Adesivo no peito',tecido:'Estampa da blusa',oculos:'Óculos'};
const OPCIONAL=['chapeu','peito','tecido','oculos'];
const RAR_COR={comum:'#94A3B8',raro:'#3B82F6',epico:'#A855F7',lend:'#F5C842'};
const ABAS=[['rosto','Rosto'],['cabelo','Cabelo'],['roupa','Roupa'],['acess','Chapéu e óculos'],['emote','Emote']];
let CR=null; // {modo, cfg, aba, danca}
const bolinha=r=>`<i class="cr-rar" style="background:${RAR_COR[r]}" title="${L.RAR_NOME[r]}"></i>`;
const copia=c=>JSON.parse(JSON.stringify(c));
// miniatura: o próprio boneco vestindo a opção
const mini=(cfg,recorte)=>BonecoDesenho.desenhar(cfg,{recorte});
const cartao=(attrs,ativo,cfg,recorte,nome,rar)=>`<button class="cr-op${ativo?' on':''}" ${attrs}>${mini(cfg,recorte)}<span>${rar?bolinha(rar):''}${nome}</span></button>`;
const titulo=(t,dir='')=>`<div class="rot">${t}${dir?` <small class="rot-dir">${dir}</small>`:''}</div>`;
function bolinhasCor(chave,lista,ativo){
  return lista.map(v=>`<button class="cr-cor${ativo===v?' on':''}" data-cr="${chave}" data-v="${v}" style="background:#${v}" aria-label="Cor ${v}"></button>`).join('');
}
function opcoesRosto(c,k,lista,recorte,limpa={}){
  return `<div class="cr-grade">${lista.map(v=>cartao(`data-cr="${k}" data-v="${v}"`,c[k]===v,{...c,veste:{...c.veste,chapeu:null,...(k==='olhos'?{oculos:null}:{})},...limpa,[k]:v},recorte,NOME_ROSTO[k][v]||v)).join('')}</div>`;
}
function abaRosto(c){
  const R=L.ROSTO;
  return titulo('Pele')+`<div class="cr-ops">${bolinhasCor('pele',R.peles,c.pele)}</div>`
    +titulo('Olhos')+opcoesRosto(c,'olhos',R.olhos,'rosto')
    +titulo('Boca')+opcoesRosto(c,'boca',R.bocas,'rosto',{barba:'nenhuma',bigode:'nenhum'})
    +titulo('Barba')+opcoesRosto(c,'barba',R.barbas,'barba')
    +titulo('Bigode')+opcoesRosto(c,'bigode',R.bigodes,'rosto')
    +(c.barba!=='nenhuma'||c.bigode!=='nenhum'?titulo('Cor do cabelo e da barba')+`<div class="cr-ops">${bolinhasCor('cabeloCor',R.cabeloCores,c.cabeloCor)}</div>`:'');
}
function abaCabelo(c){
  const R=L.ROSTO,pano=c.cabelo==='hijab'||c.cabelo==='turbante';
  return (pano?'':titulo('Cor do cabelo e da barba')+`<div class="cr-ops">${bolinhasCor('cabeloCor',R.cabeloCores,c.cabeloCor)}</div>`)
    +(L.COM_PANO.includes(c.cabelo)?titulo(pano?'Cor do pano':'Cor da faixa')+`<div class="cr-ops">${bolinhasCor('panoCor',R.panoCores,c.panoCor)}</div>`:'')
    +titulo('Cabelo')+opcoesRosto(c,'cabelo',R.cabelos,'cabelo');
}
const RECORTE_SLOT={cima:'cima',baixo:'baixo',pes:'pes',chapeu:'cabelo',peito:'peito',tecido:'cima',oculos:'rosto'};
// uma peça tem várias versões (cor, estampa): primeiro escolhe a peça, depois a versão dela
function grupoRoupa(c,slot){
  const meus=itensDe(EU).map(id=>L.item(id)).filter(i=>i&&i.slot===slot),atual=c.veste[slot]?L.item(c.veste[slot]):null;
  const cab=titulo(NOME_SLOT[slot]);
  if(!meus.length)return cab+'<div class="cr-vazio"><i class="ti ti-lock"></i> Ganhe na Loja</div>';
  const pecas=[...new Set(meus.map(i=>i.peca))],vestindo=id=>({...c,veste:{...c.veste,[slot]:id}}),rec=RECORTE_SLOT[slot];
  const nenhum=OPCIONAL.includes(slot)?cartao(`data-cr="veste" data-slot="${slot}" data-v=""`,!atual,vestindo(null),rec,'Nenhum'):'';
  const cartoes=pecas.map(p=>{
    const vs=meus.filter(i=>i.peca===p),v=atual&&atual.peca===p?atual:vs.find(i=>atual&&i.cor===atual.cor&&i.est===atual.est)||vs[0];
    return cartao(`data-cr="veste" data-slot="${slot}" data-v="${v.id}"`,atual&&atual.peca===p,vestindo(v.id),rec,L.PECAS[slot][p],vs.length===1?v.rar:'');}).join('');
  const vers=atual?meus.filter(i=>i.peca===atual.peca):[];
  const lisa=i=>i.est==='liso'&&i.cor&&i.cor.startsWith('#');
  const cores=vers.filter(lisa).map(i=>`<button class="cr-cor${i.id===atual.id?' on':''}" data-cr="veste" data-slot="${slot}" data-v="${i.id}" style="background:${i.cor}" title="${i.nome}" aria-label="${i.nome}"></button>`).join('');
  const especiais=vers.filter(i=>!lisa(i)&&i.cor).map(i=>cartao(`data-cr="veste" data-slot="${slot}" data-v="${i.id}"`,i.id===atual.id,vestindo(i.id),rec,i.nome,i.rar)).join('');
  return cab+`<div class="cr-grade">${nenhum}${cartoes}</div>`+(vers.length>1&&cores?`<div class="cr-ops cr-sub">${cores}</div>`:'')+(especiais?`<div class="cr-grade cr-sub">${especiais}</div>`:'')
    +(slot==='peito'&&atual&&(c.veste.tecido||!BonecoDesenho.ACEITA_ADESIVO.includes(L.item(c.veste.cima)?.peca))?'<div class="cr-vazio">O adesivo não aparece com a blusa que está vestida.</div>':'')
    +(slot==='chapeu'&&atual&&(c.cabelo==='hijab'||c.cabelo==='turbante')&&!['fone','coroa'].includes(atual.peca)?'<div class="cr-vazio">Com hijab ou turbante, só aparecem o fone e a coroa.</div>':'');
}
const abaRoupa=c=>['cima','baixo','pes','peito','tecido'].map(s=>grupoRoupa(c,s)).join('');
const abaAcess=c=>['chapeu','oculos'].map(s=>grupoRoupa(c,s)).join('');
function abaEmote(c){
  const emotes=itensDe(EU).map(id=>L.item(id)).filter(i=>i&&i.slot==='emote');
  return titulo('Emote favorito','toca quando passam o mouse no seu boneco')+(emotes.length?`<div class="cr-ops"><button class="pilula${!c.emote?' on':''}" data-cr="emote" data-v="">Nenhum</button>${emotes.map(i=>`<button class="pilula${c.emote===i.id?' on':''}" data-cr="emote" data-v="${i.id}">${bolinha(i.rar)}${i.nome}</button>`).join('')}</div>`
    :'<div class="cr-vazio"><i class="ti ti-lock"></i> Ganhe na Loja</div>');
}
function desenharCriador(){
  const c=CR.cfg,el=document.getElementById('modal-criador-in');
  const fig=BonecoDesenho.desenhar(c,{classe:CR.danca?'danca':'',larg:384});
  const rolagem=el.querySelector('.cr-lado')?.scrollTop||0;
  el.innerHTML=`<div class="painel-cab"><i class="ti ti-shirt" style="color:var(--azul)"></i><span style="font-size:15px">${CR.modo==='primeiro'?'Crie seu boneco':'Meu boneco'}</span><div class="espaco"></div>
      ${CR.modo==='primeiro'?'':'<button class="btn-ic" data-cr="fechar" aria-label="Fechar"><i class="ti ti-x"></i></button>'}</div>
    <div class="cr-corpo">
      <div class="cr-palco"><div class="boneco">${fig}</div>
        <div class="cr-bts"><button class="pilula${CR.danca?' on':''}" data-cr="danca"><i class="ti ti-music"></i> Dancinha</button></div>
        ${CR.modo==='primeiro'?'<p class="cr-dica">Rosto e cabelo são livres. De roupa, você começa com o básico; o resto você ganha trabalhando e troca na Loja.</p>':''}</div>
      <div class="cr-lado"><div class="abas cr-abas">${ABAS.map(([k,n])=>`<button class="aba${CR.aba===k?' on':''}" data-cr="aba" data-v="${k}">${n}</button>`).join('')}</div>
        ${{rosto:abaRosto,cabelo:abaCabelo,roupa:abaRoupa,acess:abaAcess,emote:abaEmote}[CR.aba](c)}</div>
    </div>
    <div class="painel-pe">${CR.modo==='primeiro'?'<button class="btn" data-cr="depois">Fazer depois</button>':''}<button class="btn pri" data-cr="pronto"><i class="ti ti-check"></i> Pronto</button></div>`;
  const lado=el.querySelector('.cr-lado');if(lado)lado.scrollTop=rolagem;
}
window.abrirCriador=function(modo){
  const m=document.getElementById('modal-perfil');if(m)m.classList.remove('on');
  CR={modo:modo==='primeiro'?'primeiro':'editar',cfg:copia(cfgDe(EU)),aba:'rosto',danca:false};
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
  if(k==='aba'){CR.aba=v;const lado=document.querySelector('#modal-criador .cr-lado');if(lado)lado.scrollTop=0;}
  else if(k==='danca')CR.danca=!CR.danca;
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
  else{
    c.veste[it.slot]=it.id;
    if(it.slot==='cima')c.veste.tecido=null; // a estampa esconderia a cor da blusa que está sendo provada
    if(it.slot==='peito'){c.veste.tecido=null;if(!BonecoDesenho.ACEITA_ADESIVO.includes(L.item(c.veste.cima)?.peca))c.veste.cima='cima.camiseta.branco.liso';}
    if(it.slot==='chapeu'&&(c.cabelo==='hijab'||c.cabelo==='turbante')&&!['fone','coroa'].includes(it.peca))c.cabelo='curto-liso';
  }
  return c;
}
const figProva=(it,extra='')=>{
  // usa todos os itens do catálogo só para desenhar a prova (não dá nada a ninguém)
  try{return BonecoDesenho.desenhar(provar(it),{classe:extra});}catch(e){console.warn(e);return'';}
};
const CAIXA='<img class="cx" src="boneco/pecas/loja-caixa.webp" alt="Caixa surpresa">';
function diasParaSegunda(){const d=new Date();const n=(8-d.getDay())%7;return n===0?7:n;}
function cabLoja(){
  const sv=L.saldoVisivel(saldoDeEu());
  document.getElementById('lj-sub').textContent='gaste moedas em roupas e emotes';
  document.getElementById('lj-saldo').innerHTML=`<img class="lj-moeda" src="boneco/pecas/loja-moeda.webp" alt=""><div><b id="lj-moedas">${nfmt(sv)}</b> <span style="font-size:13px">moedas</span><small>1 ponto = 1 moeda · gastar não tira do ranking</small></div>`;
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
  return `<div class="lj-caixa-wrap"><div class="lj-caixa">${CAIXA}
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
  document.getElementById('lj-sorteio-in').innerHTML=`<div class="brilho" style="--rc:${RAR_CSS[it.rar]}"></div>${CAIXA}
    <div class="res"><div class="boneco">${figProva(it)}</div><img class="cx-aberta" src="boneco/pecas/loja-caixa-aberta.webp" alt="">${selo(it.rar)}<h2>${it.nome}</h2>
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
