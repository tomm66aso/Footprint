/* ---- un anno di candele da 5 minuti, tenuto su questo dispositivo: serve a livelli, probabilità e statistiche ---- */
const D5=Core.anno(STORIA,now()+30*864e5),A5={ok:false,vivo:false,busy:false,letto:false,p:0,err:0,wait:0,v:0,fino:0,cod:0},AK=-2,P5=3e5;
const slot5=()=>Math.floor(now()/P5)*P5;
async function prendi5(a){for(let k=0;;k++)try{return await get(`klines?symbol=${SYM}&interval=5m&startTime=${a}&limit=1500`)}
  catch(e){if(k>=2)throw e;await new Promise(r=>setTimeout(r,Math.max(1200*(k+1),pausedTill-now())))}}
async function annoApri(){if(A5.ok||A5.busy||now()<A5.wait)return;A5.busy=true;
  if(!A5.letto){A5.letto=true;const d=await dbp;if(d)try{const q=await new Promise((ok,no)=>{const r=d.transaction('libri').objectStore('libri').get(AK);r.onsuccess=()=>ok(r.result);r.onerror=no});
    if(q&&q.da===D5.da&&q.c.length<=D5.n&&q.fino<=now()){for(const k of'ohlcvb')D5[k].set(q[k]);A5.fino=q.fino}}catch{}}
  const Q=[];for(let a=A5.fino?A5.fino-36e5:STORIA;a<now();a+=1500*P5)Q.push(a);const n=Q.length;Q.reverse();let fatti=0;
  // prima i giorni recenti: bastano per i livelli di oggi, il resto dell'anno arriva dietro
  const lavora=async()=>{while(Q.length){const a=Q.shift();for(const k of await prendi5(a))Core.metti5(D5,[k[0],+k[1],+k[2],+k[3],+k[4],+k[5],+k[9]]);fatti++;A5.p=fatti/n;if(!A5.vivo&&fatti>=Math.min(n,4)){A5.vivo=true;A5.cod=slot5()}dirty=true}};
  try{await Promise.all([lavora(),lavora(),lavora(),lavora()]);A5.ok=A5.vivo=true;A5.err=0;A5.v++;A5.cod=slot5();annoSalva()}
  catch{A5.err++;A5.wait=now()+30000*A5.err}
  A5.busy=false;dirty=true}
async function annoSalva(){const d=await dbp,m=Math.floor((slot5()-D5.da)/P5);if(!d||m<1)return;try{const x=d.transaction('libri','readwrite'),q={da:D5.da,fino:slot5()};for(const k of'ohlcvb')q[k]=D5[k].slice(0,m);x.objectStore('libri').put(q,AK)}catch{}}
// le ultime candele vengono dagli scambi dal vivo
function annoCoda(){if(!A5.vivo||hist!=='ok')return;const z=slot5();if(z-A5.cod>20*36e5&&A5.ok){A5.fino=A5.cod;A5.ok=false;return}
  for(let t=Math.min(A5.cod,z)-P5;t<=z;t+=P5){const b=Core.bar(mins,t,5);if(b)Core.metti5(D5,[t,b.o,b.h,b.l,b.c,b.v,b.b])}A5.cod=z}
const annoT=()=>A5.ok?'':A5.err&&!A5.busy?'Binance non manda lo storico a questa connessione.':`Carico un anno di candele: ${Math.round(A5.p*100)}%`;
const oggiG=()=>Core.trade(now());
let KXk='',KX=new Map();const KG=()=>{const k=[oggiG(),A5.v,S.aS,S.aE,A5.vivo].join();if(k!==KXk&&A5.vivo){KXk=k;KX=Core.contesto(D5,cfg(),oggiG())}return KX};
