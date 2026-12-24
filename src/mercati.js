/* ---- gli altri mercati: prezzi, legame con l'oro e quanto del movimento di oggi viene da loro ---- */
// tutto da Binance: euro dallo spot, il resto dai perpetual. d: cifre dopo il punto, e: lo strumento, quando non è il mercato stesso
const MK=[{k:'arg',n:'Argento',s:'XAGUSDT',d:2},{k:'eur',n:'Euro/dollaro',s:'EURUSDT',spot:1,d:4},{k:'tmf',n:'Titoli USA',e:'20 anni, TMF',s:'TMFUSDT',d:2,leva:3},{k:'spy',n:'S&P 500',e:'SPY',s:'SPYUSDT',d:1},{k:'qqq',n:'Nasdaq',e:'QQQ',s:'QQQUSDT',d:1},{k:'pet',n:'Petrolio',s:'CLUSDT',d:2},{k:'ram',n:'Rame',s:'COPPERUSDT',d:3},{k:'pla',n:'Platino',s:'XPTUSDT',d:0},{k:'btc',n:'Bitcoin',s:'BTCUSDT',d:0}];
const Q15=9e5,MKw={on:false,p:'',sp:'',ok:false,t:0,err:0};for(const m of MK)Object.assign(m,{L:new Map(),p:null,st:'wait'});
// per i soli dati di mercato lo spot ha un indirizzo dedicato; quello normale resta di riserva
const SPOT=['https://data-api.binance.vision/api/v3/','https://api.binance.com/api/v3/'],mkG=(m,q)=>m.spot?get(SPOT[0]+q).catch(()=>get(SPOT[1]+q)):get(REST+q);
const mkR=(m,q)=>mkG(m,`klines?symbol=${m.s}&interval=15m${q}`).then(a=>{for(const k of a)m.L.set(k[0],[+k[1],+k[4]]);if(a.length&&(m.p===null||a.at(-1)[0]>=Math.floor(now()/Q15)*Q15-Q15))m.p??=+a.at(-1)[4]});
// un mese di candele da 15 minuti, a pezzi: il pezzo più recente per primo
async function mkStoria(m){const lim=m.spot?1000:1500,n=Math.ceil(2900/lim);try{for(let i=0;i<n;i++)await mkR(m,`&startTime=${Math.floor(now()/Q15)*Q15-(i+1)*lim*Q15+Q15}&limit=${lim}`);m.st='ok'}catch{m.st=m.L.size>200?'ok':'err'}dirty=true}
async function mkCarica(){if(MKw.busy)return;MKw.busy=true;const Q=MK.filter(m=>m.st!=='ok');const uno=async()=>{while(Q.length)await mkStoria(Q.shift())};await Promise.all([uno(),uno(),uno()]);MKw.busy=false;MKw.t=now()}
function mkApri(U,spot){let w,t=0,i=0;const vai=()=>{try{w=new WebSocket(U[i++%U.length])}catch{return poi()}const io=w;let u=now();
    w.onmessage=e=>{u=now();t=0;let d;try{d=JSON.parse(e.data)}catch{return}d=d.data||d;if(d.e!=='kline')return;const m=MK.find(m=>m.s===d.s&&!!m.spot===spot);if(!m)return;m.p=+d.k.c;m.L.set(d.k.t,[+d.k.o,+d.k.c]);MKw.ok=true};
    w.onclose=()=>{if(io===w)poi()};w.onerror=()=>{};const c=setInterval(()=>{if(io!==w)return clearInterval(c);if(now()-u>90000){clearInterval(c);try{w.close()}catch{}poi()}},30000)},
  poi=()=>{w=null;setTimeout(()=>{vai();if(hist==='ok')for(const m of MK)if(!!m.spot===spot&&m.st==='ok')mkR(m,'&limit=40').catch(()=>{})},Math.min(60000,2000*2**t++))};vai()}
function mercatiOn(){if(MKw.on){if(!MKw.busy&&now()-MKw.t>6e4&&MK.some(m=>m.st!=='ok'))mkCarica();return}MKw.on=true;mkCarica();const f=s=>MK.filter(m=>!!m.spot===s).map(m=>m.s.toLowerCase()+'@kline_15m').join('/');mkApri(['wss://fstream.binance.com/market/ws/'+f(false)],false);mkApri(['wss://data-stream.binance.vision/ws/'+f(true),'wss://stream.binance.com:9443/ws/'+f(true)],true)}
// il prezzo di partenza della giornata: la prima candela dalle 23:00, o l'ultima prima se quel mercato era fermo
const mkA=m=>{const a=day0();for(let t=a;t<Math.min(now(),a+4*36e5);t+=Q15){const k=m.L.get(t);if(k)return k[0]}return null},mkV=m=>{const a=mkA(m);return a&&m.p?m.p/a-1:null};
// chiusure dell'oro a 15 minuti: il mese già scaricato, più le ultime dai minuti dal vivo
const oroC=t=>{const k=t>=Math.floor(now()/Q15)*Q15-Q15?Core.bar(mins,t,15):null;return k?.c??m15.get(t)?.c??null};
const rit=(a,b)=>a>0&&b>0?Math.log(b/a):null;
// giornate con i rendimenti allineati: y l'oro, x i mercati chiesti
function giornateM(ks,n=22){const M=ks.map(k=>MK.find(m=>m.k===k)),G=[],z=oggiG();let d=z-864e5;for(let i=0;i<40&&G.length<n;i++,d-=864e5){if(!Core.aperta(d))continue;const a=Core.at(d,-60),b=Core.at(d,1320),g={d,y:[],x:[],t:[]};
    for(let t=a+Q15;t<b;t+=Q15){const y=rit(oroC(t-Q15),oroC(t)),x=M.map(m=>rit(m.L.get(t-Q15)?.[1],m.L.get(t)?.[1]));if(y===null||x.some(v=>v===null))continue;g.y.push(y);g.x.push(x);g.t.push(t)}
    if(g.y.length>40)G.push(g)}return G}
let lgK='',lgV=null,lgM=null;
function legamiM(){const k=[oggiG(),Math.floor(now()/9e5),m15.size>500,MK.filter(m=>m.st==='ok').length].join();if(k===lgK)return lgV;if(m15.size<500)return null;lgK=k;lgM=new Map();
  // legame di ognuno con l'oro: rendimenti di un'ora, ultimo mese
  for(const m of MK){if(m.st!=='ok')continue;const L=[];for(const g of giornateM([m.k])){for(let i=0;i+3<g.y.length;i+=4)L.push([g.y[i]+g.y[i+1]+g.y[i+2]+g.y[i+3],g.x[i][0]+g.x[i+1][0]+g.x[i+2][0]+g.x[i+3][0]])}lgM.set(m.k,Core.correla(L))}
  const ks=['eur','tmf','spy'].filter(k=>MK.find(m=>m.k===k).st==='ok');lgV=null;if(ks.length){const q=Core.legami(giornateM(ks));if(q)lgV={...q,ks}}return lgV}
// di quanto si è mosso l'oro dalle 23:00 e quanto ci hanno messo gli altri
const PERN={eur:['Dollaro',v=>v>0?'scende':'sale'],tmf:['Tassi USA',v=>v>0?'scendono':'salgono'],spy:['Borse',v=>v>0?'salgono':'scendono']};
function perche(){const o=open0(),L=legamiM();if(o===null||last===null||!L||Core.weekend(now()))return null;const tot=last-o,P=[];
  L.ks.forEach((k,i)=>{const m=MK.find(m=>m.k===k),v=mkV(m);if(v===null)return;const r=v/(m.leva||1),[n,f]=PERN[k];P.push({k,n,s:Math.abs(r)<(k==='eur'?4e-4:k==='tmf'?5e-4:1e-3)?(k==='eur'?'fermo':k==='spy'?'ferme':'fermi'):f(r),v:L.b[i]*Math.log(1+v)*last})});
  if(!P.length)return null;const al=P.reduce((a,p)=>a+p.v,0),so=tot-al;P.push({k:'oro',n:'Solo oro',s:Math.abs(so)<1?'':so>0?'acquisti':'vendite',v:so});return{tot,al,so,P,r2:L.r2,n:L.n}}
function percheT(q){const g=mgOra()||90,A=Math.abs(q.tot),v=q.tot>0?'sale':'scende',M=q.P.slice(0,-1).sort((a,b)=>Math.abs(b.v)-Math.abs(a.v))[0];
  if(A<g*.04)return Math.abs(q.al)>g*.06?`Gli altri mercati lo spingono ${q.al>0?'su':'giù'}, ma l'oro resta fermo`:'Per ora si muove poco';
  if(q.al*q.tot<0&&Math.abs(q.al)>A*.2)return`Gli altri mercati lo spingono ${q.al>0?'su':'giù'}, ma l'oro ${v} da solo`;
  if(M&&M.v*q.tot>0&&Math.abs(M.v)>=A*.5)return`${v==='sale'?'Sale':'Scende'} soprattutto per ${{eur:'il dollaro',tmf:'i tassi USA',spy:'le borse'}[M.k]}`;
  return Math.abs(q.so)>=A*.7?`${v==='sale'?'Sale':'Scende'} quasi tutto da solo`:`${v==='sale'?'Sale':'Scende'} un po' per gli altri mercati, un po' da solo`}
const dollS=(v,d=1)=>`${v>=.05?'+':v<=-.05?'−':''}${Math.abs(v).toFixed(d)} $`;
function percheH(){const q=perche();if(!q){const e=MK.filter(m=>['eur','tmf','spy'].includes(m.k));return['',`<p class="att">${Core.weekend(now())?'Il mercato è chiuso.':hist==='err'||e.every(m=>m.st==='err')?'Binance non manda gli altri mercati a questa connessione.':'Confronto l\'oro con gli altri mercati…'}</p>`]}
  const mx=Math.max(1,...q.P.map(p=>Math.abs(p.v)));return[percheT(q),`<div class="pq">${q.P.map(p=>`<div><span><b>${p.n}</b> ${p.s}</span><i><u style="${p.v>=0?'left':'right'}:50%;width:${(Math.abs(p.v)/mx*50).toFixed(1)}%;background:var(--${p.v>=0?'buy':'sell'})"></u></i><b>${dollS(p.v)}</b></div>`).join('')}</div><p class="pie">${q.r2<.05?'In questo mese il legame è quasi assente.':`Nell'ultimo mese ${q.P.length>2?'questi mercati spiegano':'questo mercato spiega'} il ${Math.round(q.r2*100)}% dei movimenti dell'oro.`}</p>`]}
/* tabella dei mercati */
const pcM=v=>v===null?'–':`${v>=5e-5?'+':v<=-5e-5?'−':''}${Math.abs(v*100).toFixed(2)}%`;
function mercatiH(){legamiM();return`<table class="mkt"><thead><tr><th scope="col">Mercato</th><th scope="col">Prezzo</th><th scope="col">Oggi</th><th scope="col">Con l'oro</th></tr></thead><tbody>${MK.map(m=>{const v=mkV(m),c=lgM?.get(m.k);return`<tr><th scope="row">${esc(m.n)}${m.e?` <small>${m.e}</small>`:''}</th><td>${m.p===null?'–':m.p.toFixed(m.d)}</td><td data-v="${v===null||Math.abs(v)<5e-5?'':v>0?'su':'giu'}">${pcM(v)}</td><td>${c===null||c===undefined?'–':(c<0?'−':'')+Math.abs(c).toFixed(2)}</td></tr>`}).join('')}</tbody></table>`}
