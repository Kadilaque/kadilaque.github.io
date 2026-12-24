// Telas do boneco na prévia: quem veste o quê, guardado só neste navegador (localStorage).
// Usa os globais da prévia (EU, toast, $...) — por isso é carregado depois do script principal.
(function(){
'use strict';
const L=window.BonecoLoja;
const ler=k=>{try{return JSON.parse(localStorage.getItem(k));}catch(e){return null;}};
const gravar=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true;}catch(e){return false;}};

window.carteiraDe=function(login){
  if(login===EU)return L.normalizarCarteira(ler('previa2_carteira_'+login));
  const m=L.cfgDeMentira(login);return{...L.carteiraVazia(),itens:[...m.itens,...presentes().filter(p=>p.para===login).map(p=>p.id)]};
};
// presentes: na prévia ficam neste navegador; um já vem de exemplo para dar para ver como é receber
const nomePuro=l=>NOMES_FUNC[l]||l; // nomeFunc() já vem com a coroa em HTML
function presentes(){
  const l=ler('previa2_presentes');
  if(Array.isArray(l))return l.filter(p=>p&&L.item(p.id));
  return[{id:'chapeu.pompom.vermelho.listras',de:'rogerio',para:EU,msg:'Valeu pela força no plantão!',em:new Date().toISOString(),aberto:false}];
}
const paraMim=()=>presentes().filter(p=>p.para===EU&&!p.aberto);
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
    +(slot==='tecido'&&atual&&L.ESPECIAIS.includes(L.item(c.veste.cima)?.peca)?'<div class="cr-vazio">A blusa de edição especial não muda de estampa.</div>':'')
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
// SÓ DA PRÉVIA: moedas infinitas para testar a Loja. No site de verdade tem que ser false.
const MOEDAS_INFINITAS=true;
window.textoSaldo=()=>MOEDAS_INFINITAS?'∞':nfmt(L.saldoVisivel(saldoDeEu()));
window.saldoDeEu=()=>MOEDAS_INFINITAS?1e9:L.saldo({fechados:MESES_FECHADOS,atual:MES_ATUAL,login:EU,lancamento:MES_LANCAMENTO_LOJA,carteira:carteiraDe(EU)});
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
const imgCaixa=(k,aberta)=>`boneco/pecas/loja-caixa${aberta?'-aberta':''}${k==='surpresa'?'':'-'+k}.webp`;
const COR_CAIXA={surpresa:'#3B6BFF',blusas:'#EF4444',casacos:'#A855F7',baixo:'#22C55E',acessorios:'#EC4899'};
function diasParaSegunda(){const d=new Date();const n=(8-d.getDay())%7;return n===0?7:n;}
function cabLoja(){
  const sv=L.saldoVisivel(saldoDeEu());
  document.getElementById('lj-sub').textContent='gaste moedas em roupas e emotes';
  document.getElementById('lj-saldo').innerHTML=`<img class="lj-moeda" src="boneco/pecas/loja-moeda.webp" alt=""><div><b id="lj-moedas">${textoSaldo()}</b> <span style="font-size:13px">moedas</span><small>1 ponto = 1 moeda · gastar não tira do ranking</small></div>`;
  document.getElementById('lj-abas').innerHTML=[['vitrine','Vitrine'],['caixa','Caixas'],['guarda','Meu guarda-roupa']].map(([k,n])=>`<button class="aba${LJ_ABA===k?' on':''}" data-lj="aba" data-v="${k}">${n}</button>`).join('');
  return sv;
}
function cartaoVenda(it,sv,c){
  const ja=c.itens.includes(it.id)||L.KIT.includes(it.id),falta=it.preco-sv;
  const bt=ja?'<div class="lj-ja"><i class="ti ti-check"></i> Já é sua</div>'
    :falta>0?`<button class="btn" disabled>Faltam ${nfmt(falta)} moedas</button>`
    :`<button class="btn pri" data-lj="comprar" data-v="${it.id}">Comprar</button>`;
  return `<div class="lj-card" style="--rc:${RAR_CSS[it.rar]}"><div class="boneco">${figProva(it)}</div>${selo(it.rar)}<div class="nome">${it.nome}</div><div class="lj-preco"><i class="ti ti-coin"></i>${nfmt(it.preco)}</div>${bt}</div>`;
}
// peça personalizada: não se compra, só mostra em qual caixa sai
function cartaoEspecial(it,c){
  const k=Object.keys(L.CAIXAS).find(k=>k!=='surpresa'&&L.CAIXAS[k].tem(it))||'surpresa';
  return `<div class="lj-card" style="--rc:${RAR_CSS[it.rar]}"><div class="boneco">${figProva(it)}</div>${selo(it.rar)}<div class="nome">${it.nome}</div><div class="lj-preco so">sai na ${L.CAIXAS[k].nome.toLowerCase()}${k==='surpresa'?'':' e na surpresa'}</div>
    ${c.itens.includes(it.id)?'<div class="lj-ja"><i class="ti ti-check"></i> Já é sua</div>':`<button class="btn" data-lj="verCaixa" data-v="${k}"><i class="ti ti-gift"></i> Ver a caixa</button>`}</div>`;
}
function htmlVitrine(sv){
  const c=carteiraDe(EU),dias=diasParaSegunda();
  return `<h3 class="lj-tit">Edição especial <small>lendárias · só saem nas caixas</small></h3><div class="lj-grade">${L.CATALOGO.filter(i=>L.ESPECIAIS.includes(i.peca)).map(i=>cartaoEspecial(i,c)).join('')}</div>
    <h3 class="lj-tit">Vitrine da semana <small>troca toda segunda · ${dias===1?'falta 1 dia':`faltam ${dias} dias`} · lendário só sai nas caixas</small></h3><div class="lj-grade">${L.vitrineDaSemana(new Date()).map(i=>cartaoVenda(i,sv,c)).join('')}</div>`;
}
function htmlCaixa(sv){
  const c=carteiraDe(EU),n=Math.max(0,L.GARANTIA-c.caixasSemEpico),falta=L.PRECO_CAIXA-sv;
  const ult=c.historico.filter(h=>h.tipo==='caixa').slice(0,5).map(h=>{const it=L.item(h.id);if(!it)return'';
    return `<div class="l">${selo(it.rar)}<span>${it.nome}</span><small>${h.repetida?'repetida · +'+L.DEVOLVE_REPETIDA:new Date(h.em).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})}</small></div>`;}).join('');
  const cartoes=Object.entries(L.CAIXAS).map(([k,cx])=>{const d=L.item(cx.destaque);return `<div class="cxs-c" data-caixa="${k}" style="--cc:${COR_CAIXA[k]}">
      <button class="cxs-ver" data-lj="verPecas" data-v="${k}"><img class="cx" src="${imgCaixa(k)}" alt=""><b>${cx.nome}</b><span class="oq">${cx.oque}</span>
      <span class="cxs-d" style="--rc:${RAR_CSS.lend}">${BonecoDesenho.desenharItem(d.id,120)}<span><small>Pode sair</small>${d.nome}</span></span>
      <span class="cxs-l">Ver todas as peças <i class="ti ti-chevron-right"></i></span></button>
      <button class="btn${falta>0?'':' pri'}" data-lj="abrir" data-v="${k}" ${falta>0?'disabled':''}>${falta>0?`Faltam ${nfmt(falta)} moedas`:`<i class="ti ti-gift"></i> Abrir · ${L.PRECO_CAIXA}`}</button></div>`;}).join('');
  return `<div class="cxs-info"><div><b class="${n===0?'ja':''}" id="lj-garantia">${n===0?'A próxima caixa é Épico garantido!':`Faltam ${n} ${n===1?'caixa':'caixas'} para Épico garantido`}</b>
      <span>Comum ${L.CHANCE.comum} % · Raro ${L.CHANCE.raro} % · Épico ${L.CHANCE.epico} % · Lendário ${L.CHANCE.lend} % · repetida devolve ${L.DEVOLVE_REPETIDA} moedas</span></div>
      <button class="pilula" data-lj="som" aria-pressed="${comSom()}"><i class="ti ti-volume${comSom()?'':'-off'}"></i> Som da roleta: ${comSom()?'ligado':'desligado'}</button></div>
    <div class="cxs">${cartoes}</div>
    <div class="lj-hist"><h3>Últimos sorteios</h3>${ult||'<div style="font-size:12.5px;color:var(--txt3)">Nenhuma caixa aberta ainda.</div>'}</div>`;
}
const NOME_TIPO={cima:'Parte de cima',baixo:'Parte de baixo',pes:'Calçado',chapeu:'Chapéu',oculos:'Óculos',peito:'Adesivo',tecido:'Estampa',emote:'Emote'};
const ORDEM_RAR={lend:0,epico:1,raro:2,comum:3};
function htmlGuarda(){
  const c=carteiraDe(EU),meus=c.itens.filter(id=>L.podePassar(c,id)).map(id=>L.item(id)).sort((a,b)=>ORDEM_RAR[a.rar]-ORDEM_RAR[b.rar]||a.nome.localeCompare(b.nome));
  const cont={comum:0,raro:0,epico:0,lend:0};for(const i of meus)cont[i.rar]++;
  const cfg=cfgDe(EU),usa=i=>i.slot==='emote'?cfg.emote===i.id:cfg.veste[i.slot]===i.id;
  return `<div class="lj-guarda">${Object.entries(cont).map(([r,n])=>`<div class="q" style="border-color:color-mix(in srgb,${RAR_CSS[r]} 45%,var(--borda))"><b>${n}</b><span>${L.RAR_NOME[r]}</span></div>`).join('')}</div>
    <div class="lj-guarda-top"><p class="lj-dica">Vender devolve metade do preço em moedas. O kit do começo é de todo mundo e não pode ser vendido nem dado.</p><button class="btn" data-lj="guarda"><i class="ti ti-hanger"></i> Abrir o criador</button></div>
    ${meus.length?`<div class="lj-grade lj-meus">${meus.map(i=>`<div class="lj-card" style="--rc:${RAR_CSS[i.rar]}">${BonecoDesenho.desenharItem(i.id,200)}${selo(i.rar)}<div class="nome">${i.nome}</div>
        <button class="btn${usa(i)?'':' pri'}" data-lj="vestir" data-v="${i.id}" ${usa(i)?'disabled':''}>${usa(i)?'<i class="ti ti-check"></i> Em uso':i.slot==='emote'?'Usar':'Vestir'}</button>
        <div class="lj-dois"><button class="btn" data-lj="vender" data-v="${i.id}"><i class="ti ti-coin"></i> Vender ${nfmt(L.precoVenda(i.id))}</button><button class="btn" data-lj="dar" data-v="${i.id}" aria-label="Dar ${i.nome} de presente"><i class="ti ti-gift"></i> Dar</button></div></div>`).join('')}</div>`
      :'<div class="lj-nada">Você ainda não tem peças além do kit do começo. Compre na vitrine ou abra uma caixa.</div>'}`;
}
function avisoPresente(){
  const p=paraMim()[0];if(!p)return'';
  return `<div class="lj-chegou"><img src="boneco/pecas/loja-caixa.webp" alt=""><div><b>${esc(nomePuro(p.de))} te mandou um presente</b>${p.msg?`<span>“${esc(p.msg)}”</span>`:''}</div><button class="btn pri" data-lj="abrirPresente">Abrir presente</button></div>`;
}
function renderLoja(){
  const sv=cabLoja();
  document.getElementById('lj-corpo').innerHTML=avisoPresente()+(LJ_ABA==='caixa'?htmlCaixa(sv):LJ_ABA==='guarda'?htmlGuarda():htmlVitrine(sv));
}
RENDER.loja=renderLoja;
// ── roleta da caixa: cobra e guarda o prêmio ANTES de girar; a fita só mostra (um clique pula) ──
let SORTEIO=null;
const elSorteio=()=>document.getElementById('lj-sorteio');
const comSom=()=>ler('previa2_som')===true;
let AUDIO=null;
function tique(forte){
  if(!comSom())return;
  try{
    AUDIO=AUDIO||new (window.AudioContext||window.webkitAudioContext)();
    const o=AUDIO.createOscillator(),g=AUDIO.createGain(),t=AUDIO.currentTime,d=forte?.35:.03;
    o.type=forte?'triangle':'square';o.frequency.setValueAtTime(forte?660:1500,t);if(forte)o.frequency.exponentialRampToValueAtTime(1320,t+.18);
    g.gain.setValueAtTime(forte?.12:.03,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(AUDIO.destination);o.start(t);o.stop(t+d);
  }catch(e){}
}
const cartaRoleta=it=>`<div class="rl-carta" style="--rc:${RAR_CSS[it.rar]}">${BonecoDesenho.desenharItem(it.id,150)}<span>${it.nome}</span></div>`;
function telaPremio(it,{titulo='',nota='',bts='',caixa='surpresa'}){
  return `<div class="res"><div class="boneco">${figProva(it)}</div><img class="cx-aberta" src="${imgCaixa(caixa,true)}" alt="">${selo(it.rar)}<h2>${it.nome}</h2>
    ${titulo?`<div class="de">${titulo}</div>`:''}${nota?`<div class="rep">${nota}</div>`:''}<div class="bts">${bts}</div></div>`;
}
const btsPremio=it=>`<button class="btn pri" data-lj="vestir" data-v="${it.id}">${it.slot==='emote'?'Usar agora':'Vestir agora'}</button><button class="btn claro" data-lj="vender" data-v="${it.id}">Vender por ${nfmt(L.precoVenda(it.id))}</button><button class="btn claro" data-lj="dar" data-v="${it.id}">Dar de presente</button>`;
const btFechar='<button class="btn claro" data-lj="fecharSorteio">Fechar</button>';
async function abrirUmaCaixa(caixa){
  if(SORTEANDO||!Object.hasOwn(L.CAIXAS,caixa))return;
  if(!L.podeGastar(saldoDeEu(),L.PRECO_CAIXA)){toast('Moedas não bastam para a caixa.');return;}
  SORTEANDO=true;
  document.querySelectorAll('#t-loja [data-lj=abrir]').forEach(b=>{b.disabled=true;});
  const r=L.abrirCaixa(carteiraDe(EU),Math.random,caixa);
  if(!salvarCarteira(r.carteira)){SORTEANDO=false;toast('Não deu pra guardar neste navegador.');renderLoja();return;}
  const el=elSorteio(),it=r.item,{fita,parada}=L.fitaDaCaixa(it,{caixa}),deNovo=L.podeGastar(saldoDeEu(),L.PRECO_CAIXA)?`<button class="btn claro" data-lj="outra" data-v="${caixa}">Abrir outra · ${L.PRECO_CAIXA}</button>`:'';
  document.getElementById('lj-sorteio-in').innerHTML=`<div class="brilho" style="--rc:${RAR_CSS[it.rar]}"></div>
    <div class="rl"><div class="rl-nome">${L.CAIXAS[caixa].nome}</div><img class="cx" src="${imgCaixa(caixa)}" alt=""><div class="rl-janela"><div class="rl-fita">${fita.map(cartaRoleta).join('')}</div><i class="rl-marca"></i></div><div class="pula">clique para pular</div></div>
    ${telaPremio(it,{caixa,nota:r.repetida?`Você já tinha: +${L.DEVOLVE_REPETIDA} moedas`:'',bts:(r.repetida?'':btsPremio(it))+deNovo+btFechar})}`;
  el.classList.remove('aberta','girando');el.classList.add('on');
  const meu=SORTEIO={},vale=()=>SORTEIO===meu; // se a pessoa pular ou fechar, esta rodada para aqui
  if(matchMedia('(prefers-reduced-motion:reduce)').matches){setTimeout(()=>vale()&&revelar(),300);return;}
  const janela=el.querySelector('.rl-janela'),tira=el.querySelector('.rl-fita');
  await Promise.all([BonecoDesenho.esperar(tira,2500),new Promise(ok=>setTimeout(ok,800))]);
  if(!vale())return;
  el.classList.add('girando');el.querySelector('.rl .cx').src=imgCaixa(caixa,true);
  const cartas=[...tira.children],alvo=cartas[parada],larg=alvo.offsetWidth,meio=janela.clientWidth/2,passo=cartas[1].offsetLeft-cartas[0].offsetLeft;
  // para em um ponto qualquer da carta, como na roleta do CS
  const fim=-(alvo.offsetLeft+larg*(.15+Math.random()*.7)-meio),inicio=meio-cartas[2].offsetLeft;
  const anim=tira.animate([{transform:`translateX(${inicio}px)`},{transform:`translateX(${fim}px)`}],{duration:6500,easing:'cubic-bezier(.08,.72,.12,1)',fill:'both'});
  const marca=el.querySelector('.rl-marca');let ultima=-1;
  (function quadro(){
    if(!vale()||anim.playState==='finished')return;
    const x=new DOMMatrixReadOnly(getComputedStyle(tira).transform).m41,k=Math.floor((meio-x)/passo);
    if(k!==ultima){ultima=k;tique();marca.classList.remove('bate');void marca.offsetWidth;marca.classList.add('bate');}
    requestAnimationFrame(quadro);
  })();
  await Promise.race([anim.finished.catch(()=>{}),new Promise(ok=>setTimeout(ok,7500))]);
  if(!vale())return;
  alvo.classList.add('ganhou');tique(true);
  setTimeout(()=>vale()&&revelar(),1100);
}
function revelar(){
  if(!SORTEIO)return;SORTEIO=null;
  elSorteio().classList.remove('girando');elSorteio().classList.add('aberta');
  SORTEANDO=false;renderLoja();
}
function fecharSorteio(){revelar();elSorteio().classList.remove('on','aberta','girando');document.getElementById('lj-sorteio-in').innerHTML='';}
elSorteio().addEventListener('click',e=>{
  const b=e.target.closest('[data-lj]');
  if(SORTEIO){revelar();return;}
  if(!b){if(e.target.id==='lj-sorteio')fecharSorteio();return;}
  const k=b.dataset.lj,v=b.dataset.v;fecharSorteio();
  if(k==='outra')abrirUmaCaixa(v);else if(k!=='fecharSorteio')acaoPeca(k,v);
});
// ── vestir, vender e dar ──
function acaoPeca(k,id){
  const it=L.item(id);if(!it)return;
  if(k==='vestir'){
    const c=copia(cfgDe(EU));
    if(it.slot==='emote')c.emote=id;else c.veste[it.slot]=id;
    if(!salvarBoneco(c)){toast('Não deu pra guardar neste navegador.');return;}
    toast(it.slot==='emote'?'Emote escolhido! Toca quando passam o mouse no seu boneco.':'Vestido! Veja no ranking e no seu perfil.');renderLoja();
  }else if(k==='vender')janelaVender(it);
  else if(k==='dar')janelaDar(it);
}
const elJanela=()=>document.getElementById('modal-lj');
const fecharJanela=()=>elJanela().classList.remove('on');
let JAN=null; // {tipo, id, para}
function abrirJanela(ic,tit,corpo,pe){
  document.getElementById('modal-lj-in').innerHTML=`<div class="painel-cab"><i class="ti ${ic}" style="color:var(--azul)"></i><span style="font-size:15px">${tit}</span><div class="espaco"></div><button class="btn-ic" data-jan="fechar" aria-label="Fechar"><i class="ti ti-x"></i></button></div>
    <div class="jan-corpo">${corpo}</div><div class="painel-pe">${pe}</div>`;
  elJanela().classList.remove('larga');elJanela().classList.add('on');
}
const pecaNaJanela=(it,txt)=>`<div class="jan-peca" style="--rc:${RAR_CSS[it.rar]}">${BonecoDesenho.desenharItem(it.id,160)}<div>${selo(it.rar)}<b>${it.nome}</b><small>${txt}</small></div></div>`;
// tudo o que pode sair em uma caixa, uma raridade por vez (de 24 em 24, para não desenhar centenas de uma vez)
const PECAS_POR_VEZ=24;
function janelaPecas(caixa,rar='lend',ate=PECAS_POR_VEZ){
  JAN={tipo:'pecas',caixa,rar,ate};
  const cx=L.CAIXAS[caixa],c=carteiraDe(EU),esp=i=>L.ESPECIAIS.includes(i.peca),lista=[...cx.pecas[rar]].sort((a,b)=>esp(b)-esp(a)),temEsp=rar==='lend'&&lista.some(esp);
  const falta=L.PRECO_CAIXA-L.saldoVisivel(saldoDeEu()),meus=lista.filter(i=>c.itens.includes(i.id)).length;
  abrirJanela('ti-gift',cx.nome,`<div class="jp-abas">${['lend','epico','raro','comum'].map(r=>`<button data-jan="rar" data-v="${r}" class="${r===rar?'on':''}" style="--rc:${RAR_CSS[r]}" aria-pressed="${r===rar}"><b>${L.RAR_NOME[r]}</b><small>${L.CHANCE[r]} % · ${cx.pecas[r].length} ${cx.pecas[r].length===1?'peça':'peças'}</small></button>`).join('')}</div>
    <p class="jan-nota jp-nota">Você tem ${meus} de ${lista.length}.${temEsp?' Metade das lendárias que saem são da edição especial.':''}</p>
    <div class="jp-grade">${lista.slice(0,ate).map(i=>{const tem=c.itens.includes(i.id);return `<div class="jp-p${tem?' tem':''}" style="--rc:${RAR_CSS[rar]}">${esp(i)?'<em>Edição especial</em>':''}${BonecoDesenho.desenharItem(i.id,150)}<span>${i.nome}</span>${tem?'<small><i class="ti ti-check"></i> Já é sua</small>':''}</div>`;}).join('')}</div>
    ${lista.length>ate?`<button class="btn jp-mais" data-jan="mais">Mostrar mais ${Math.min(PECAS_POR_VEZ,lista.length-ate)} de ${lista.length-ate}</button>`:''}`,
    `<button class="btn" data-jan="fechar">Fechar</button><button class="btn pri" data-jan="abrirCaixa" ${falta>0?'disabled':''}>${falta>0?`Faltam ${nfmt(falta)} moedas`:`Abrir · ${L.PRECO_CAIXA}`}</button>`);
  elJanela().classList.add('larga');
}
function janelaVender(it){
  JAN={tipo:'vender',id:it.id};const v=L.precoVenda(it.id);
  abrirJanela('ti-coin','Vender peça',pecaNaJanela(it,it.preco?`Na loja custa ${nfmt(it.preco)}. Você recebe metade.`:'Só sai nas caixas.')+`<p class="jan-nota">Ela sai do seu guarda-roupa e não dá para desfazer.</p>`,
    `<button class="btn" data-jan="fechar">Ficar com ela</button><button class="btn pri" data-jan="vender">Vender por ${nfmt(v)} moedas</button>`);
}
const colegas=()=>Object.keys(FUNC_INFO).filter(l=>l!==EU&&FUNC_INFO[l].cargo!=='scanner');
function janelaDar(it){
  JAN={tipo:'dar',id:it.id,para:null};
  abrirJanela('ti-gift','Dar de presente',pecaNaJanela(it,'Sai do seu guarda-roupa e vai para o do colega.')+`<div class="rot">Para quem?</div>
    <div class="jan-gente">${colegas().map(l=>{const tem=itensDe(l).includes(it.id);return`<button data-jan="para" data-v="${esc(l)}" ${tem?'disabled':''}>${avatar(l)}<span>${esc(nomePuro(l))}${tem?'<small>já tem</small>':''}</span></button>`;}).join('')}</div>
    <label class="rot" for="jan-msg">Recado <small class="rot-dir">se quiser</small></label><input class="campo" id="jan-msg" maxlength="80" placeholder="Valeu pela ajuda!">`,
    `<button class="btn" data-jan="fechar">Cancelar</button><button class="btn pri" id="jan-enviar" data-jan="dar" disabled>Escolha um colega</button>`);
}
elJanela().addEventListener('click',e=>{
  if(e.target===elJanela()){fecharJanela();return;}
  const b=e.target.closest('[data-jan]');if(!b||b.disabled||!JAN)return;
  const k=b.dataset.jan,it=L.item(JAN.id);
  if(k==='fechar'){fecharJanela();return;}
  if(JAN.tipo==='pecas'){
    const {caixa,rar,ate}=JAN,cx=document.getElementById('modal-lj-in'),y=cx.scrollTop;
    if(k==='rar')janelaPecas(caixa,b.dataset.v);
    else if(k==='mais'){janelaPecas(caixa,rar,ate+PECAS_POR_VEZ);cx.scrollTop=y;}
    else if(k==='abrirCaixa'){fecharJanela();abrirUmaCaixa(caixa);}
    return;
  }
  if(k==='para'){
    JAN.para=b.dataset.v;for(const x of b.parentElement.children)x.classList.toggle('on',x===b);
    const en=document.getElementById('jan-enviar');en.disabled=false;en.textContent='Enviar para '+nomePuro(JAN.para).split(' ')[0];return;
  }
  if(k!==JAN.tipo)return;
  const c=k==='vender'?L.vender(carteiraDe(EU),it.id):L.darPresente(carteiraDe(EU),it.id,JAN.para);
  if(!c){fecharJanela();toast('Essa peça não está mais com você.');renderLoja();return;}
  if(k==='dar'){
    const novo=[...presentes(),{id:it.id,de:EU,para:JAN.para,msg:document.getElementById('jan-msg').value.trim().slice(0,80),em:new Date().toISOString(),aberto:false}];
    if(!gravar('previa2_presentes',novo)){toast('Não deu pra guardar neste navegador.');return;}
  }
  if(!salvarCarteira(c)){toast('Não deu pra guardar neste navegador.');return;}
  if(temBoneco(EU))salvarBoneco(cfgDe(EU)); // se estava vestida, volta para a peça do kit
  toast(k==='vender'?`Vendida: +${nfmt(L.precoVenda(it.id))} moedas.`:`Presente enviado para ${nomePuro(JAN.para)}!`);
  JAN=null;fecharJanela();renderLoja();
});
function abrirPresente(){
  const l=presentes(),p=l.find(x=>x.para===EU&&!x.aberto);if(!p)return;
  const r=L.receberPresente(carteiraDe(EU),p.id,p.de),it=L.item(p.id);
  p.aberto=true;
  if(!r||!gravar('previa2_presentes',l)||!salvarCarteira(r.carteira)){toast('Não deu pra guardar neste navegador.');return;}
  const el=elSorteio();
  document.getElementById('lj-sorteio-in').innerHTML=`<div class="brilho" style="--rc:${RAR_CSS[it.rar]}"></div>${telaPremio(it,{titulo:`Presente de ${esc(nomePuro(p.de))}${p.msg?`: “${esc(p.msg)}”`:''}`,nota:r.repetida?`Você já tinha: +${nfmt(r.valor)} moedas`:'',bts:(r.repetida?'':`<button class="btn pri" data-lj="vestir" data-v="${it.id}">Vestir agora</button>`)+btFechar})}`;
  el.classList.remove('girando');el.classList.add('on','aberta');renderLoja();
}
document.getElementById('t-loja').addEventListener('click',e=>{
  const b=e.target.closest('[data-lj]');if(!b||b.disabled)return;
  const k=b.dataset.lj;
  if(k==='aba'){LJ_ABA=b.dataset.v;renderLoja();}
  else if(k==='guarda')abrirCriador('editar');
  else if(k==='abrir')abrirUmaCaixa(b.dataset.v);
  else if(k==='verPecas')janelaPecas(b.dataset.v);
  else if(k==='verCaixa'){LJ_ABA='caixa';renderLoja();document.querySelector(`#t-loja .cxs [data-caixa="${b.dataset.v}"]`)?.scrollIntoView({block:'center'});}
  else if(k==='som'){gravar('previa2_som',!comSom());renderLoja();tique(true);}
  else if(k==='abrirPresente')abrirPresente();
  else if(k==='vestir'||k==='vender'||k==='dar')acaoPeca(k,b.dataset.v);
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
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(elJanela().classList.contains('on'))fecharJanela();else if(elSorteio().classList.contains('on'))fecharSorteio();});

// primeiro acesso: abre sozinho (a Leitora do scanner não tem boneco)
if(!temBoneco(EU)&&PAPEL!=='scanner')abrirCriador('primeiro');
})();
