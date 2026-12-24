/* ---- dati ---- */
const mins=new Map();               // minuto -> {o,h,l,c,v,b,cells}
let minId=null,maxId=null,cover=Infinity,lastT=0,last=null,gaps=[],hist='wait',live=false,lastMsg=0;
let off=0,sel=null,dirty=true,step=10,pausedTill=0,exhausted=false;
const minute=t=>{let m=mins.get(t);if(!m)mins.set(t,m={cells:new Map()});return m};

function put(d){const t=Math.floor(d.T/MIN)*MIN;Core.addTrade(minute(t).cells,+d.p,+d.q,d.m);vput(d.T,+d.p,+d.q,d.m);if(d.T>now()-FKEEP){const k=Math.floor(d.T/5000);BIN.set(k,(BIN.get(k)||0)+ +d.q)}}
const BIN=new Map();                 // once di Binance ogni 5 secondi, per il ritmo nel DOM
const fine=new Map(),FKEEP=45*MIN;   // ultimi 45 minuti: 5 secondi -> prezzo -> [vendute, comprate]
function vput(T,p,q,sell){if(T<now()-FKEEP)return;const k=Math.floor(T/5000);let c=fine.get(k);if(!c)fine.set(k,c=new Map());Core.addTrade(c,p,q,sell)}
function putK(t,o,h,l,c,v,b){const m=minute(t);if(m.v!==undefined&&m.v>v)return;Object.assign(m,{o,h,l,c,v,b})}

let fresh=true;                     // primo scambio dopo ogni (ri)collegamento
function onTrade(d){
  if(maxId!==null&&d.a<=maxId)return;
  if(maxId===null){minId=d.a;cover=d.T}
  else if(fresh&&d.a>maxId+1){
    if(d.a-maxId>60000){for(const m of mins.values()){m.cells=new Map()}fine.clear();CB.clear();gaps=[];minId=d.a;cover=d.T;exhausted=false}
    else gaps.push({next:maxId+1,to:d.a-1,t0:lastT,t1:d.T})}
  fresh=false;maxId=d.a;lastT=d.T;last=+d.p;put(d);dirty=true;aggr('binance',d.T,+d.p,+d.p,+d.q,d.m);allarmi()}

async function get(path){
  const r=await fetch(path.startsWith('http')?path:REST+path,{cache:'no-store'});
  if(r.status===429||r.status===418){pausedTill=now()+1000*(+r.headers.get('Retry-After')||60);throw Error('limite')}
  if(!r.ok)throw Error('HTTP '+r.status);
  return r.json()}

/* ---- posizioni aperte, liquidazioni, candele orarie ---- */
const OI={},raw={},h1=new Map(),m15=new Map();let U15=null,PAST=null,lqFrom=0;     // OI: exchange -> [[ora,once],...]
function oiPush(id,v,t=now()){if(!(v>0))return;const w=raw[id]||(raw[id]=[]);if(w.at(-1)?.[1]!==v){w.push([t,v]);if(w.length>40)w.shift()}
  const A=OI[id]||(OI[id]=[]),z=A.at(-1);
  if(z&&t<=z[0])return;if(z&&t-z[0]<10000&&A.length>1&&z[0]-A.at(-2)[0]<10000)A[A.length-1]=[t,v];else A.push([t,v]);if(A.length>9000)A.splice(0,1000);dirty=true}
function liq(T,q,buy,p){if(!(q>0)||T<lqFrom-2000)return;const k=minute(Math.floor(T/MIN)*MIN);(k.lq||(k.lq=[])).push({p:p||last,q,buy});dirty=true}
async function slow(){                      // cose che cambiano piano
  if(hist==='err')return;
  try{const a=await get('https://fapi.binance.com/futures/data/openInterestHist?symbol='+SYM+'&period=5m&limit=500');
    const H=a.map(d=>[+d.timestamp,+d.sumOpenInterest]).filter(d=>d[1]>0).sort((x,y)=>x[0]-y[0]),z=H.at(-1)?.[0]||0;OI.binance=[...H,...(OI.binance||[]).filter(d=>d[0]>z)]}catch{}
  try{for(const k of await get(`klines?symbol=${SYM}&interval=1h&limit=120`))h1.set(k[0],{h:+k[2],l:+k[3]})}catch{}
  // un mese a 15 minuti: serve a dire che cosa è normale
  try{const W=1500*9e5,Q=m15.size?[`&limit=60`]:[`&startTime=${now()-2*W}&limit=1500`,`&startTime=${now()-W}&limit=1500`];
    for(const q of Q)for(const k of await get(`klines?symbol=${SYM}&interval=15m${q}`))m15.set(k[0],{o:+k[1],h:+k[2],l:+k[3],c:+k[4],v:+k[5],b:+k[9]});
    normal()}catch{}
  dirty=true}
const normal=()=>{U15=Core.usual(m15,now());PAST=Core.past(m15,cfg(),now())};
const rel=(t,b)=>{if(!U15)return null;const z=Math.min(now(),t+S.tf*MIN);return z-t<S.tf*MIN*.2?null:Core.relVol(U15,b.v,t,z)};
const fmtX=x=>x===null?'':'×'+(x>=9.95?Math.round(x):x.toFixed(1));

/* ---- opzioni Bybit, calendario e tassi, report dei fondi ---- */
let CH=null,chT=0,chErr=false,EV=[],TA=[],oggiErr='',COT=[],cotErr=false,IV0=null;
const day0=()=>Core.at(Core.trade(now()),-60);
async function loadCh(){if(document.hidden&&CH)return;try{const r=await fetch('https://api.bybit.com/v5/market/tickers?category=option&baseCoin=XAUT'),d=await r.json();if(!d.result?.list?.length)throw 0;
    CH=Core.chain(d.result.list,now());chT=now();chErr=false;
    // la volatilità della prima lettura del giorno resta ferma: il cono non deve muoversi con il prezzo
    const iv=Core.ivFor(CH,now(),864e5),d0=day0();let L={};try{L=JSON.parse(localStorage.getItem('footprint-oro-iv')||'{}')}catch{}
    if(iv&&!L[d0]){L[d0]=+iv.toFixed(4);for(const k of Object.keys(L).sort().slice(0,-90))delete L[k];try{localStorage.setItem('footprint-oro-iv',JSON.stringify(L))}catch{}}
    IV0={d:d0,iv:L[d0]||iv,now:iv}}
  catch{chErr=true}dirty=true}
async function loadOg(){try{const r=await fetch('/api/oggi');if(!r.ok)throw 0;const d=await r.json();EV=(d.eventi||[]).sort((a,b)=>a.t-b.t);TA=d.tassi||[];CU=d.curva||[];UP=d.passate||{};EF=d.effr||null;oggiErr=Object.keys(d.err||{}).join(', ')}catch{oggiErr='tutto'}dirty=true}
async function loadCot(){try{const r=await fetch('https://publicreporting.cftc.gov/resource/72hh-3qpy.json?cftc_contract_market_code=088691&$select=report_date_as_yyyy_mm_dd,m_money_positions_long_all,m_money_positions_short_all&$order=report_date_as_yyyy_mm_dd%20DESC&$limit=157');if(!r.ok)throw 0;
    COT=(await r.json()).map(d=>({t:Date.parse(d.report_date_as_yyyy_mm_dd.slice(0,10)),l:+d.m_money_positions_long_all,s:+d.m_money_positions_short_all})).filter(d=>d.l>0).reverse();cotErr=false}catch{cotErr=true}dirty=true}
let ogOn=false;function oggiOn(){if(ogOn)return;ogOn=true;loadCh();loadCot();setInterval(()=>{if(S.view==='ma'||S.view==='st')loadCh()},3e5);setInterval(loadCot,6*36e5)}
// uscite allo stesso minuto: una riga sola
const groups=(a,z)=>{const G=[];for(const e of EV){if(e.t<a||e.t>=z)continue;const g=G.at(-1);if(g&&g.t===e.t){g.L.push(e);g.k=Math.max(g.k,e.k)}else G.push({t:e.t,k:e.k,L:[e]})}return G};
async function oiNow(){if(hist!=='ok'||document.hidden||btBusy||now()<pausedTill)return;try{const d=await get('openInterest?symbol='+SYM);oiPush('binance',+d.openInterest)}catch{}}

/* ---- gli altri exchange: solo flusso dal vivo ---- */
const sec=()=>Math.floor(now()/1000);
const X=[
  {id:'bybit',n:'Bybit',url:'wss://stream.bybit.com/v5/public/linear',sub:()=>({op:'subscribe',args:['publicTrade.XAUUSDT']}),ping:()=>'{"op":"ping"}',
    more:()=>[{op:'subscribe',args:['tickers.XAUUSDT']},{op:'subscribe',args:['allLiquidation.XAUUSDT']}],
    oi:m=>m.topic==='tickers.XAUUSDT'?+m.data.openInterest/2:0,                                              // conta entrambi i lati
    lq:m=>m.topic==='allLiquidation.XAUUSDT'?m.data.map(d=>[d.T,+d.v,d.S==='Sell']):0,                        // S: lato della posizione liquidata
    get:m=>m.topic==='publicTrade.XAUUSDT'?m.data.map(d=>[d.T,+d.p,+d.v,d.S==='Sell']):0},
  {id:'okx',n:'OKX',url:['wss://ws.okx.com:8443/ws/v5/public','wss://ws.okx.com/ws/v5/public','wss://wseea.okx.com/ws/v5/public','wss://wseea.okx.com:8443/ws/v5/public'],sub:()=>({op:'subscribe',args:[{channel:'trades',instId:'XAU-USDT-SWAP'}]}),ping:()=>'ping',
    more:()=>[{op:'subscribe',args:[{channel:'open-interest',instId:'XAU-USDT-SWAP'}]},{op:'subscribe',args:[{channel:'liquidation-orders',instType:'SWAP'}]}],
    oi:m=>m.arg?.channel==='open-interest'&&m.data?+m.data[0].oiCcy:0,
    lq:m=>m.arg?.channel==='liquidation-orders'&&m.data?m.data.filter(d=>d.instId==='XAU-USDT-SWAP').flatMap(d=>d.details.map(k=>[+k.ts,k.sz*.001,k.side==='buy'])):0,
    get:m=>m.arg?.channel==='trades'&&m.data?m.data.map(d=>[+d.ts,+d.px,d.sz*.001,d.side==='sell']):0},          // 1 contratto = 0.001 once
  {id:'bitget',n:'Bitget',url:'wss://ws.bitget.com/v2/ws/public',sub:()=>({op:'subscribe',args:[{instType:'USDT-FUTURES',channel:'trade',instId:'XAUUSDT'}]}),ping:()=>'ping',
    more:()=>[{op:'subscribe',args:[{instType:'USDT-FUTURES',channel:'ticker',instId:'XAUUSDT'}]}],oi:m=>m.arg?.channel==='ticker'&&m.data?+m.data[0].holdingAmount:0,
    get:m=>m.action==='update'&&m.arg?.channel==='trade'?m.data.map(d=>[+d.ts,+d.price,+d.size,d.side==='sell']):0},
  {id:'gate',n:'Gate',url:'wss://fx-ws.gateio.ws/v4/ws/usdt',sub:()=>({time:sec(),channel:'futures.trades',event:'subscribe',payload:['XAU_USDT']}),ping:()=>JSON.stringify({time:sec(),channel:'futures.ping'}),
    more:()=>[],oi:()=>0, // niente posizioni aperte: total_size sale con gli scambi e poi torna indietro di colpo, falsa i 15 minuti
    get:m=>m.channel==='futures.trades'&&m.event==='update'?m.result.filter(d=>!d.is_internal).map(d=>[Math.round(d.create_time_ms<1e12?d.create_time_ms*1000:d.create_time_ms),+d.price,Math.abs(d.size)*1e-4,+d.size<0]):0} // 1 contratto = 0.0001 once
];
function xOpen(x){
  let w;clearTimeout(x.tm);try{w=new WebSocket([].concat(x.url)[(x.try||0)%[].concat(x.url).length])}catch{return xAgain(x)}
  x.ws=w;x.ok=false;x.msg=now();
  w.onopen=()=>{if(w===x.ws)for(const q of[x.sub(),...x.more()])w.send(JSON.stringify(q))};
  w.onmessage=e=>{if(w!==x.ws)return;x.msg=now();let m;try{m=JSON.parse(e.data)}catch{return}
    if(m.event==='error'&&!x.ok&&/channel:trades/.test(e.data)){try{w.close()}catch{}return}
    const v=x.oi(m);if(v>0)return oiPush(x.id,v);
    const Q=x.lq?.(m);if(Q){for(const q of Q)liq(...q);return}
    const L=x.get(m);if(!L)return;
    if(!x.ok){x.ok=true;if(Array.isArray(x.url))x.url=[w.url,...x.url.filter(u=>u!==w.url)];x.try=0;const t=now();if(!x.start)x.start=t;const h=x.holes?.at(-1);if(h&&h[1]===Infinity)h[1]=t;x.from=t-1500}
    if(last===null||!live)return;                       // senza Binance non c'è un prezzo a cui riallinearsi
    for(const[T,p,q,sell]of L){if(T<x.from||T<(x.lastT||0)||!(q>0))continue;x.lastT=T;
      const k=minute(Math.floor(T/MIN)*MIN),pa=Core.align(x,p,last,T);Core.addTrade(k.xc||(k.xc=new Map()),pa,q,sell);vput(T,pa,q,sell);aggr(x.id,T,p,pa,q,sell);
      const c=(k.x||(k.x={}))[x.id]||(k.x[x.id]=[0,0]);c[0]+=q;if(!sell)c[1]+=q}
    dirty=true};
  w.onclose=()=>{if(w===x.ws)xAgain(x)};w.onerror=()=>{}}
function xAgain(x){if(x.ok)(x.holes||(x.holes=[])).push([x.msg,Infinity]);x.ok=false;x.ws=null;x.try=(x.try||0)+1;clearTimeout(x.tm);x.tm=setTimeout(()=>xOpen(x),Math.min(60000,1500*2**x.try));dirty=true}
const xFull=(x,a,b)=>x.start&&x.start<=a&&!(x.holes||[]).some(h=>h[0]<b&&h[1]>a);  // ha tutti gli scambi tra a e b?
setInterval(()=>{for(const x of X)if(x.ws&&x.ws.readyState===1){if(now()-x.msg>60000){const w=x.ws;xAgain(x);try{w.close()}catch{}}}},20000);
// chi spinge nella candela [a,b): Binance più gli exchange che l'hanno vista tutta
function accord(a,b,dir){const L=[{n:'Binance',...Core.share(mins,'binance',a,b)}];
  for(const x of X)if(xFull(x,a,Math.min(b,now())))L.push({n:x.n,...Core.share(mins,x.id,a,b)});
  const P=L.filter(e=>e.v>0);return{tot:P.length,ok:P.filter(e=>e.s*dir>=.02).length}}

async function klines(){
  const have=[...mins].reduce((a,[t,m])=>m.o!==undefined&&t>a?t:a,0);
  const n=have?Math.min(1500,Math.ceil((now()-have)/MIN)+3):1500;
  try{const a=await get(`klines?symbol=${SYM}&interval=1m&limit=${n}`);
    for(const k of a)putK(k[0],+k[1],+k[2],+k[3],+k[4],+k[5],+k[9]);
    if(last===null&&a.length)last=+a.at(-1)[4];
    hist='ok'}
  catch{hist=hist==='ok'?'ok':'err'}
  dirty=true;conn()}

/* scambi passati: prima i buchi, poi indietro fino alla candela più a sinistra che stai guardando */
let btBusy=false,busy=false,nextAt=0,sent=0,fails=0;
const vuole=(v,w,l,p=S)=>v==='gr'?vuoleB(p,l):v!=='fp'&&v!=='hm'?Infinity:v==='hm'?now()-Math.min(4*36e5,Math.max(36e5,hoff+S.hw*MIN)):w>=26&&l?l:Infinity;
const wantFrom=()=>Math.min(domOn()?now()-3*MIN:Infinity,GK.includes(S.view)&&multi()?Math.min(vuole(S.view,S.colW,view.left),...altri().map(i=>vuole(S.ri.P[i].v,S.ri.P[i].colW,RI.T[i].view.left,S.ri.P[i]))):vuole(S.view,S.colW,view.left));
async function pump(){
  if(btBusy||busy||now()<nextAt||now()<pausedTill||minId===null||hist==='err')return;
  const g=gaps[0];
  if(!g&&(exhausted||cover<=wantFrom()||minId<=1))return;
  busy=true;
  try{
    if(g){const a=await get(`aggTrades?symbol=${SYM}&fromId=${g.next}&limit=1000`);let n=0;
      for(const d of a)if(d.a>=g.next&&d.a<=g.to){put(d);n=d.a}
      if(!n||n>=g.to||gaps[0]!==g)gaps=gaps.filter(x=>x!==g);else g.next=n+1}
    else{const top=minId,from=Math.max(1,top-1000),a=await get(`aggTrades?symbol=${SYM}&fromId=${from}&limit=1000`);
      const ok=a.filter(d=>d.a<top);
      if(top===minId){ // non applicare se nel frattempo si è ripartiti da zero
        if(!ok.length)exhausted=true;
        else{for(const d of ok)put(d);passatiB(ok);minId=from;cover=ok[0].T}}}
    fails=0}
  catch{if(++fails>=4)exhausted=true}
  busy=false;dirty=true;
  nextAt=now()+(fails?3000:sent++<12?200:850)} // Binance concede 2400 punti al minuto, ogni richiesta ne vale 20

let ws,retry=0,wsTimer;
function open(){
  clearTimeout(wsTimer);fresh=true;lastMsg=now();if(!lqFrom)lqFrom=now();
  try{ws=new WebSocket(WS)}catch{return again()}
  const me=ws;
  me.onmessage=e=>{if(me!==ws)return;const d=JSON.parse(e.data);lastMsg=now();
    if(!live){live=true;retry=0;conn()}
    if(d.e==='aggTrade')onTrade(d);
    else if(d.e==='kline'){const k=d.k;putK(k.t,+k.o,+k.h,+k.l,+k.c,+k.v,+k.V);dirty=true}
    else if(d.e==='forceOrder')liq(d.o.T,+d.o.z||+d.o.q,d.o.S==='BUY',+d.o.ap)};
  me.onclose=()=>{if(me===ws)again()};
  me.onerror=()=>{}}
function again(){live=false;conn();clearTimeout(wsTimer);wsTimer=setTimeout(()=>{klines();open()},Math.min(20000,1000*2**retry++))}
function restart(){const o=ws;ws=null;try{o&&o.close()}catch{}live=false;retry=0;exhausted=false;fails=0;if(hist==='err')hist='wait';conn();klines();open()}

function conn(){
  const c=$('conn'),off=!live&&retry>1;
  c.dataset.s=live?'on':off?'off':'wait';
  c.lastChild.textContent=live?'In diretta':off?'Non collegato':'Collegamento…';
  const any=[...mins.values()].some(m=>m.o!==undefined),m=$('msg');
  m.hidden=any;
  if(!any&&off){
    m.innerHTML='<b>Binance non risponde da questa connessione</b><span>La rete, la VPN o il paese da cui ti colleghi potrebbe bloccare Binance. Prova da un\'altra rete, per esempio dai dati del telefono.</span><button class="btn" id="rt">Riprova</button>';
    $('rt').onclick=()=>{m.innerHTML='<b>Riprovo…</b><span></span>';restart()}}}

