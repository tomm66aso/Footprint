/* ---- le candele prima di Binance: M15 dal 2012 in un file solo, M1 dal 2021 in un file al mese. Si scarica solo quello che si guarda ---- */
const S0=Date.UTC(2012,4,16),M1DA=Date.UTC(2021,0,3,23),SM=new Map(),MG=new Map(),PS=new Map(),AS=new Map(),AN=365*864e5;let smU=0;
// da quando le candele sono quelle di Binance; prima di qui vengono dallo storico
const cuci=()=>KB[60].tutto&&KB[60].L.length?KB[60].L[0][0]:STORIA;
const apriS=async u=>{if(!window.DecompressionStream)throw new Error('vecchio');const r=await fetch(u);if(!r.ok)throw new Error(r.status);return Core.leggiStoria(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())};
const meseK=t=>{const d=new Date(t);return d.getUTCFullYear()*12+d.getUTCMonth()},meseT=k=>Date.UTC(Math.floor(k/12),k%12,1),meseN=k=>`${Math.floor(k/12)}-${String(k%12+1).padStart(2,'0')}`;
// le candele al minuto di un mese: null finché non arrivano
function mese(k){if(k<meseK(M1DA)||k>meseK(STORIA))return null;let q=SM.get(k);if(!q)SM.set(k,q={D:null,err:0,wait:0});q.u=++smU;if(q.D)return q.D;if(q.busy||now()<q.wait)return null;q.busy=true;
  apriS(`m1/${meseN(k)}.bin`).then(D=>{q.D=D;q.err=0;const V=[...SM].filter(x=>x[1].D);if(V.length>10)SM.delete(V.sort((a,b)=>a[1].u-b[1].u)[0][0])},()=>{q.wait=now()+3000*++q.err}).finally(()=>{q.busy=false;dirty=true;lento=0});return null}
const apertaS=k=>S.gW||!Core.weekend(k[0]),segnaS=A=>{for(const k of A)k[7]=1;return A};
// un mese già unito in candele M1, M3 o M5
function meseG(k,tf){const y=[k,tf,S.gW].join();let A=MG.get(y);if(A)return A;const D=mese(k);if(!D)return null;A=segnaS(Core.group(Core.candele(D,0,Infinity).filter(apertaS),tf));if(MG.size>60)MG.clear();MG.set(y,A);return A}
/* sul grafico: quello che sta prima di Binance, dal punto in cui si è arrivati scorrendo */
function primaS(tf){const da=AS.get(tf);if(da===undefined)return null;const J=cuci(),k=[da,J,S.gW].join(),c=PS.get(tf);if(c&&c.k===k)return c.A;let A;
  if(tf>=15){if(!H10.D){dieci();return c?.A||null}A=segnaS(Core.group(Core.candele(H10.D,da,J).filter(apertaS),tf))}
  else{const P=[];for(let m=meseK(J-1);m>=meseK(da);m--){const g=meseG(m,tf);if(!g)return c?.A||null;P.unshift(g)}A=[].concat(...P);A=A.slice(Core.lowerT(A,da),Core.lowerT(A,J))}
  PS.set(tf,{k,da,A});return A}
const attesaS=tf=>AS.has(tf)&&PS.get(tf)?.da!==AS.get(tf),fondoS=tf=>tf<15?M1DA:S0;
// ancora più indietro: un anno su M15 e M30, un mese sotto, tutto in una volta da H1 in su
function altroS(tf){if(attesaS(tf))return;const d=AS.get(tf)??cuci(),n=Math.max(fondoS(tf),tf>=60?S0:tf>=15?d-AN:meseT(meseK(d-1)));if(n<d)AS.set(tf,n)}
// lo storico davanti alle candele di Binance; se il taglio cade in mezzo a una candela, le due metà si uniscono
function unisci(P,A){if(!P?.length||!A.length)return A;const a=A[0],i=Core.lowerT(P,a[0]),z=P[i];if(z&&z[0]===a[0])A[0]=[a[0],z[1],Math.max(z[2],a[2]),Math.min(z[3],a[3]),a[4],a[5],a[6]];return P.slice(0,i).concat(A)}

// sul telefono la barra sta sotto il grafico: si torna a vederlo intero
const suS=()=>{if(!wide.matches)scrollTo({top:0,behavior:calmo.matches?'auto':'smooth'})};
/* vai a un giorno: si carica quello che manca e poi il grafico si sposta. dove: 0 bordo sinistro, 1 bordo destro */
let VAI=null;
function vaiS(t,dove=.35,segno=true){const J=cuci(),tf=S.gtf;t=Math.max(fondoS(15)+864e5,Math.min(now(),t));
  if(tf<15){const B=KB[baseOf(tf)],p=((B.L[0]?.[0]??now())-Math.max(t,J))/(1500*B.w);// sotto M15 non si caricano anni di minuti: quel momento si apre nel replay, che scarica solo il suo pezzo
    if(minutiS(t)&&(t<J||p>60)){inizia(dove===1?t:Core.at(Core.localDay(t),1380));return avviso(`Su ${TFN[tf]} il passato si apre nel Replay: quello che viene dopo è nascosto.`)}
    if(t<J){avviso(`Su ${TFN[tf]} lo storico parte da gennaio 2021: sono passato a M15.`);S.gtf=15;mark();save()}}
  if(RP.on)esci();VAI={t,dove,segno,da:now()};suS();segnaV();replayBar();dirty=true}
async function pienoS(B,t){if(B.busy||now()<B.wait||now()<pausedTill)return;const g=B.busy=++B.gen,z=B.L[0][0],Q=[];for(let a=Math.max(STORIA,t);a<z;a+=1500*B.w)Q.push(a);
  try{const M=new Map();for(const r of await Promise.all(Q.map(a=>kget(B,`&startTime=${a}&endTime=${z-1}`))))for(const k of r)M.set(k[0],k);if(g===B.gen){B.L=[...M.values()].filter(k=>k[0]<z).sort((a,b)=>a[0]-b[0]).concat(B.L);B.end=t<=STORIA||!M.size;B.v++;B.err=0}}catch{if(g===B.gen)B.wait=now()+2000*++B.err}
  if(g===B.gen)B.busy=0;dirty=true}
function arrivaS(){if(!VAI||RP.on){VAI=null;return}const{t,dove,segno}=VAI,tf=S.gtf,B=KB[baseOf(tf)],J=cuci(),pw=view.W-AX,di=pw/S.gcw*dove*tf*MIN*1.6;if(now()-VAI.da>40000){VAI=null;replayBar();return avviso('Quel giorno non si carica. Riprova tra poco.')}
  if(!B.L.length)return;const giu=t-di<J?STORIA:Math.floor((t-di)/B.w)*B.w;if(!B.end&&B.L[0][0]>giu)return void pienoS(B,giu);
  if(t-di<J&&B.end){const w=Math.max(fondoS(tf),tf>=60?S0:t-Math.max(di,60*864e5)),d=AS.get(tf);if(d===undefined||d>w)AS.set(tf,w);if(primaS(tf)===null||attesaS(tf))return}
  const A=serie(tf);if(!A.length)return;view.A=A;const i=Math.min(A.length-1,Core.lowerT(A,t));off=Math.max(0,A.length-1-i-pw/S.gcw*(1-dove));man=null;sel=segno?A[i][0]:null;VAI=null;clampOff();replayBar()}

/* nel replay: le candele chiuse prima del cursore, più quella che si sta formando */
const inS=()=>RP.on&&RP.t<cuci(),RV={x:0,da:0};let RC=null;
const minutiS=t=>t>=M1DA;                             // dal 2021 la candela si forma minuto per minuto, prima a quarti d'ora
function prontoS(){if(!H10.D){dieci();return false}if(!minutiS(RP.t))return true;mese(meseK(Math.min(RP.t+3*864e5,cuci()-1)));return!!mese(meseK(RP.t))}
function replayS(tf){if(!prontoS())return RC?.tf===tf&&RC.V||[];const t=RP.t,s=Core.slot(t,tf),J=cuci();if(RV.da!==RP.da){RV.da=RP.da;RV.x=0}let A;
  if(tf>=15){const giu=tf>=60?S0:Math.max(S0,Math.floor((t-(1+RV.x)*200*864e5)/(30*864e5))*30*864e5);if(!RC||RC.tf!==tf||RC.gW!==S.gW||RC.a!==giu&&(RC.a>giu||RC.x!==RV.x)||RC.z<Math.min(J,t+tf*MIN)){const z=tf>=60?J:Math.min(J,t+60*864e5);RC={tf,gW:S.gW,x:RV.x,a:giu,z,A:segnaS(Core.group(Core.candele(H10.D,giu,z).filter(apertaS),tf))}}A=RC.A}
  else{const m=meseK(t),P=[];for(let k=m;k>=m-1-RV.x;k--){const g=meseG(k,tf);if(!g)break;P.unshift(g)}const y=[tf,m,P.length,S.gW].join();if(!RC||RC.y!==y)RC={tf,y,A:[].concat(...P)};A=RC.A}
  const n=Core.lowerT(A,s),V=A.slice(Math.max(0,n-60000),n);
  if(t>s){const q=Math.floor(t/9e5)*9e5,D=minutiS(t)?mese(meseK(t)):null,P=tf>15?Core.candele(H10.D,s,q):[];if(D)P.push(...Core.candele(D,tf>15?q:s,t));const Z=P.length?segnaS(Core.group(P.filter(apertaS),tf)):[];if(Z.length)V.push(Z[0])}
  RC.V=V;return V}
// massimo e minimo del giorno prima, dalle ore dello storico
let H1S={k:'',M:new Map()};function oreS(){const d=Core.trade(RP.t),k=d+'|'+!!H10.D;if(k!==H1S.k){H1S={k,M:new Map()};if(H10.D)for(const x of Core.group(Core.candele(H10.D,d-7*864e5,d+864e5),60))H1S.M.set(x[0],{h:x[2],l:x[3]})}return H1S.M}
// candele su cui giudicare un trade o un disegno nato nello storico: al minuto se ci sono, altrimenti a quarti d'ora
function daS(a,z){const J=cuci(),e=Math.min(z,J);if(minutiS(a)&&z<=J&&z-a<40*864e5){const L=[];let ok=true;for(let k=meseK(a);k<=meseK(e-1)&&ok;k++){const D=mese(k);if(D)L.push(...Core.candele(D,a,e));else ok=false}if(ok)return{L,b:1,w:MIN,S:1}}
  if(!H10.D){dieci();return null}const L=Core.candele(H10.D,a,e);return z>J?{L:L.concat(KB[60].L),b:60,w:36e5,S:1}:{L,b:15,w:9e5,S:1}}
