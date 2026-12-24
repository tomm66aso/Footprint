/* ---- candele di Binance per il grafico: quattro durate di base, le altre si ricavano ---- */
const STORIA=Date.UTC(2025,11,11),KB={};       // primo giorno di XAUUSDT su Binance
for(const[b,n]of[[1,'1m'],[5,'5m'],[15,'15m'],[60,'1h']])KB[b]={b,n,w:b*MIN,L:[],live:false,end:false,gen:0,busy:0,v:0,err:0,wait:0};
const baseOf=tf=>tf<=3?1:tf===5?5:tf<=30?15:60;
const kget=(B,q)=>get(`klines?symbol=${SYM}&interval=${B.n}&limit=1500${q}`).then(a=>a.map(k=>[k[0],+k[1],+k[2],+k[3],+k[4],+k[5],+k[9]]));
async function kload(B,q,put){if(B.busy||now()<pausedTill||now()<B.wait)return;const g=B.busy=++B.gen;
  try{const a=await kget(B,q);if(g===B.gen){put(a);B.v++;B.err=0}}catch{if(g===B.gen)B.wait=now()+2000*++B.err}
  if(g===B.gen)B.busy=0;dirty=true}
const kfresh=B=>kload(B,'',a=>{B.L=a;B.live=true;B.end=a.length<1500});
const kolder=B=>{if(!B.end&&B.L.length)kload(B,`&startTime=${B.L[0][0]-1500*B.w}&endTime=${B.L[0][0]-1}`,a=>{const z=B.L[0][0],n=a.filter(k=>k[0]<z);B.L=n.concat(B.L);B.end=!n.length||B.L[0][0]<=STORIA})};
const knewer=B=>{if(!B.live&&B.L.length)kload(B,`&startTime=${B.L.at(-1)[0]+B.w}`,a=>{const z=B.L.at(-1)[0];B.L=B.L.concat(a.filter(k=>k[0]>z));if(a.length<1500)B.live=true})};
// finestra attorno a un momento del passato
const kjump=(B,t,back=900)=>{B.gen++;B.busy=0;B.L=[];B.live=false;B.end=false;B.v++;kload(B,`&startTime=${Math.max(STORIA,t-back*B.w)}`,a=>{B.L=a;B.live=a.length<1500;B.end=t-back*B.w<=STORIA})};
async function kall(){const B=KB[60];if(B.busy||B.tutto||now()<B.wait)return;B.tutto=true;const g=B.busy=++B.gen,Q=[];for(let a=STORIA;a<now();a+=1500*B.w)Q.push(a);
  try{const R=await Promise.all(Q.map(a=>kget(B,`&startTime=${a}`))),M=new Map();for(const r of R)for(const k of r)M.set(k[0],k);if(g===B.gen){B.L=[...M.values()].sort((x,y)=>x[0]-y[0]);B.live=B.end=true;B.v++;B.err=0}}
  catch{B.tutto=false;B.wait=now()+3000*++B.err}
  if(g===B.gen)B.busy=0;dirty=true}
// la coda dal vivo viene dai minuti già in memoria
function ktail(B){if(!B.live||!B.L.length)return;const z=B.L.at(-1)[0],lim=Math.floor(now()/B.w)*B.w;if(lim-z>23*36e5){B.live=B.tutto=false;B.L=[];B.v++;return}
  for(let t=z;t<=lim;t+=B.w){const b=Core.bar(mins,t,B.b);if(!b)continue;const k=[t,b.o,b.h,b.l,b.c,b.v,b.b];if(t>z)B.L.push(k);else if(mins.has(t))B.L[B.L.length-1]=k}}
// candele di una durata qualsiasi: la parte vecchia si unisce una volta sola, l'ultima candela a ogni lettura
const GC=new Map();
function serie(tf){const B=KB[baseOf(tf)];ktail(B);if(!B.L.length)return[];
  const wk=Core.weekend(now())?Core.chiusoDa(now()):Infinity,P=B.end?primaS(tf):null,ok=k=>S.gW||k[0]>=wk||!Core.weekend(k[0]),key=[B.v,S.gW,wk,P?.length&&P[0][0]].join();let c=GC.get(tf);
  if(!c||c.key!==key){c={key,A:unisci(P,Core.group(B.L.filter(ok),tf))};GC.set(tf,c)}
  else{const T=Core.group(B.L.slice(c.n).filter(ok),tf);if(T.length){c.A.pop();c.A.push(...T)}}
  c.n=c.A.length?Core.lowerT(B.L,c.A.at(-1)[0]):0;return c.A}
const kneed=B=>{if(!B.L.length&&!B.busy)B.b===60?kall():kfresh(B)};

/* ---- quanti sono long e quanti short, conti e posizioni ---- */
const SE={};let seErr=false;
async function loadSent(){const J=u=>fetch(u).then(r=>r.ok?r.json():Promise.reject()),B='https://fapi.binance.com/futures/data/',q=`?symbol=${SYM}&period=1h&limit=500`,L=[
    ['conti','conti Binance',()=>J(B+'globalLongShortAccountRatio'+q).then(a=>a.map(d=>[+d.timestamp,+d.longAccount]))],
    ['grandi','conti grandi Binance',()=>J(B+'topLongShortPositionRatio'+q).then(a=>a.map(d=>[+d.timestamp,+d.longAccount]))],
    ['bybit','conti Bybit',()=>J('https://api.bybit.com/v5/market/account-ratio?category=linear&symbol=XAUUSDT&period=1h&limit=500').then(d=>d.result.list.map(k=>[+k.timestamp,+k.buyRatio]))]];
  let n=0;await Promise.all(L.map(async([k,t,f])=>{try{const a=(await f()).filter(d=>d[1]>0&&d[1]<1).sort((x,y)=>x[0]-y[0]);if(a.length){SE[k]={t,a};n++}}catch{}}));seErr=!n;dirty=true}

/* ---- stima dell'ampiezza della prossima ora, imparata da un anno di candele da un'ora ---- */
let HM=null,hmD=0;
function prossima(){const B=KB[60];kneed(B);if(!B.tutto||B.L.length<400||last===null)return null;const d=Core.trade(now());
  if(hmD!==d+B.v){hmD=d+B.v;HM=Core.hourFit(B.L.slice(0,-1).filter(k=>!Core.weekend(k[0])))}if(!HM)return null;
  let hi=-Infinity,lo=Infinity,n=0;const m0=Math.floor(now()/MIN)*MIN;for(let i=0;i<60;i++){const k=mins.get(m0-i*MIN);if(k?.h!==undefined){n++;hi=Math.max(hi,k.h);lo=Math.min(lo,k.l)}}
  const R=B.L.filter(k=>!Core.weekend(k[0])).slice(-25,-1).map(k=>k[2]-k[3]);if(n<45||R.length<20)return null;
  const v=Core.hourGuess(HM,hi-lo,R,now());return{v,mid:HM.mid,err:HM.err,r2:HM.r2,ora:hi-lo}}
