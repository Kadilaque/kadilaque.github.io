// Catálogo e regras da Loja do boneco (puro: sem tela, sem gravação). Testes: boneco/catalogo.test.js
// No navegador vira window.BonecoLoja; no Node, module.exports.
(function(raiz){
'use strict';
const hashStr=s=>{let h=2166136261>>>0;for(const ch of String(s)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)>>>0;}return h>>>0;};
const semeado=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const pega=(a,rnd)=>a[Math.floor(rnd()*a.length)];

const CORES={azul:'#2A52C4',branco:'#E2E8F0',preto:'#1F2937',vermelho:'#DC2626',verde:'#16A34A',amarelo:'#F59E0B',roxo:'#7C3AED',rosa:'#EC4899',celeste:'#0EA5E9',marrom:'#A16207',cinza:'#64748B',jeans:'#3B5BA5'};
const NEON={menta:'#00F5D4',pink:'#F15BB5',limao:'#FEE440',lilas:'#9B5DE5',ciano:'#00BBF9'};
const NOME_COR={azul:'azul',branco:'branco',preto:'preto',vermelho:'vermelho',verde:'verde',amarelo:'amarelo',roxo:'roxo',rosa:'rosa',celeste:'celeste',marrom:'marrom',cinza:'cinza',jeans:'jeans',
  menta:'neon menta',pink:'neon pink',limao:'neon limão',lilas:'neon lilás',ciano:'neon ciano',epico:'degradê épico',lend:'dourado lendário'};
const ESTAMPA={liso:'',listras:'listrado',poa:'de bolinhas',xadrez:'xadrez',camuflado:'camuflado',tiedye:'tie-dye',oncinha:'de oncinha'};
const COR2_EST={camuflado:'#C2B280',tiedye:'#F8FAFC',oncinha:'#E0A84F'};

// cabelos que já são chapéu ficam fora do rosto grátis (viram itens de chapéu)
const DB_CHAPEU={dbGorro1:'winterHat1',dbGorro2:'winterHat02',dbGorro3:'winterHat03',dbGorro4:'winterHat04',dbChapeu:'hat'};
const ROSTO={
  peles:['ffdbb4','edb98a','d08b5b','ae5d29','8d5524','614335'],
  cabelos:['shortFlat','shortRound','shortWaved','shortCurly','theCaesar','theCaesarAndSidePart','sides','shavedSides','fro','froBand','dreads','dreads01','frizzle','shaggy','shaggyMullet','bob','bun','curly','curvy','bigHair','longButNotTooLong','miaWallace','straight01','straight02','straightAndStrand','frida','hijab','turban'],
  cabeloCores:['2c1b18','4a312c','724133','a55728','b58143','d6b370','c93305','e8e1e1','ecdcbf','f59797','6c5ce7','00b894'],
  olhos:['default','happy','wink','squint','side','surprised','hearts','winkWacky'],
  bocas:['smile','default','twinkle','tongue','serious','eating'],
  barbas:['nenhuma','beardLight','beardMedium','beardMajestic','moustacheFancy','moustacheMagnum']
};
const PECAS={
  cima:{camiseta:'Camiseta',longa:'Manga longa',regata:'Regata',cropped:'Cropped',polo:'Polo',social:'Camisa social',time:'Camisa de time',moletom:'Moletom com capuz',sueter:'Suéter',jaqueta:'Jaqueta aberta',puffer:'Jaqueta puffer',blazer:'Blazer e gravata',uniforme:'Uniforme da portaria'},
  baixo:{reta:'Calça reta',rasgada:'Jeans rasgado',larga:'Calça larga',baggy:'Baggy com cinto',cargo:'Cargo',pantalona:'Pantalona',jogger:'Jogger',socialB:'Calça social',bermuda:'Bermuda',short:'Short',saia:'Saia'},
  pes:{tenis:'Tênis',retro:'Tênis retrô',cano:'Tênis cano alto',bota:'Bota',socialP:'Sapato social',chinelo:'Chinelo'},
  chapeu:{bone:'Boné',boneTras:'Boné pra trás',gorro:'Gorro',caido:'Gorro caído',bucket:'Bucket',palha:'Chapéu de palha',fone:'Fone de ouvido',coroa:'Coroa',
    dbGorro1:'Gorro de inverno I',dbGorro2:'Gorro de inverno II',dbGorro3:'Gorro de inverno III',dbGorro4:'Gorro de inverno IV',dbChapeu:'Chapéu social'},
  manga:{pneu:'Manga marca de pneu',faixa:'Manga duas faixas',chamas:'Manga em chamas'},
  peito:{coracao:'Coração no peito',raio:'Raio no peito',estrela:'Estrela no peito',carinha:'Carinha no peito',cisne:'Cisne no peito',chama:'Chama no peito',planeta:'Planeta no peito',
    arteCisne:'Arte Cisne Crew',arteEntrega:'Arte Entrega',arteNoite:'Arte Turno da noite'},
  oculos:{prescription01:'Óculos de grau',prescription02:'Óculos de grau redondo',round:'Óculos redondinho',sunglasses:'Óculos escuros',wayfarers:'Óculos wayfarer',kurt:'Óculos estiloso'},
  emote:{tchau:'Tchau animado',joinha:'Joinha',pulinho:'Pulinho',danca:'Dancinha'}
};
const SLOTS=['cima','baixo','pes','chapeu','manga','peito','oculos'];
const RAR_NOME={comum:'Comum',raro:'Raro',epico:'Épico',lend:'Lendário'};
const PRECO={comum:40,raro:100,epico:250},PRECO_CAIXA=120,CHANCE={comum:60,raro:28,epico:10,lend:2},DEVOLVE_REPETIDA=60,GARANTIA=20;

// ── monta o catálogo ──
const CATALOGO=[],POR_ID=new Map();
function poe(slot,peca,cor,est,rar){
  const id=cor===null?`${slot}.${peca}`:`${slot}.${peca}.${cor}.${est}`;
  const hex=cor===null?null:cor==='epico'||cor==='lend'?cor:(CORES[cor]||NEON[cor]);
  const cor2=cor===null||est==='liso'?null:COR2_EST[est]||(cor==='branco'?CORES.preto:'#F8FAFC');
  const nome=PECAS[slot][peca]+(cor===null?'':' '+NOME_COR[cor])+(est&&est!=='liso'?' '+ESTAMPA[est]:'');
  const it={id,slot,peca,cor:hex,est:est||'liso',cor2,rar,preco:rar==='lend'?null:PRECO[rar],nome};
  CATALOGO.push(it);POR_ID.set(id,it);
}
for(const slot of ['cima','baixo','pes','chapeu'])for(const peca of Object.keys(PECAS[slot])){
  if(peca==='coroa'){poe(slot,peca,null,null,'lend');continue;}
  if(peca==='uniforme'){poe(slot,peca,'azul','liso','comum');continue;}
  for(const c of Object.keys(CORES))poe(slot,peca,c,'liso','comum');
  for(const c of Object.keys(NEON))poe(slot,peca,c,'liso','raro');
  if(DB_CHAPEU[peca])continue; // chapéus do DiceBear só aceitam uma cor lisa
  for(const e of ['listras','poa','xadrez'])for(const c of ['azul','preto','vermelho','rosa'])poe(slot,peca,c,e,'raro');
  poe(slot,peca,'epico','liso','epico');
  for(const e of ['camuflado','tiedye','oncinha'])for(const c of ['verde','preto','rosa'])poe(slot,peca,c,e,'epico');
  poe(slot,peca,'lend','liso','lend');
}
poe('manga','pneu',null,null,'raro');poe('manga','faixa',null,null,'raro');poe('manga','chamas',null,null,'lend');
for(const p of ['coracao','raio','estrela','carinha','cisne','chama','planeta'])poe('peito',p,null,null,'raro');
for(const p of ['arteCisne','arteEntrega','arteNoite'])poe('peito',p,null,null,'epico');
for(const p of ['prescription01','prescription02','round'])poe('oculos',p,null,null,'comum');
for(const p of ['sunglasses','wayfarers','kurt'])poe('oculos',p,null,null,'raro');
poe('emote','tchau',null,null,'comum');poe('emote','joinha',null,null,'raro');poe('emote','pulinho',null,null,'raro');poe('emote','danca',null,null,'epico');

const item=id=>POR_ID.get(id);
const KIT_CORES=['azul','branco','preto','vermelho','verde'];
const KIT=[...['cima.camiseta','baixo.reta','baixo.bermuda','pes.tenis'].flatMap(b=>KIT_CORES.map(c=>`${b}.${c}.liso`)),'oculos.prescription01','oculos.prescription02','oculos.round'];
const NO_KIT=new Set(KIT);
const SORTEAVEIS={};for(const r of Object.keys(RAR_NOME))SORTEAVEIS[r]=CATALOGO.filter(i=>i.rar===r&&!NO_KIT.has(i.id));

// ── carteira ──
const carteiraVazia=()=>({itens:[],gasto:0,devolvido:0,caixasSemEpico:0,historico:[]});
const num=v=>Number.isFinite(v)?v:0;
function normalizarCarteira(x){
  if(!x||typeof x!=='object')return carteiraVazia();
  return{itens:Array.isArray(x.itens)?[...new Set(x.itens.filter(i=>typeof i==='string'&&POR_ID.has(i)))]:[],
    gasto:num(x.gasto),devolvido:num(x.devolvido),caixasSemEpico:num(x.caixasSemEpico),
    historico:Array.isArray(x.historico)?x.historico.filter(h=>h&&typeof h==='object').slice(0,50):[]};
}
const anota=(c,h)=>{c.historico=[{em:new Date().toISOString(),...h},...c.historico].slice(0,50);};
function comprar(carteira,id){
  const it=item(id),c=normalizarCarteira(carteira);
  if(!it||it.rar==='lend'||c.itens.includes(id))return null;
  c.itens.push(id);c.gasto+=it.preco;anota(c,{id,tipo:'compra'});
  return c;
}
function abrirCaixa(carteira,rnd=Math.random){
  const c=normalizarCarteira(carteira);
  let rar;
  if(c.caixasSemEpico>=GARANTIA)rar='epico';
  else{const x=rnd()*100;rar=x<CHANCE.comum?'comum':x<CHANCE.comum+CHANCE.raro?'raro':x<100-CHANCE.lend?'epico':'lend';}
  const pool=SORTEAVEIS[rar],it=pool[Math.min(pool.length-1,Math.floor(rnd()*pool.length))];
  const repetida=c.itens.includes(it.id);
  c.gasto+=PRECO_CAIXA;
  if(repetida)c.devolvido+=DEVOLVE_REPETIDA;else c.itens.push(it.id);
  c.caixasSemEpico=rar==='epico'||rar==='lend'?0:c.caixasSemEpico+1;
  anota(c,{id:it.id,tipo:'caixa',repetida});
  return{item:it,repetida,carteira:c};
}
function saldo({fechados={},atual={},login,lancamento,carteira}){
  const c=normalizarCarteira(carteira);let s=0;
  for(const k of Object.keys(fechados))if(k>=lancamento)s+=num(fechados[k]?.[login]?.pts);
  return s+num(atual?.[login]?.pts)+c.devolvido-c.gasto;
}
const saldoVisivel=n=>Math.max(0,num(n));
const podeGastar=(saldo,preco)=>num(saldo)>=preco;

// ── vitrine da semana (igual para todos; troca na segunda) ──
const dois=n=>String(n).padStart(2,'0');
function segundaDe(data){const d=new Date(data);d.setDate(d.getDate()-(d.getDay()+6)%7);return`${d.getFullYear()}-${dois(d.getMonth()+1)}-${dois(d.getDate())}`;}
function vitrineDaSemana(data){
  const rnd=semeado(hashStr('vitrine'+segundaDe(data))),out=[];
  for(const [r,n] of [['comum',3],['raro',2],['epico',1]]){const pool=SORTEAVEIS[r].slice();for(let k=0;k<n;k++)out.push(pool.splice(Math.floor(rnd()*pool.length),1)[0]);}
  return out;
}

// ── boneco: padrão, de mentira e conferência ──
const doSlot=(slot,lista)=>lista.find(id=>id.startsWith(slot+'.'));
function normalizarCfg(cfg,itensQueTem){
  const c=cfg&&typeof cfg==='object'?cfg:{},tem=Array.isArray(itensQueTem)?itensQueTem:[];
  const ok=(v,lista,pad)=>lista.includes(v)?v:pad;
  const v=c.veste&&typeof c.veste==='object'?c.veste:{},veste={};
  for(const slot of SLOTS){
    const id=v[slot],it=typeof id==='string'?item(id):null;
    if(it&&it.slot===slot&&tem.includes(id))veste[slot]=id;
    else veste[slot]=['cima','baixo','pes'].includes(slot)?(KIT.find(k=>k.startsWith(slot+'.')&&tem.includes(k))||doSlot(slot,KIT)):null;
  }
  const em=typeof c.emote==='string'&&item(c.emote)?.slot==='emote'&&tem.includes(c.emote)?c.emote:null;
  return{pele:ok(c.pele,ROSTO.peles,ROSTO.peles[0]),cabelo:ok(c.cabelo,ROSTO.cabelos,'shortFlat'),cabeloCor:ok(c.cabeloCor,ROSTO.cabeloCores,ROSTO.cabeloCores[2]),
    olhos:ok(c.olhos,ROSTO.olhos,'happy'),boca:ok(c.boca,ROSTO.bocas,'smile'),barba:ok(c.barba,ROSTO.barbas,'nenhuma'),veste,emote:em};
}
function rostoSorteado(rnd){
  return{pele:pega(ROSTO.peles,rnd),cabelo:pega(ROSTO.cabelos,rnd),cabeloCor:pega(ROSTO.cabeloCores,rnd),olhos:pega(ROSTO.olhos,rnd),
    boca:pega(['smile','default','twinkle','tongue'],rnd),barba:rnd()<.25?pega(ROSTO.barbas.slice(1),rnd):'nenhuma'};
}
function cfgPadrao(login){
  const rnd=semeado(hashStr(login)),cor=()=>pega(KIT_CORES,rnd),r=rostoSorteado(rnd);
  return{...r,veste:{cima:`cima.camiseta.${cor()}.liso`,baixo:`baixo.reta.${cor()}.liso`,pes:`pes.tenis.${cor()}.liso`,chapeu:null,manga:null,peito:null,oculos:null},emote:null};
}
function cfgDeMentira(login){
  const rnd=semeado(hashStr('colega:'+login)),r=rostoSorteado(rnd),itens=[...KIT];
  const de=slot=>{const pool=CATALOGO.filter(i=>i.slot===slot);const it=pega(pool,rnd);itens.push(it.id);return it.id;};
  const veste={cima:de('cima'),baixo:de('baixo'),pes:de('pes'),chapeu:rnd()<.5?de('chapeu'):null,manga:rnd()<.4?de('manga'):null,peito:rnd()<.4?de('peito'):null,oculos:rnd()<.3?de('oculos'):null};
  const emote=de('emote');
  return{cfg:{...r,veste,emote},itens:[...new Set(itens)]};
}

const API={hashStr,semeado,CORES,NEON,ROSTO,PECAS,SLOTS,DB_CHAPEU,ESTAMPA,RAR_NOME,CATALOGO,item,KIT,PRECO,PRECO_CAIXA,CHANCE,DEVOLVE_REPETIDA,GARANTIA,
  carteiraVazia,normalizarCarteira,normalizarCfg,cfgPadrao,cfgDeMentira,segundaDe,vitrineDaSemana,comprar,abrirCaixa,saldo,saldoVisivel,podeGastar};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else raiz.BonecoLoja=API;
})(typeof window!=='undefined'?window:globalThis);
