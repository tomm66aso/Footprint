/* ---- bolle: le aggressioni più grosse sulle candele. Una bolla è quello che lo stesso lato ha scambiato su un exchange senza fermarsi più di 150 ms ---- */
const BMIN=50,BLV=[['tutte',50,3],['medie',100,2],['grosse',200,2]],BNOTE=['tutte','medie','grosse'],HBN=[[90,45],[45,24],[15,9]];   // misura: nome, once minime, quante al massimo per candela. HBN: quanti cerchi negli Ordini, su schermo largo e stretto
if(![0,1,2].includes(S.bq))S.bq=1;if(![0,1,2].includes(S.hbq))S.hbq=0;
// GRB: ultime 24 ore in ordine di tempo, dal vivo da tutti gli exchange e dagli scambi di Binance ricaricati
const GRB=[],BA0=Date.UTC(2025,11,11),ARB=new Map(),ABS={n:0,v:0},BOK=new Set();let bDa=0;
function nuovaB(c){if(c.hi-c.lo>=SPZ.passi&&c.q>=SPZ.once){SW.push({t:c.t,lo:c.lo,hi:c.hi,q:c.q,sell:c.sell,id:c.id});if(SW.length>60)SW.shift()}
  if(c.q<BMIN)return;const b={t:c.t,p:c.pq/c.q,q:c.q,sell:c.sell,id:c.id};let i=GRB.length;while(i&&GRB[i-1].t>b.t)i--;GRB.splice(i,0,b);if(GRB.length>9000)GRB.splice(0,1000);dirty=true}
// scambi di Binance ricaricati all'indietro: valgono al posto di quelli già salvati per lo stesso pezzo di tempo
function passatiB(L){if(!L.length)return;const a=L[0].T,z=L.at(-1).T,A=Core.aggressioni(BMIN);for(const d of L)A.scambio(d.T,+d.p,+d.q,d.m);const N=A.fine().map(b=>({t:b.t,p:b.p,q:b.q,sell:b.sell,id:'binance'})),i=Core.lowerO(GRB,a),j=Core.lowerO(GRB,z+1),R=GRB.slice(i,j).filter(b=>b.id!=='binance');
  GRB.splice(i,j-i,...[...R,...N].sort((x,y)=>x.t-y.t));bDa=bDa?Math.min(bDa,a):a}
// oggi in archivio non c'è ancora: dagli scambi di Binance, all'indietro fino a dove si vede. Sul computer da solo, sul telefono un'ora e il resto si chiede
const oggiB=()=>Math.floor(now()/864e5)*864e5,vuoleB=(p,l)=>(p.gI||'').split(' ').includes('gr')&&!RP.on&&p.gtf<=240?Math.min(now()-36e5,wide.matches||BOK.has(oggiB())?Math.max(oggiB(),l||0):Infinity):Infinity;
async function ricordaG(){const d=await dbp;if(!d)return;try{const q=await new Promise((ok,no)=>{const r=d.transaction('libri').objectStore('libri').get(-3);r.onsuccess=()=>ok(r.result);r.onerror=no});if(!q)return;const V=q.L.filter(b=>b.t>now()-864e5),z=GRB[0]?.t??Infinity,y=big[0]?.t??Infinity;
    GRB.unshift(...V.filter(b=>b.q>=BMIN&&b.t<z));big.unshift(...V.filter(b=>b.t>now()-36e5&&b.t<y));if(sizes.length<200&&q.s>=5)bigThr=q.s;dirty=true}catch{}}
async function salvaG(){const d=await dbp;if(!d||!GRB.length&&!big.length)return;const t=now();while(GRB.length&&GRB[0].t<t-26*36e5)GRB.shift();try{d.transaction('libri','readwrite').objectStore('libri').put({L:[...GRB,...big.filter(b=>b.t>t-36e5&&b.q<BMIN).slice(-600)].sort((a,b)=>a.t-b.t),s:bigThr},-3)}catch{}}
ricordaG();setInterval(salvaG,30000);addEventListener('pagehide',salvaG);

/* ---- il passato: l'archivio pubblico di Binance, un file al giorno di 5-15 MB. Si tengono solo le aggressioni grosse, poche decine di kB ---- */
const chiaveBo=d=>-100000-d/864e5,PESO=8;
const LAVB=`const F=${Core.aggressioni.toString()};onmessage=async e=>{const{d,u,min}=e.data;try{const r=await fetch(u);if(!r.ok)return postMessage({d,st:r.status});let b=new Uint8Array(await r.arrayBuffer());const v=new DataView(b.buffer);let k=b.length-22;while(k>=0&&v.getUint32(k,true)!==0x06054b50)k--;if(k<0)throw 0;
const c=v.getUint32(k+16,true),m=v.getUint16(c+10,true),n=v.getUint32(c+20,true),h=v.getUint32(c+42,true),s=h+30+v.getUint16(h+26,true)+v.getUint16(h+28,true),A=F(min);let f=new Blob([b.subarray(s,s+n)]).stream();b=null;if(m)f=f.pipeThrough(new DecompressionStream('deflate-raw'));
const R=f.pipeThrough(new TextDecoderStream()).getReader();for(;;){const{done,value}=await R.read();if(done)break;A.leggi(value)}const L=A.fine(),O=new Float32Array(L.length*3);L.forEach((x,i)=>{O[i*3]=(x.t-d)/1000;O[i*3+1]=x.p;O[i*3+2]=x.sell?-x.q:x.q});postMessage({d,st:200,O},[O.buffer])}catch{postMessage({d,st:0})}}`;
let LV1=null;const attesaB=new Map();
function lavoroB(d){return new Promise(ok=>{try{if(!LV1){LV1=new Worker(URL.createObjectURL(new Blob([LAVB],{type:'text/javascript'})));LV1.onmessage=e=>{attesaB.get(e.data.d)?.(e.data);attesaB.delete(e.data.d)};LV1.onerror=()=>{for(const f of attesaB.values())f({st:0});attesaB.clear()}}
    attesaB.set(d,ok);LV1.postMessage({d,min:BMIN,u:`https://data.binance.vision/data/futures/um/daily/aggTrades/${SYM}/${SYM}-aggTrades-${new Date(d).toISOString().slice(0,10)}.zip`})}catch{ok({st:0})}})}
const apriBo=(d,O)=>{const L=[];for(let i=0;i<O.length;i+=3)L.push({t:d+Math.round(O[i]*1000),p:O[i+1],q:Math.abs(O[i+2]),sell:O[i+2]<0,id:'binance'});return L};
async function leggiBo(d){const q=ARB.get(d);q.busy=true;const D=await dbp;if(D)q.D=await new Promise(ok=>{const r=D.transaction('libri').objectStore('libri').get(chiaveBo(d));r.onsuccess=()=>ok(r.result?.b?apriBo(d,r.result.b):null);r.onerror=()=>ok(null)});q.letto=true;q.busy=false;ABS.v++;dirty=true}
async function scaricaBo(d){const q=ARB.get(d);q.busy=q.giu=true;ABS.n++;const r=await lavoroB(d);if(r.st===200){q.D=apriBo(d,r.O);q.err=0;const D=await dbp;if(D)try{D.transaction('libri','readwrite').objectStore('libri').put({b:r.O},chiaveBo(d))}catch{}}
  // un giorno vecchio che manca non arriverà più, quello di ieri esce in mattinata
  else if(r.st===404||r.st===403){q.err=0;if(now()-d>4*864e5)q.D=[];else q.wait=now()+20*MIN}else q.wait=now()+20000*++q.err;q.busy=q.giu=false;ABS.n--;ABS.v++;dirty=true}
// da solo solo sul computer e per pochi giorni: il resto si chiede, perché pesa
const daSoloB=n=>wide.matches&&n<=5&&!navigator.connection?.saveData;
const BST={manca:0,giu:0,err:false,G:[],auto:false,oggi:0};
function chiediBo(G){if(!window.Worker||!window.DecompressionStream)return;const t=Math.floor(now()/864e5)*864e5,M=[];let giu=0,err=false;for(let i=G.length-1;i>=0;i--){const d=G[i];if(d<BA0||d>=t)continue;let q=ARB.get(d);if(!q)ARB.set(d,q={D:null,err:0,wait:0,letto:false,busy:false});if(q.D)continue;if(!q.letto){if(!q.busy)leggiBo(d);continue}if(q.giu)giu++;if(q.err>1)err=true;if(q.wait>now()&&!q.err)continue;M.push(d)}
  const auto=daSoloB(M.length),V=M.filter(d=>{const q=ARB.get(d);return!q.busy&&now()>=q.wait&&(auto||BOK.has(d))});for(const d of V){if(ABS.n>=(wide.matches?2:1))break;scaricaBo(d)}
  // il pezzo di oggi che manca: sul telefono si aggiunge ai giorni da chiedere
  if(!RQS){const da=Math.max(t,view.left||0),buco=!RP.on&&G.at(-1)===t&&minId!==null&&!exhausted&&cover-da>5*MIN&&now()-36e5>da,chiedi=buco&&!wide.matches&&!BOK.has(t);if(chiedi)M.push(t);BST.oggi=buco&&!chiedi?cover:0;
    Object.assign(BST,{manca:M.filter(d=>!auto&&!BOK.has(d)||d===t).length,giu:giu+V.length,err,G:M});segnaBo()}}
const giorniBo=(A,i0,i1,tf)=>{const G=[],z0=Math.floor((Math.min(Core.next(A[i1][0],tf),ora())-1)/864e5)*864e5;for(let i=i0;i<=i1;i++){const d=Math.floor(A[i][0]/864e5)*864e5;if(G.at(-1)!==d)G.push(d)}if(G.at(-1)!==z0)G.push(z0);return G};
// quelle da disegnare: per i giorni in archivio vale l'archivio, per le ultime ore quello che si è visto dal vivo
function bolleV(A,i0,i1,tf,muto){const G=giorniBo(A,i0,i1,tf);if(!muto)chiediBo(G);const L=[],ok=new Set();for(const d of G){const D=ARB.get(d)?.D;if(D?.length){L.push(D);ok.add(d)}}const a=Core.lowerO(GRB,A[i0][0]);L.push(ok.size?GRB.slice(a).filter(b=>b.id!=='binance'||!ok.has(Math.floor(b.t/864e5)*864e5)):GRB.slice(a));
  const[,once,n]=BLV[S.bq],W=tf*MIN;let R=[];for(const Q of L)if(Q.length)R.push(Q);if(!R.length)return[];
  // due elenchi sulla stessa candela: si scelgono insieme
  if(R.length>1){const U=[].concat(...R).filter(b=>b.q>=once).sort((x,y)=>x.t-y.t);R=[U]}
  return Core.perCandela(A,i0,i1,W,R,once,n,ora())}
function bolleD(g,{Y,A,i0,i1,cw,pw,bot,tf}){if(tf>240){if(!RQS&&!$('boc').hidden)segnaBo();return}const L=bolleV(A,i0,i1,tf),r=Math.min(15,4+cw*.75),M=[];g.textAlign='center';g.textBaseline='middle';g.lineWidth=1.25;
  for(const b of L){if(M.length>=350)break;const y=Y(b.p);if(y<TOP||y>bot)continue;const x=Xt(b.t),z=2.5+r*Math.sqrt(Math.min(1,b.q/600));if(x>pw+z||x<-z||M.some(m=>Math.hypot(m[0]-x,m[1]-y)<m[2]+z*.55))continue;M.push([x,y,z]);   // sotto una più grande non si disegna
    g.beginPath();g.arc(x,y,z,0,7);g.fillStyle=`rgba(${b.sell?C.sellFA:C.buyFA},.88)`;g.fill();g.strokeStyle='#fff';g.stroke();if(z>=9.5){g.fillStyle='#fff';g.font=`600 ${z>12?11:10}px ${F}`;g.fillText(vol(b.q),x,y+.5)}}}

/* ---- i tasti: su Candele e su Ordini, anche a schermo intero ---- */
function segnaBo(){if(RQS)return;const on=haI('gr'),m=BST.manca,t=!on||S.gtf>240||S.view!=='gr'?'':m?`Carica le bolle di ${m===1?'un giorno':m+' giorni'}, circa ${m*PESO} MB`:BST.giu?`Carico le bolle: ${BST.giu===1?'ultimo giorno':'ancora '+BST.giu+' giorni'}…`:BST.err?'L\'archivio di Binance non risponde, riprovo':BST.oggi?`Carico le bolle di oggi, per ora dalle ${hm(BST.oggi)}`:'';
  $('bo').setAttribute('aria-pressed',on);$('boq').hidden=!on;put3($('boq'),BNOTE[S.bq]);$('boq').setAttribute('aria-label',`Bolle ${BNOTE[S.bq]}, da ${BLV[S.bq][1]} once: cambia misura`);$('boc').hidden=!t;put3($('boc'),t);$('boc').disabled=!m;
  $('hbo').setAttribute('aria-pressed',!!S.hB);$('hbq').hidden=!S.hB;put3($('hbq'),BNOTE[S.hbq]);$('hB').checked=!!S.hB;put3($('ingr'),`Da ${BLV[S.bq][1]} once`);put3($('ingc'),t);$('ingc').hidden=!t;$('ingc').disabled=!m;for(const b of $('inbq').children)b.setAttribute('aria-pressed',+b.dataset.v===S.bq)}
$('bo').onclick=()=>{mettiI('gr',!haI('gr'));fattoI()};$('boq').onclick=()=>{S.bq=(S.bq+1)%3;save();segnaBo();sporcaR();dirty=true;sveglia()};
$('hbo').onclick=()=>{S.hB=!S.hB;save();segnaBo();testateR();dirty=true;sveglia()};$('hbq').onclick=()=>{S.hbq=(S.hbq+1)%3;save();segnaBo();dirty=true;sveglia()};
for(const i of['boc','ingc'])$(i).onclick=()=>{for(const d of BST.G)BOK.add(d);dirty=true;sveglia()};
$('inbq').onclick=e=>{const v=e.target.dataset?.v;if(v===undefined)return;S.bq=+v;save();segnaBo();sporcaR();dirty=true};
