const{MIN,hm}=Core,$=i=>document.getElementById(i),now=()=>Date.now();
const SYM='XAUUSDT',REST='https://fapi.binance.com/fapi/v1/',
  WS='wss://fstream.binance.com/market/ws/xauusdt@aggTrade/xauusdt@kline_1m/xauusdt@forceOrder';

/* ---- impostazioni ricordate su questo dispositivo ---- */
const S={tema:'scuro',view:'db',rk:100,num:false,vp:true,ab:true,hw:5,hr:10,hB:true,hZ:true,hW:true,hc:1,lv:true,cv:true,lq:true,all:true,rr:2,exit:'18:00',cost:.3,tf:5,colW:78,
  gtf:15,gcw:12,gA:true,gV:true,gL:true,gW:false,gD:true,gP:true,gPh:0,gI:'',sto:0,stv:0,gk:'gr',dst:{},
  aS:'01:00',aE:'09:00',lE:'13:00',sTf:15,thr:5,stp:0,off:null,offAt:0,use:false};
const readL=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},writeL=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
const NUOVO=(()=>{try{return!Object.keys(localStorage).some(k=>k.startsWith('footprint-oro'))}catch{return false}})();   // mai stato qui
Object.assign(S,readL('footprint-oro',{}));if(S.view==='og')S.view='db';
// RQS: si sta disegnando un riquadro che non è quello attivo (numero del riquadro, da 1)
let RQS=0;const save=()=>{if(RQS)return true;riSalva();return writeL('footprint-oro',S)};
const cfg=()=>({aS:Core.toMin(S.aS),aE:Core.toMin(S.aE),lE:Core.toMin(S.lE),sTf:S.sTf,thr:S.thr/100});

/* ---- colori: gli stessi del foglio di stile, qui servono ai grafici ---- */
// blu = chi compra a mercato, rosso = chi vende a mercato; tutto il resto è neutro
const TH={
  scuro:{fondo:'#0a0e10',fascia:'#12181b',linea:'#56666b',mio:'#2fe3a7',mioA:'47,227,167',bg:'#12181b',grid:'#21272b',line:'#2f373b',chip:'#3b444a',bar:'#7f8a8e',ink:'#f1f3f0',mute:'#a2abae',ans:'#ecebe4',ansInk:'#14171a',buy:'#3d8ff0',sell:'#ee6060',buyF:'#1f63c4',sellF:'#b5393d',
    inkA:'241,243,240',bgA:'18,24,27',buyA:'61,143,240',sellA:'238,96,96',buyFA:'31,99,196',sellFA:'181,57,61',ok:'#2fb457',okF:'#1c7a3c',okA:'30,170,70',
    pen:{ink:'#f1f3f0',teal:'#4fd1c5',blue:'#5aa2f5',violet:'#b69cf2',pink:'#f08bb4',red:'#ee6060',green:'#5cc46a',grey:'#93a0a4'},penInk:'#14171a'},
  chiaro:{fondo:'#e6eae9',fascia:'#f3f5f4',linea:'#8d999c',mio:'#0a7f5b',mioA:'10,127,91',bg:'#ffffff',grid:'#eceeed',line:'#d3d9d8',chip:'#dde2e1',bar:'#8d999c',ink:'#14181a',mute:'#566063',ans:'#14181a',ansInk:'#f4f5f2',buy:'#1c67cf',sell:'#cf3c40',buyF:'#1f63c4',sellF:'#c23d41',
    inkA:'20,24,26',bgA:'255,255,255',buyA:'28,103,207',sellA:'207,60,64',buyFA:'31,99,196',sellFA:'194,61,65',ok:'#2a8f45',okF:'#1c7a3c',okA:'30,150,65',
    pen:{ink:'#14181a',teal:'#0c8379',blue:'#1c67cf',violet:'#7650cc',pink:'#bd3f7a',red:'#cf3c40',green:'#26813a',grey:'#6a7578'},penInk:'#ffffff'}};
let C=TH.scuro;const ia=a=>`rgba(${C.inkA},${a})`,ba=a=>`rgba(${C.bgA},${a})`;
const F='"Archivo Narrow",Archivo,"Arial Narrow",system-ui,sans-serif';
const chiaroOs=matchMedia('(prefers-color-scheme:light)');
function tema(){const t=S.tema==='sistema'?chiaroOs.matches?'chiaro':'scuro':TH[S.tema]?S.tema:'scuro';C=TH[t];document.documentElement.dataset.tema=t;
  document.querySelector('meta[name=theme-color]').content=t==='chiaro'?'#e6eae9':'#0a0e10'}
tema();
const wide=matchMedia('(min-width:980px)'),ampio=matchMedia('(min-width:1240px)'),calmo=matchMedia('(prefers-reduced-motion:reduce)');
const put3=(e,h)=>{if(e&&e._h!==h){e._h=h;e.innerHTML=h}};
const ink=t=>`<b>${t}</b>`;
const num=s=>{const v=parseFloat(String(s).replace(/\s/g,'').replace(',','.'));return Number.isFinite(v)?v:null};
