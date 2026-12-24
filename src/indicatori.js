/* ---- indicatori dagli ordini e dagli scambi: solo sulle candele, ognuno con il suo interruttore, riquadro per riquadro ---- */
// S.gI: quelli accesi nel riquadro attivo, sigle separate da uno spazio. S.gG: i gruppi salvati. S.sMu: suono quando un muro viene mangiato
const IND=['mu','sp','st','sb','as','gr','cd'];
const sanoI=s=>typeof s==='string'?IND.filter(k=>s.split(' ').includes(k)).join(' '):'';
S.gI=sanoI(S.gI);const haI=k=>S.gI.split(' ').includes(k);

/* ---- libro vicino al prezzo, minuto per minuto: dal vivo con i tre exchange, nel passato dall'archivio pubblico di Binance ---- */
const VIC=.002,LB=new Map(),L0=Date.UTC(2026,0,15),AG=new Map(),AGS={v:0,n:0};   // l'archivio ha la fascia dello 0.2% dal 15 gennaio 2026
function contaL(c){const m=Math.floor(c.t/MIN)*MIN,[b,a]=Core.vicino(c,HC,VIC);let e=LB.get(m);if(!e){LB.set(m,e=[0,0,0]);if(LB.size>1700)for(const k of LB.keys())if(k<now()-25*36e5)LB.delete(k)}e[0]+=b;e[1]+=a;e[2]++}
// un file zip con dentro un file solo
async function apriZip(r){const b=new Uint8Array(await r.arrayBuffer()),d=new DataView(b.buffer);let e=b.length-22;while(e>=0&&d.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw new Error('zip');
  const c=d.getUint32(e+16,true),m=d.getUint16(c+10,true),n=d.getUint32(c+20,true),h=d.getUint32(c+42,true),s=h+30+d.getUint16(h+26,true)+d.getUint16(h+28,true),z=b.subarray(s,s+n);return m?new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text():new TextDecoder().decode(z)}
const chiaveL=d=>-1000-d/864e5;
async function scaricaL(d){const q=AG.get(d);q.busy=true;AGS.n++;try{const D=await dbp,st=()=>D.transaction('libri','readwrite').objectStore('libri');
    if(D&&!q.letto){q.letto=true;q.D=await new Promise(ok=>{const r=st().get(chiaveL(d));r.onsuccess=()=>ok(r.result?.length===2880?r.result:null);r.onerror=()=>ok(null)})}
    if(!q.D){const g=new Date(d).toISOString().slice(0,10),r=await fetch(`https://data.binance.vision/data/futures/um/daily/bookDepth/${SYM}/${SYM}-bookDepth-${g}.zip`);
      // un giorno vecchio che manca non arriverà più, quello di ieri esce in mattinata
      if(r.status===404){if(now()-d>4*864e5)q.D=new Float32Array(2880);else q.wait=now()+20*MIN}else{if(!r.ok)throw 0;q.D=Core.libroG(await apriZip(r));if(D)try{st().put(q.D,chiaveL(d))}catch{}}}q.err=0}
  catch{q.wait=now()+15000*++q.err}q.busy=false;AGS.n--;AGS.v++;dirty=true}
// chiede i giorni che si vedono, prima i più recenti, due alla volta
function chiediL(G){if(!window.DecompressionStream)return;const t=Math.floor(now()/864e5)*864e5;for(let i=G.length-1;i>=0&&AGS.n<2;i--){const d=G[i];if(d<L0||d>=t)continue;let q=AG.get(d);if(!q)AG.set(d,q={D:null,err:0,wait:0});if(!q.D&&!q.busy&&now()>=q.wait)scaricaL(d)}}
function minL(m){const d=Math.floor(m/864e5)*864e5,D=AG.get(d)?.D;if(D){const i=(m-d)/MIN*2;if(D[i]&&D[i+1])return[D[i],D[i+1]]}const e=LB.get(m);return e&&e[0]+e[1]>0?[e[0]/e[2],e[1]/e[2]]:null}
// sbilanciamento medio nella candela: da -1, solo vendite in attesa, a 1, solo acquisti
const SB=new Map();function sbil(t,tf){const z=Math.min(Core.next(t,tf),ora()),viva=z>now()-2*MIN||z===ora(),k=[t,tf,AGS.v].join();if(!viva&&SB.has(k))return SB.get(k);let b=0,a=0;for(let m=t;m<z;m+=MIN){const q=minL(m);if(q){b+=q[0];a+=q[1]}}const v=b+a>0?(b-a)/(b+a):null;if(!viva){if(SB.size>6000)SB.clear();SB.set(k,v)}return v}

/* ---- assorbimento e delta cumulativo, dalle candele ---- */
// il solito si ricalcola ogni 24 candele, con le candele di prima: cinque giorni, al massimo 480
const SL=new Map(),quanteI=tf=>tf>=10080?20:Math.max(40,Math.min(480,Math.round(6900/tf)));
function solitoI(A,i,tf){const w=24*tf*MIN,b=Math.floor(A[i][0]/w)*w,n=quanteI(tf),k=tf+'|'+b;let q=SL.get(k);if(q&&(q.T?.n>=n||q.a===A[0][0]))return q.T;q={T:Core.solito(A,Core.lowerT(A,b),n),a:A[0][0]};if(SL.size>800)SL.clear();SL.set(k,q);return q.T}
const assorbI=(A,i,tf)=>A[i][7]||Core.next(A[i][0],tf)>ora()?0:Core.fermata(A[i],solitoI(A,i,tf));   // solo a candela chiusa
// riparte ogni notte con l'Asia; su H4 ogni settimana, più su non riparte
const cumulaI=(A,i0,i1,tf)=>{const s=cfg().aS;return tf<=60?Core.cumula(A,i0,i1,t=>{const d=Core.localDay(t),a=Core.at(d,s);return t<a?Core.at(d-864e5,s):a},a=>Core.at(Core.localDay(a)+864e5,s)):tf===240?Core.cumula(A,i0,i1,t=>Core.slot(t,10080),a=>Core.next(a,10080)):Core.cumula(A,i0,i1,()=>0,()=>Infinity)};

/* ---- strada libera: le once in attesa nei 5 dollari sopra e sotto il prezzo, sommate sui tre libri ---- */
const STR={t:0,v:null},PASSO=5;function strada(){if(now()-STR.t<900)return STR.v;STR.t=now();let su=0,giu=0,n=0;if(last!==null)for(const b of BK){if(!b.ok||now()-b.msg>15000||!b.bid.size||!b.ask.size)continue;n++;for(const[p,q]of b.ask){const d=p-b.sh-last;if(d<=PASSO&&d>-1)su+=q}for(const[p,q]of b.bid){const d=last-p+b.sh;if(d<=PASSO&&d>-1)giu+=q}}return STR.v=n?{su,giu,n}:null}

/* ---- scambi grossi: quelli visti restano nel browser per 24 ore ---- */
async function ricordaG(){const d=await dbp;if(!d)return;try{const q=await new Promise((ok,no)=>{const r=d.transaction('libri').objectStore('libri').get(-3);r.onsuccess=()=>ok(r.result);r.onerror=no});if(!q)return;const z=big[0]?.t??Infinity;big.unshift(...q.L.filter(b=>b.t>now()-864e5&&b.t<z));if(sizes.length<200&&q.s>=5)bigThr=q.s;dirty=true}catch{}}
async function salvaG(){const d=await dbp;if(!d||!big.length)return;try{d.transaction('libri','readwrite').objectStore('libri').put({L:big.filter(b=>b.t>now()-864e5).slice(-1500),s:bigThr},-3)}catch{}}
ricordaG();setInterval(salvaG,30000);addEventListener('pagehide',salvaG);

/* ---- disegno ---- */
const vivoI=()=>['mu','sp','st','sb'].some(haI);
// altezza delle corsie sotto il prezzo: volume, delta, sbilanciamento, delta cumulativo. Insieme non superano mai metà del grafico
function altezze(sp,bassa){const Z={v:S.gV&&!bassa?44:0,d:S.gD&&!bassa?38:0,s:haI('sb')?bassa?32:42:0,c:haI('cd')?bassa?34:46:0},t=Z.v+Z.d+Z.s+Z.c,f=Math.min(1,sp*.46/(t||1));if(f<1)for(const k in Z)Z[k]=Z[k]&&Math.max(22,Math.round(Z[k]*f));return Z}
// posto a destra dell'ultima candela per le targhe dei muri
const postoI=(pw,cw,prob)=>(haI('mu')&&!RP.on?Math.min(prob?236:92,pw*(prob?.52:.43)):haI('gr')?15:0)/cw;
// i muri di adesso; quelli dello stesso lato a meno di 60 centesimi, su exchange diversi, sono uno solo
function muriI(){const L=[];for(const w of wallsNow()){const e=L.find(e=>e.s===w.s&&Math.abs(e.p-w.p)<=.6);if(e){e.p=(e.p*e.q+w.p*w.q)/(e.q+w.q);e.q+=w.q;e.t0=Math.min(e.t0,w.t0);if(!e.N.includes(w.n))e.N.push(w.n)}else L.push({p:w.p,s:w.s,q:w.q,t0:w.t0,N:[w.n]})}return L.sort((a,b)=>b.q-a.q)}
// sotto le candele: le linee dei muri
function sottoI(g,{Y,X,pw,bot,n}){VI=[];if(!haI('mu')||RP.on||X(n)-view.cw>=pw)return;const T=[],xa=X(n)+7,stretto=S.gP&&PB.q?.st&&pw-xa<226;   // accanto alle targhe delle probabilità c'è posto solo per il numero
  for(const w of muriI().filter(w=>Y(w.p)>=TOP+4&&Y(w.p)<=bot-4).slice(0,8)){const y=Math.round(Y(w.p));const x0=Math.min(Xt(slotAt(w.t0)),X(n)-view.cw),c=w.s==='a'?C.sellA:C.buyA;g.fillStyle=`rgba(${c},.8)`;g.fillRect(Math.max(0,x0),y-1,pw-Math.max(0,x0),2);
    if(!T.some(v=>Math.abs(v-y)<19)){T.push(y);VI.push(()=>{const t=vol(w.q)+(stretto?'':' once');g.font=`700 12.5px ${F}`;const l=g.measureText(t).width+12,x=Math.min(xa,pw-l-3);g.fillStyle=w.s==='a'?C.sellF:C.buyF;g.beginPath();g.roundRect(x,y-9,l,18,4);g.fill();g.fillStyle='#fff';g.textAlign='left';g.textBaseline='middle';g.fillText(t,x+6,y+.5)})}}}
let VI=[];   // le targhe si disegnano dopo le candele
function sopraI(g,o){const{Y,X,A,i0,i1,cw,bw,pw,bot,tf,n}=o,t0=A[i0][0],t1=ora(),in1=y=>y>TOP&&y<bot;
  if(haI('as'))for(let i=i0;i<=i1;i++){const a=assorbI(A,i,tf);if(a){const w=Math.max(4,bw),y=a>0?Y(A[i][2])-9:Y(A[i][3])+5;g.fillStyle=C.bg;g.fillRect(X(i)+cw/2-w/2-1,y-1,w+2,6);g.fillStyle=C.ans;g.fillRect(X(i)+cw/2-w/2,y,w,4)}}
  if(haI('gr')&&tf<=240){const L=big.filter(b=>b.t>=t0&&b.t<=t1&&b.q>=bigThr&&in1(Y(b.p))).sort((a,b)=>b.q-a.q).slice(0,40),mx=L[0]?.q||1,r=Math.min(13,4+cw*.65);g.textAlign='center';g.textBaseline='middle';g.font=`600 11px ${F}`;
    const M=[];for(const b of L){const x=Xt(b.t),y=Y(b.p),z=2.5+r*Math.sqrt(b.q/mx);if(x>pw+z||M.some(m=>Math.hypot(m[0]-x,m[1]-y)<m[2]*1.25))continue;M.push([x,y,z]);   // sotto uno più grande non si disegna
      g.beginPath();g.arc(x,y,z,0,7);g.fillStyle=`rgba(${b.sell?C.sellFA:C.buyFA},.85)`;g.fill();g.lineWidth=1.25;g.strokeStyle=C.ink;g.stroke();if(z>=12){g.fillStyle='#fff';g.fillText(vol(b.q),x,y+.5)}}}
  if(haI('sp')&&tf<=240)for(const e of gone.filter(e=>e.t>=t0&&e.t<=t1&&in1(Y(e.p))).sort((a,b)=>b.q-a.q).slice(0,30)){const x=Math.round(Xt(e.t)),y=Math.round(Y(e.p));if(e.eaten){g.fillStyle=C.bg;g.fillRect(x-6,y-6,12,12);g.fillStyle=C.ink;g.fillRect(x-4,y-4,8,8)}else for(const[w,c]of[[5,C.bg],[2.25,C.ink]]){g.beginPath();g.moveTo(x-4,y-4);g.lineTo(x+4,y+4);g.moveTo(x+4,y-4);g.lineTo(x-4,y+4);g.lineWidth=w;g.strokeStyle=c;g.stroke()}}
  for(const f of VI)f();if(haI('st')&&!RP.on&&X(n)-cw<pw)stradaD(g,pw,bot)}
function stradaD(g,pw,bot){const v=strada(),lungo=pw>=330,W=lungo?232:150,x=8,y=bot-54,R=v?[[`${lungo?'Per salire':'Su'} di ${PASSO} $`,v.su,C.sell],[`${lungo?'Per scendere':'Giù'} di ${PASSO} $`,v.giu,C.buy]]:[];if(y<TOP+40)return;
  g.fillStyle=ba(.95);g.beginPath();g.roundRect(x,y,W,46,7);g.fill();g.strokeStyle=C.line;g.lineWidth=1;g.stroke();g.textBaseline='middle';if(!v){g.font=`500 12.5px ${F}`;g.textAlign='left';g.fillStyle=C.mute;g.fillText('Raccolgo gli ordini…',x+10,y+23);return}
  const mx=Math.max(v.su,v.giu,1),a=lungo?106:62,b=W-a-68;R.forEach(([t,q,c],i)=>{const m=y+13.5+i*19.5;g.font=`500 12.5px ${F}`;g.textAlign='left';g.fillStyle=C.mute;g.fillText(t,x+10,m);g.fillStyle=c;g.fillRect(x+a,m-4.5,Math.max(2,b*q/mx),8);g.textAlign='right';g.font=`700 13px ${F}`;g.fillStyle=C.ink;g.fillText(vol(q)+' once',x+W-9,m)})}
// le due corsie in fondo
const etiC=(g,t,y)=>{g.font=`12px ${F}`;g.textAlign='left';g.textBaseline='middle';const w=g.measureText(t).width;g.fillStyle=ba(.78);g.fillRect(2,y+3,w+8,15);g.fillStyle=C.mute;g.fillText(t,6,y+11)};
function corsiaS(g,y,h,{A,X,i0,i1,cw,bw,pw,tf}){g.fillStyle=C.line;g.fillRect(0,y,pw,1);if(tf>240)return etiC(g,'Sbilanciamento del libro: fino a H4',y);
  const G=[];for(let i=i0;i<=i1;i++){const a=Math.floor(A[i][0]/864e5)*864e5,z=Math.floor((Core.next(A[i][0],tf)-1)/864e5)*864e5;for(const d of a===z?[a]:[a,z])if(G.at(-1)!==d)G.push(d)}
  if(G.length>16)return etiC(g,'Sbilanciamento del libro: avvicina il grafico, al massimo tre settimane',y);chiediL(G);if(A[i1][0]<L0)return etiC(g,'Sbilanciamento del libro: solo dal 15 gennaio 2026',y);
  const V=[];let mx=.12;for(let i=i0;i<=i1;i++){const v=A[i][0]<L0?null:sbil(A[i][0],tf);V.push(v);if(v!==null)mx=Math.max(mx,Math.abs(v))}
  const m=y+h/2;g.fillStyle=C.chip;g.fillRect(0,Math.round(m),pw,1);V.forEach((v,j)=>{if(v===null)return;const q=Math.max(1,(h/2-3)*Math.abs(v)/mx);g.fillStyle=v>=0?C.buy:C.sell;g.fillRect(X(i0+j)+(cw-bw)/2,v>=0?m-q:m,bw,q)});
  const car=G.some(d=>AG.get(d)?.busy),err=G.some(d=>AG.get(d)?.err>1);etiC(g,'Sbilanciamento del libro'+(car?', carico…':err?': l\'archivio di Binance non risponde':V.every(v=>v===null)?': raccolgo gli ordini…':''),y)}
function corsiaC(g,y,h,{A,X,i0,i1,cw,pw,tf}){g.fillStyle=C.line;g.fillRect(0,y,pw,1);const P=cumulaI(A,i0,i1,tf),L=P.filter(Boolean),t=`Delta cumulativo ${tf<=60?`dalle ${S.aS}`:tf===240?'della settimana':'da dicembre 2025'}`;if(!L.length){etiC(g,'Delta cumulativo: solo da dicembre 2025',y);return null}
  let a=Math.min(0,...L.map(q=>q[0])),z=Math.max(0,...L.map(q=>q[0]));const u=Math.max(1,(z-a)*.1);a-=u;z+=u;const yy=v=>y+3+(h-6)*(1-(v-a)/(z-a));g.fillStyle=C.chip;g.fillRect(0,Math.round(yy(0)),pw,1);
  g.strokeStyle=C.ink;g.lineWidth=1.75;g.lineJoin='round';g.beginPath();let on=false,e=null;P.forEach((q,j)=>{if(!q){on=false;return}const x=X(i0+j)+cw/2,v=yy(q[0]);on&&!q[1]?g.lineTo(x,v):g.moveTo(x,v);on=true;e=[q[0],v,x]});g.stroke();if(e){g.fillStyle=C.ink;g.beginPath();g.arc(e[2],e[1],3,0,7);g.fill()}etiC(g,t,y);return e&&{t:sgn(e[0]),y:Math.max(y+9,Math.min(y+h-8,e[1]))}}
// la candela sotto il cursore, a parole: solo gli indicatori accesi
function leggiI(b){if(!S.gI||!view.A||b.t===undefined)return'';const A=view.A,tf=S.gtf,i=Core.lowerT(A,b.t),z=Math.min(Core.next(b.t,tf),ora()),P=[];if(A[i]?.[0]!==b.t)return'';
  if(haI('as')){const a=assorbI(A,i,tf);if(a)P.push(a>0?'<b>Acquisti assorbiti</b>':'<b>Vendite assorbite</b>')}
  if(haI('sb')&&tf<=240&&b.t>=L0){const v=sbil(b.t,tf);if(v!==null)P.push(`Libro vicino al prezzo: <b>${Math.round((v>=0?.5+v/2:.5-v/2)*100)}% ${v>=0?'acquisti':'vendite'}</b>`)}
  if(haI('cd')){const q=cumulaI(A,i,i,tf)[0];if(q)P.push(`Delta cumulativo <b>${sgn(q[0])}</b>`)}
  if(haI('gr')){const L=big.filter(x=>x.t>=b.t&&x.t<z&&x.q>=bigThr).sort((x,y)=>y.q-x.q);if(L.length)P.push(`Scambio più grosso <b>${vol(L[0].q)} once ${L[0].sell?'vendute':'comprate'}</b> a ${px(L[0].p,1)}`)}
  if(haI('sp'))for(const e of gone.filter(e=>e.t>=b.t&&e.t<z).sort((x,y)=>y.q-x.q).slice(0,2))P.push(`Muro di <b>${vol(e.q)}</b> once a ${px(e.p,1)} su ${e.n}, ${e.eaten?'mangiato':'ritirato'}`);
  return P.length?' · '+P.join(' · '):''}

/* ---- suono quando un muro viene mangiato ---- */
let smT=0;function mangiato(e){if(!S.sMu||!e.eaten||now()-smT<15000)return;smT=now();const t=`Muro mangiato: ${vol(e.q)} once in ${e.s==='a'?'vendita':'acquisto'} a ${px(e.p,1)} su ${e.n}.`;avviso(t);suono(1);if('Notification'in window&&Notification.permission==='granted'&&document.hidden)try{new Notification('Oro',{body:t})}catch{}}

/* ---- il pannello ---- */
const ID=$('ind'),ALTRI=['gP','gS','gA','gL','gV','gD'];
// un gruppo è tutto quello che si vede sul grafico: indicatori, livelli, volume
const statoG=()=>({gI:S.gI,...Object.fromEntries(ALTRI.map(k=>[k,!!S[k]]))}),grup=(i,on='')=>({gI:sanoI(i),...Object.fromEntries(ALTRI.map(k=>[k,on.split(' ').includes(k)]))}),pariG=(a,b)=>a.gI===b.gI&&ALTRI.every(k=>a[k]===b[k]);
const GRUPPI=[['Pulito',grup('')],['Di base',grup('','gP gA gL gV gD')],['Ordini',grup('mu sp st sb','gA gL')],['Scambi',grup('as gr cd','gA gL gV gD')]];
S.gG=(Array.isArray(S.gG)?S.gG:[]).filter(q=>q&&typeof q.n==='string'&&q.v).slice(0,8).map(q=>({n:q.n.slice(0,24),v:{...grup(q.v.gI),...Object.fromEntries(ALTRI.map(k=>[k,!!q.v[k]]))}}));
function gruppiI(){const o=statoG(),b=(n,v,i)=>`<button type="button" data-g="${i}" aria-pressed="${pariG(v,o)}">${esc(n)}</button>`;put3($('ing'),GRUPPI.map(([n,v],i)=>b(n,v,'p'+i)).join('')+S.gG.map((q,i)=>`<span>${b(q.n,q.v,i)}<button type="button" data-x="${i}" aria-label="Elimina il gruppo ${esc(q.n)}">×</button></span>`).join(''))}
function segnaI(){if(!ID.open)return;if(S.view!=='gr')return chiudiI();for(const e of ID.querySelectorAll('[data-i]'))e.checked=haI(e.dataset.i);for(const[i,k]of[['cGP','gP'],['cGS','gS'],['cGA','gA'],['cGL','gL'],['cGV','gV'],['cGD','gD'],['cGW','gW'],['cSM','sMu']])$(i).checked=!!S[k];$('inq').textContent=multi()?`Candele ${TFN[S.gtf]}`:'';gruppiI();adessoI()}
// quello che c'è in questo momento, accanto alle voci dal vivo
function adessoI(){const n=wallsNow().length,g=gone.length,v=strada(),m=RP.on?'Nel replay no':'';put3($('inmu'),m||(!hmOn?'':H.length&&now()-hFrom>Core.WALL+4000?n?`Adesso ${n}`:'Adesso nessuno':'Un minuto…'));put3($('insp'),hmOn&&g?`${g} in memoria`:'');put3($('inst'),m||(hmOn&&v?`${v.n} exchange su 3`:''));put3($('ingr'),`Da ${vol(bigThr)} once`)}
function mettiI(k,on){S.gI=IND.filter(q=>q===k?on:haI(q)).join(' ')}
function fattoI(){if(off<0)off=0;PB.casa=0;if(vivoI()&&!RP.on)ordersOn();if(S.gS)annoApri();save();segnaP();segnaV();segnaI();testateR();clampOff();dirty=true;sveglia()}
function posI(b){if(!wide.matches){ID.style.cssText='';return}const r=b.getBoundingClientRect(),y=r.bottom+8;ID.style.left=Math.max(8,Math.min(innerWidth-392,r.left))+'px';ID.style.top=y+'px';ID.style.maxHeight=Math.max(260,innerHeight-y-14)+'px'}
let ancI=null;function apriI(b){if(ID.open)return chiudiI();ancI=b;ID.show();posI(b);ID.scrollTop=0;$('inb').setAttribute('aria-expanded',true);segnaI();sveglia()}
function chiudiI(){if(!ID.open)return;const f=ID.contains(document.activeElement);ID.close();$('inb').setAttribute('aria-expanded',false);if(f&&ancI?.isConnected)ancI.focus({preventScroll:true});ancI=null;sveglia()}
$('inb').onclick=()=>apriI($('inb'));
ID.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();chiudiI()}});
ID.onchange=e=>{const t=e.target,k=t.dataset.i;if(k)mettiI(k,t.checked);else if(t.id==='cSM'){S.sMu=t.checked;if(t.checked){suono(0);ordersOn()}}else if(t.id==='cGS')S.gS=t.checked;else if(t.type!=='checkbox')return;fattoI()};
ID.onclick=e=>{const b=e.target.closest('button');if(!b)return;const{g,x}=b.dataset;if(b.id==='inx')return chiudiI();if(x!==undefined){S.gG.splice(+x,1);save();return gruppiI()}if(g!==undefined){const v=g[0]==='p'?GRUPPI[+g.slice(1)][1]:S.gG[+g]?.v;if(v){Object.assign(S,v);fattoI()}}};
$('inf').onsubmit=e=>{e.preventDefault();const i=$('inf').elements[0],n=i.value.trim().slice(0,24);if(!n)return i.focus();const v=statoG(),k=S.gG.findIndex(q=>q.n.toLowerCase()===n.toLowerCase());if(k<0&&S.gG.length>=8)return avviso('Puoi salvare fino a 8 gruppi: eliminane uno.');k>=0?S.gG[k]={n,v}:S.gG.push({n,v});i.value='';i.blur();save();gruppiI();avviso('Gruppo salvato.')};
// col dito, un tocco sul grafico chiude il pannello
addEventListener('pointerdown',e=>{if(ID.open&&!wide.matches&&(e.target===cv||e.target===ov))chiudiI()},true);
setInterval(()=>{if(ID.open&&!document.hidden)adessoI()},1000);addEventListener('resize',()=>{if(ID.open&&ancI)posI(ancI)});
if(S.sMu)ordersOn();
