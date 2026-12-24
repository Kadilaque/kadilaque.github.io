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

// Rosto e cabelo são livres. Cada nome é o do arquivo em boneco/pecas (sem o prefixo).
const ROSTO={
  peles:['ffdbb4','f3c49a','e0a878','c68642','a86432','8d5524','6b4226','4a2e20'],
  cabelos:['careca','raspado','curto-liso','topete','undercut','navalhado','crespo-curto','curto-cacheado','moicano','nago','samurai','mullet','repicado','black-power','black-faixa','dreads','box-braids','cortininha','chanel','ombros','cacheado-medio','coque','coquinhos','rabo','comprido-liso','mecha','ondulado','hijab','turbante'],
  cabeloCores:['1d1a1a','2c1b18','4a312c','724133','a55728','b58143','d6b370','ecdcbf','c93305','9aa0a6','e8e8ea','f59797','6c5ce7','2f80ed','00b894'],
  // cor do hijab, do turbante e da faixa do black power
  panoCores:['0f9d8a','2a52c4','1b2a4a','1f2937','e8ecf2','f2b33d','ea6a1f','dc2626','ec4899','7c3aed','8a5a2b','d9c3a0'],
  olhos:['normal','feliz','piscando','surpreso','apertados','lado','bravo','cansado'],
  bocas:['normal','sorriso','sorrisao','seria','deboche','lingua','comendo','o'],
  barbas:['nenhuma','por-fazer','rala','media','cheia','lenhador','cavanhaque','desenhada','costeletas'],
  bigodes:['nenhum','chevron','fino','enrolado','cavanhaque']
};
const COM_PANO=['hijab','turbante','black-faixa'];
const PECAS={
  cima:{camiseta:'Camiseta',longa:'Manga longa',regata:'Regata',cropped:'Cropped',polo:'Polo',social:'Camisa social',time:'Camisa de time',moletom:'Moletom com capuz',sueter:'Suéter',jaqueta:'Jaqueta aberta',puffer:'Jaqueta puffer',blazer:'Blazer e gravata',uniforme:'Uniforme da portaria',plaid:'Plaid Polo'},
  baixo:{reta:'Jeans reto',rasgada:'Jeans rasgado',larga:'Calça larga',baggy:'Baggy com cinto',cargo:'Cargo',pantalona:'Pantalona',jogger:'Jogger',socialB:'Calça social',bermuda:'Bermuda',short:'Short',saia:'Saia',chairman:'Chairman Shorts'},
  pes:{tenis:'Tênis',retro:'Tênis retrô',cano:'Tênis cano alto',bota:'Bota',socialP:'Sapato social',chinelo:'Chinelo'},
  chapeu:{bone:'Boné',boneTras:'Boné virado',gorro:'Gorro',caido:'Gorro caído',pompom:'Gorro com pompom',bucket:'Bucket',fedora:'Chapéu fedora',palha:'Chapéu de palha',fone:'Fone de ouvido',coroa:'Coroa',baseball:'Baseball Cap'},
  tecido:{pneu:'Estampa marca de pneu',faixas:'Estampa duas faixas',chamas:'Estampa em chamas'},
  peito:{coracao:'Coração no peito',raio:'Raio no peito',estrela:'Estrela no peito',carinha:'Carinha no peito',cisne:'Cisne no peito',chama:'Chama no peito',planeta:'Planeta no peito',
    arteCisne:'Emblema do Cisne',arteEntrega:'Encomenda com asas',arteNoite:'Turno da noite'},
  oculos:{grau:'Óculos de grau',grauRedondo:'Óculos de grau redondo',redondinho:'Óculos dourado',aviador:'Óculos aviador',wayfarer:'Óculos escuros',estiloso:'Óculos estiloso'},
  emote:{tchau:'Tchau animado',joinha:'Joinha',pulinho:'Pulinho',danca:'Dancinha'}
};
const SLOTS=['cima','baixo','pes','chapeu','oculos','peito','tecido'];
const RAR_NOME={comum:'Comum',raro:'Raro',epico:'Épico',lend:'Lendário'};
const PRECO={comum:40,raro:100,epico:250},PRECO_CAIXA=120,CHANCE={comum:60,raro:28,epico:10,lend:2},DEVOLVE_REPETIDA=60,GARANTIA=20;

// peças personalizadas (edição especial): uma cor só, sempre lendárias, só saem nas caixas
const ESPECIAIS=['baseball','plaid','chairman'];
// quanto vale para vender; o lendário não tem preço de compra, então tem um valor próprio
const VALOR_LEND=500;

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
  if(ESPECIAIS.includes(peca)){poe(slot,peca,null,null,'lend');continue;}
  if(peca==='coroa'){poe(slot,peca,null,null,'lend');continue;}
  if(peca==='fone'){poe(slot,peca,null,null,'comum');continue;}
  if(peca==='uniforme'){poe(slot,peca,'azul','liso','comum');continue;}
  for(const c of Object.keys(CORES))poe(slot,peca,c,'liso','comum');
  for(const c of Object.keys(NEON))poe(slot,peca,c,'liso','raro');
  for(const e of ['listras','poa','xadrez'])for(const c of ['azul','preto','vermelho','rosa'])poe(slot,peca,c,e,'raro');
  poe(slot,peca,'epico','liso','epico');
  for(const e of ['camuflado','tiedye','oncinha'])for(const c of ['verde','preto','rosa'])poe(slot,peca,c,e,'epico');
  poe(slot,peca,'lend','liso','lend');
}
poe('tecido','pneu',null,null,'raro');poe('tecido','faixas',null,null,'raro');poe('tecido','chamas',null,null,'lend');
for(const p of ['coracao','raio','estrela','carinha','cisne','chama','planeta'])poe('peito',p,null,null,'raro');
for(const p of ['arteCisne','arteEntrega','arteNoite'])poe('peito',p,null,null,'epico');
for(const p of ['grau','grauRedondo','redondinho'])poe('oculos',p,null,null,'comum');
for(const p of ['aviador','wayfarer','estiloso'])poe('oculos',p,null,null,'raro');
poe('emote','tchau',null,null,'comum');poe('emote','joinha',null,null,'raro');poe('emote','pulinho',null,null,'raro');poe('emote','danca',null,null,'epico');

const item=id=>POR_ID.get(id);
const KIT_CORES=['azul','branco','preto','vermelho','verde'];
// O que já vem liberado (decidido em 2026-12-24): só coisas simples; o resto fica na Loja.
const KIT=[...['cima.polo','baixo.reta','baixo.bermuda','pes.tenis','chapeu.bone','chapeu.boneTras','chapeu.gorro'].flatMap(b=>KIT_CORES.map(c=>`${b}.${c}.liso`)),
  'chapeu.fone','oculos.grau','oculos.grauRedondo','oculos.redondinho'];
const NO_KIT=new Set(KIT);
const porRaridade=lista=>Object.fromEntries(Object.keys(RAR_NOME).map(r=>[r,lista.filter(i=>i.rar===r&&!NO_KIT.has(i.id))]));
const SORTEAVEIS=porRaridade(CATALOGO);

// ── caixas da Loja: mesmo preço e mesmas chances, muda o que pode sair ──
const CASACOS=['moletom','sueter','jaqueta','puffer','blazer'];
const CAIXAS={
  surpresa:{nome:'Caixa surpresa',oque:'De tudo: roupas, calçados, acessórios e emotes',destaque:'chapeu.coroa',tem:()=>true},
  blusas:{nome:'Caixa de blusas',oque:'Camisetas, polos, regatas e camisas',destaque:'cima.plaid',tem:i=>i.slot==='cima'&&!CASACOS.includes(i.peca)},
  casacos:{nome:'Caixa de casacos',oque:'Moletons, suéteres, jaquetas e blazers',destaque:'cima.puffer.lend.liso',tem:i=>i.slot==='cima'&&CASACOS.includes(i.peca)},
  baixo:{nome:'Caixa de partes de baixo',oque:'Calças, bermudas, shorts e saias',destaque:'baixo.chairman',tem:i=>i.slot==='baixo'},
  acessorios:{nome:'Caixa de acessórios',oque:'Chapéus, óculos e adesivos',destaque:'chapeu.baseball',tem:i=>['chapeu','oculos','peito'].includes(i.slot)}
};
for(const c of Object.values(CAIXAS))c.pecas=porRaridade(CATALOGO.filter(c.tem));
// quando sai lendário, metade das vezes é peça personalizada (se a caixa tiver); senão elas quase nunca sairiam no meio das douradas
const PARTE_ESPECIAL=.5;
function sortearPeca(caixa,rnd,rar){
  if(!rar){const x=rnd()*100;rar=x<CHANCE.comum?'comum':x<CHANCE.comum+CHANCE.raro?'raro':x<100-CHANCE.lend?'epico':'lend';}
  let pool=CAIXAS[caixa].pecas[rar];
  if(rar==='lend'){
    const esp=pool.filter(i=>ESPECIAIS.includes(i.peca));
    if(esp.length)pool=rnd()<PARTE_ESPECIAL?esp:pool.filter(i=>!esp.includes(i));
  }
  return pega(pool,rnd);
}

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
function abrirCaixa(carteira,rnd=Math.random,caixa='surpresa'){
  if(!Object.hasOwn(CAIXAS,caixa))return null;
  const c=normalizarCarteira(carteira);
  const it=sortearPeca(caixa,rnd,c.caixasSemEpico>=GARANTIA?'epico':null),rar=it.rar;
  const repetida=c.itens.includes(it.id);
  c.gasto+=PRECO_CAIXA;
  if(repetida)c.devolvido+=DEVOLVE_REPETIDA;else c.itens.push(it.id);
  c.caixasSemEpico=rar==='epico'||rar==='lend'?0:c.caixasSemEpico+1;
  anota(c,{id:it.id,tipo:'caixa',caixa,repetida});
  return{item:it,repetida,carteira:c};
}
// ── vender, dar e receber: só o que não é do kit (o básico é de todo mundo) ──
const podePassar=(c,id)=>!!item(id)&&!NO_KIT.has(id)&&c.itens.includes(id);
const precoVenda=id=>{const it=item(id);return it?Math.floor((it.preco??VALOR_LEND)/2):0;};
function vender(carteira,id){
  const c=normalizarCarteira(carteira);
  if(!podePassar(c,id))return null;
  const valor=precoVenda(id);
  c.itens=c.itens.filter(i=>i!==id);c.devolvido+=valor;anota(c,{id,tipo:'venda',valor});
  return c;
}
function darPresente(carteira,id,para){
  const c=normalizarCarteira(carteira);
  if(!para||!podePassar(c,id))return null;
  c.itens=c.itens.filter(i=>i!==id);anota(c,{id,tipo:'deu',para});
  return c;
}
// quem já tem a peça recebe o mesmo valor da venda em moedas
function receberPresente(carteira,id,de){
  const c=normalizarCarteira(carteira);
  if(!item(id))return null;
  const repetida=c.itens.includes(id)||NO_KIT.has(id),valor=repetida?precoVenda(id):0;
  if(repetida)c.devolvido+=valor;else c.itens.push(id);
  anota(c,{id,tipo:'ganhou',de,repetida});
  return{carteira:c,repetida,valor};
}
// ── roleta da caixa: só enfeite, o prêmio já foi sorteado antes. As peças da fita saem com as chances de verdade ──
function fitaDaCaixa(premio,{total=52,parada=44,variedade=16,caixa='surpresa'}={},rnd=Math.random){
  const poucas=Array.from({length:variedade},()=>sortearPeca(caixa,rnd)); // poucas peças diferentes = pouca imagem para baixar
  const fita=Array.from({length:total},()=>pega(poucas,rnd));fita[parada]=premio;
  return{fita,parada};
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
  return{pele:ok(c.pele,ROSTO.peles,ROSTO.peles[2]),cabelo:ok(c.cabelo,ROSTO.cabelos,'curto-liso'),cabeloCor:ok(c.cabeloCor,ROSTO.cabeloCores,ROSTO.cabeloCores[1]),
    panoCor:ok(c.panoCor,ROSTO.panoCores,ROSTO.panoCores[0]),olhos:ok(c.olhos,ROSTO.olhos,'normal'),boca:ok(c.boca,ROSTO.bocas,'normal'),
    barba:ok(c.barba,ROSTO.barbas,'nenhuma'),bigode:ok(c.bigode,ROSTO.bigodes,'nenhum'),veste,emote:em};
}
function rostoSorteado(rnd){
  const barba=rnd()<.25?pega(ROSTO.barbas.slice(1),rnd):'nenhuma';
  return{pele:pega(ROSTO.peles,rnd),cabelo:pega(ROSTO.cabelos.slice(1),rnd),cabeloCor:pega(ROSTO.cabeloCores.slice(0,8),rnd),panoCor:pega(ROSTO.panoCores,rnd),olhos:pega(['normal','feliz','lado','apertados'],rnd),
    boca:pega(['normal','sorriso','sorrisao','deboche'],rnd),barba,bigode:barba==='nenhuma'&&rnd()<.15?pega(ROSTO.bigodes.slice(1),rnd):'nenhum'};
}
function cfgPadrao(login){
  const rnd=semeado(hashStr(login)),cor=()=>pega(KIT_CORES,rnd),r=rostoSorteado(rnd);
  return{...r,veste:{cima:`cima.polo.${cor()}.liso`,baixo:`baixo.reta.${cor()}.liso`,pes:`pes.tenis.${cor()}.liso`,chapeu:null,oculos:null,peito:null,tecido:null},emote:null};
}
function cfgDeMentira(login){
  const rnd=semeado(hashStr('colega:'+login)),r=rostoSorteado(rnd),itens=[...KIT];
  const de=slot=>{const pool=CATALOGO.filter(i=>i.slot===slot);const it=pega(pool,rnd);itens.push(it.id);return it.id;};
  const veste={cima:de('cima'),baixo:de('baixo'),pes:de('pes'),chapeu:rnd()<.5?de('chapeu'):null,oculos:rnd()<.3?de('oculos'):null,peito:rnd()<.4?de('peito'):null,tecido:rnd()<.1?de('tecido'):null};
  const emote=de('emote');
  return{cfg:{...r,veste,emote},itens:[...new Set(itens)]};
}

const API={hashStr,semeado,CORES,NEON,ROSTO,PECAS,SLOTS,COM_PANO,ESTAMPA,RAR_NOME,CATALOGO,item,KIT,PRECO,PRECO_CAIXA,CHANCE,DEVOLVE_REPETIDA,GARANTIA,
  carteiraVazia,normalizarCarteira,normalizarCfg,ESPECIAIS,CAIXAS,podePassar,precoVenda,vender,darPresente,receberPresente,fitaDaCaixa,cfgPadrao,cfgDeMentira,segundaDe,vitrineDaSemana,comprar,abrirCaixa,saldo,saldoVisivel,podeGastar};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else raiz.BonecoLoja=API;
})(typeof window!=='undefined'?window:globalThis);
