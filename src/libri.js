/* ---- libri ordini ---- */
const put2=(M,L,k)=>{for(const l of L){const q=l[1]*k;q>0?M.set(+l[0],q):M.delete(+l[0])}};
// Gate e Bitget restano fuori: i loro blocchi grossi vengono riscritti di continuo, e Bitget trasmette solo 5 $ attorno al prezzo
const BK=[
  {id:'binance',n:'Binance',url:['wss://fstream.binance.com/public/ws/xauusdt@depth@500ms'],
    async start(b){b.buf=[];b.part=false;try{const d=await get(`depth?symbol=${SYM}&limit=1000`);const B=b.buf;b.buf=null;if(!B)return;b.bid.clear();b.ask.clear();put2(b.bid,d.bids,1);put2(b.ask,d.asks,1);b.u=0;
        for(const m of B)if(m.u>=d.lastUpdateId){put2(b.bid,m.b,1);put2(b.ask,m.a,1);b.u=m.u}}
      catch{const B=b.buf||[];b.buf=null;b.part=true;for(const m of B){put2(b.bid,m.b,1);put2(b.ask,m.a,1);b.u=m.u}}b.ok=true},
    on(b,m){if(m.e!=='depthUpdate')return;if(b.buf){b.buf.push(m);return}if(b.u&&m.pu!==b.u)return'resync';put2(b.bid,m.b,1);put2(b.ask,m.a,1);b.u=m.u}},
  {id:'bybit',n:'Bybit',url:['wss://stream.bybit.com/v5/public/linear'],sub:{op:'subscribe',args:['orderbook.1000.XAUUSDT']},ping:'{"op":"ping"}',
    on(b,m){if(!m.topic?.startsWith('orderbook'))return;if(m.type==='snapshot'){b.bid.clear();b.ask.clear();b.ok=true}put2(b.bid,m.data.b,1);put2(b.ask,m.data.a,1)}},
  {id:'okx',n:'OKX',url:null,sub:{op:'subscribe',args:[{channel:'books',instId:'XAU-USDT-SWAP'}]},ping:'ping',
    on(b,m){if(m.arg?.channel!=='books'||!m.data)return;const d=m.data[0];if(m.action==='snapshot'){b.bid.clear();b.ask.clear();b.ok=true}else if(d.prevSeqId!==b.u)return'resync';b.u=d.seqId;put2(b.bid,d.bids,.001);put2(b.ask,d.asks,.001)}}
];
for(const b of BK)Object.assign(b,{bid:new Map(),ask:new Map(),W:new Map(),ok:false,try:0,sh:0,x:0});
// H: ultima ora, una lettura ogni 2 secondi. Hs: 24 ore, una ogni 10 secondi, salvata nel browser. Righe da 0.1 $ fino a 40 $ dal prezzo, in decimi di oncia
const HC=400,HN=2*HC+1,H=[],Hs=[],gone=[],big=[],r10=p=>Math.floor(p*10+1e-6);
let hmOn=false,hFrom=0;
function bOpen(b){
  clearTimeout(b.tm);const U=b.url||[].concat(X.find(x=>x.id===b.id).url);let w;try{w=new WebSocket(U[b.try%U.length])}catch{return bAgain(b)}
  b.ws=w;b.ok=false;b.u=0;b.msg=now();b.W.clear();b.bid.clear();b.ask.clear();
  w.onopen=()=>{if(w!==b.ws)return;if(b.sub)w.send(JSON.stringify(b.sub));b.start?.(b)};
  w.onmessage=e=>{if(w!==b.ws)return;b.msg=now();let m;try{m=JSON.parse(e.data)}catch{return}
    if(b.on(b,m)==='resync')bReset(b);else if(b.ok)b.try=0;beat()};
  w.onclose=()=>{if(w===b.ws)bAgain(b)};w.onerror=()=>{}}
function bAgain(b){b.ok=false;b.ws=null;b.W.clear();b.try++;clearTimeout(b.tm);b.tm=setTimeout(()=>bOpen(b),Math.min(60000,1500*2**b.try))}
function bReset(b){const w=b.ws;b.ws=null;b.ok=false;b.W.clear();try{w&&w.close()}catch{}clearTimeout(b.tm);b.tm=setTimeout(()=>bOpen(b),800)}
function ordersOn(){if(hmOn)return;hmOn=true;recall();hFrom=now();for(const b of BK)bOpen(b)}
function pings(){if(hmOn)for(const b of BK)if(b.ws&&b.ws.readyState===1){if(b.ping)try{b.ws.send(b.ping)}catch{}if(now()-b.msg>60000){const w=b.ws;bAgain(b);try{w.close()}catch{}}}
  for(const x of X)if(x.ws&&x.ws.readyState===1)try{x.ws.send(x.ping())}catch{}}
// il battito arriva anche dai messaggi degli exchange: con la scheda in secondo piano i timer del browser rallentano fino a uno al minuto
let tS=0,tP=0;function beat(){const t=now();if(t-tS>=1950){tS=t;sample()}if(t-tP>=20000){tP=t;pings()}}
setInterval(beat,250);

// una lettura ogni 2 secondi: colonna della heatmap e muri di ogni exchange
let acc10=[];
function sample(){
  const t=now();for(const k in CL)if(t-CL[k].t1>400){closeC(CL[k]);delete CL[k]}
  if(!hmOn||last===null||!live)return;
  const c0=Math.round(last*10),f=new Float32Array(HN);let n=0;
  const add=(y,q)=>{const i=y-c0+HC;if(i>=0&&i<HN)f[i]+=q};
  for(const b of BK){const keep=()=>{if(b.R&&t-b.Rt<10000){n++;for(const[y,q]of b.R)add(y,q)}};
    if(!b.ok||t-b.msg>15000){keep();continue}
    let bb=0,ba=Infinity;for(const p of b.bid.keys())if(p>bb)bb=p;for(const p of b.ask.keys())if(p<ba)ba=p;
    if(!bb||ba===Infinity){keep();continue}if(bb>ba+1){if(++b.x>3){b.x=0;bReset(b)}keep();continue}b.x=0;b.R=new Map();b.Rt=t;
    const mid=b.mid=(bb+ba)/2,x=X.find(x=>x.id===b.id),o=b.id==='binance'?0:x&&x.seen>=20?x.off:mid-last;
    if(Math.abs(o-b.sh)>.25)b.sh=Math.round(o*10)/10;             // scarto fermo finché non cambia davvero, così le righe non saltano
    const nat={a:new Map(),b:new Map()},top={a:new Map(),b:new Map()};
    for(const[s,M]of[['b',b.bid],['a',b.ask]])for(const[p,q]of M){if(Math.abs(p-mid)>42)continue;
      const k=Core.row(p),T=top[s].get(k);nat[s].set(k,(nat[s].get(k)||0)+q);if(!T||q>T[0])top[s].set(k,[q,p]);const y=r10(p-b.sh);b.R.set(y,(b.R.get(y)||0)+q)}
    for(const[y,q]of b.R)add(y,q);n++;b.tot=[...nat.a.values(),...nat.b.values()].reduce((a,c)=>a+c,0);
    for(const e of Core.walls(b.W,nat,mid,t)){const x={...e,n:b.n,p:(e.px??(e.k+.5)/2)-b.sh};gone.push(x);mangiato(x)}
    for(const w of b.W.values()){const T=top[w.s].get(w.k);if(T)w.px=T[1]}}
  if(n){const c={t,d:2000,c0,v:Uint16Array.from(f,x=>Math.min(65535,Math.round(x*10))),p:last,n};
    const u=Math.floor(t/10000);if(acc10.length&&Math.floor(acc10[0].t/10000)!==u){Hs.push(Core.blend(acc10,HN));acc10=[];if(Hs.length>8700)Hs.shift()}
    acc10.push(c);H.push(c);contaL(c);while(H.length&&H[0].t<t-36e5)H.shift();if(gone.length>400)gone.shift()}
  dirty=true}

/* ---- memoria: le letture restano nel browser per 24 ore, a pezzi di 10 minuti ---- */
const CHK=6e5,dbp=new Promise(ok=>{try{const q=indexedDB.open('footprint-oro',1);q.onupgradeneeded=()=>q.result.createObjectStore('libri');q.onsuccess=()=>ok(q.result);q.onerror=q.onblocked=()=>ok(null)}catch{ok(null)}});
let mem='wait',memT=0;
const pack=L=>{const v=new Uint16Array(L.length*HN);L.forEach((c,i)=>v.set(c.v,i*HN));return{hn:HN,t:Float64Array.from(L,c=>c.t),d:Float64Array.from(L,c=>c.d),p:Float64Array.from(L,c=>c.p),c0:Int32Array.from(L,c=>c.c0),v}};
async function recall(){const d=await dbp;if(!d){mem='no';return}
  try{const st=d.transaction('libri').objectStore('libri'),ask=q=>new Promise((ok,no)=>{q.onsuccess=()=>ok(q.result);q.onerror=no});
    const L=await ask(st.getAll(IDBKeyRange.lowerBound(now()-24*36e5))),G=await ask(st.get(-1)),old=[];
    for(const k of L)if(k.hn===HN)for(let i=0;i<k.t.length;i++)old.push({t:k.t[i],d:k.d[i],p:k.p[i],c0:k.c0[i],v:k.v.slice(i*HN,(i+1)*HN)});
    const t0=Hs.length?Hs[0].t:Infinity,V=old.filter(c=>c.t<t0);Hs.unshift(...V);V.forEach(contaL);if(G)gone.unshift(...G.filter(e=>e.t>now()-24*36e5));mem='ok'}
  catch{mem='no'}
  dirty=true}
async function store(){if(mem!=='ok'||!Hs.length)return;const d=await dbp,t=now();
  try{const x=d.transaction('libri','readwrite'),st=x.objectStore('libri'),k=Math.floor(t/CHK)*CHK;
    for(const a of[k-CHK,k]){const L=Hs.filter(c=>c.t>=a&&c.t<a+CHK);if(L.length)st.put(pack(L),a)}
    st.put(gone.slice(-200),-1);st.delete(IDBKeyRange.bound(0,t-25*36e5));x.oncomplete=()=>memT=now();x.onerror=x.onabort=()=>{mem='no'}}
  catch{mem='no'}}
setInterval(store,30000);addEventListener('pagehide',store);

/* ---- scambi grossi: gli scambi dello stesso lato entro 150 ms contano come uno ---- */
const CL={},sizes=[];let bigThr=25;
function closeC(c){sizes.push(c.q);if(sizes.length>3000)sizes.splice(0,500);nuovaB(c);if(c.q>=5){big.push({t:c.t,p:c.pq/c.q,q:c.q,sell:c.sell,id:c.id});if(big.length>4000)big.splice(0,500)}
  if(sizes.length>=200&&sizes.length%25===0)bigThr=Math.max(5,[...sizes].sort((a,b)=>a-b)[Math.floor(sizes.length*.99)])}
function aggr(id,T,pn,p,q,sell){
  const b=BK.find(b=>b.id===id);if(b&&b.ok)Core.hitWall(b.W,pn,q,sell,now());
  const k=id+sell,c=CL[k];if(c&&T-c.t1<=150){c.q+=q;c.pq+=p*q;c.t1=T;if(p<c.lo)c.lo=p;if(p>c.hi)c.hi=p;return}
  if(c)closeC(c);CL[k]={id,sell,t:T,t1:T,q,pq:p*q,lo:p,hi:p}}

