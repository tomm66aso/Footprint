/* ---- disposizioni: da uno a quattro grafici insieme, ognuno con tipo, durata, zoom e posizione suoi ---- */
// S.ri: n quanti riquadri, a quello attivo, c cursore insieme, fx e fy dove cade la divisione, P cosa mostra ognuno.
// L'attivo usa gli elementi e le mani di sempre (#wrap si sposta nella sua cella). Gli altri si disegnano sulle loro tele prestando le variabili del grafico
const CR=['gtf','tf','gcw','colW','gS','gSm','gP','gI'],TIPI={gr:'Candele',fp:'Footprint',hm:'Ordini'},TFF=[1,3,5,15,30,60];
const PRIMI=[{v:'gr',gtf:15},{v:'fp',tf:5},{v:'gr',gtf:60},{v:'gr',gtf:240}];
function nR(){return Math.min(wide.matches?4:2,S.ri?.n||1)}
function multi(){return nR()>1}
const fra=(v,a,b,d)=>typeof v==='number'&&v>=a&&v<=b?v:d;
const sanoR=(p,i=0)=>{const b=PRIMI[i]||PRIMI[0];p={gcw:12,colW:78,gS:false,gSm:1,gP:!i&&!!S.gP,tf:5,gtf:15,...b,...p};return{v:TIPI[p.v]?p.v:b.v,gtf:TFN[p.gtf]?+p.gtf:15,tf:TFF.includes(p.tf)?p.tf:5,gcw:fra(p.gcw,1.6,60,12),colW:fra(p.colW,8,150,78),gI:sanoI(p.gI),gS:!!p.gS,gSm:[1,2,3].includes(p.gSm)?p.gSm:1,gP:!!p.gP}};
// una sola mappa degli ordini alla volta
const unaHm=P=>{let h=0;P.forEach((p,i)=>{if(p.v==='hm'&&h++)p.v='gr'});return P};
{const r=S.ri,ok=r&&typeof r==='object'&&[1,2,3,4].includes(r.n)&&Array.isArray(r.P);S.ri={n:1,a:0,c:1,fx:.5,fy:.5,...(ok?r:{}),P:unaHm((ok?r.P:[]).slice(0,4).map((p,i)=>sanoR(p||{},i)))};if(!(S.ri.a>=0&&S.ri.a<4))S.ri.a=0;S.ri.fx=fra(S.ri.fx,.15,.85,.5);S.ri.fy=fra(S.ri.fy,.15,.85,.5)}
if(!Array.isArray(S.dis))S.dis=[];S.dis=S.dis.filter(d=>d&&typeof d.n==='string'&&d.r&&[1,2,3,4].includes(d.r.n)&&Array.isArray(d.r.P)).slice(0,12);
const nuovoT=()=>({off:0,man:null,sel:null,view:{left:0,W:0,H:0},FT:26,AX:58,VP:0,step:10,lvS:null,VL:[],VAI:null,RC:null,RV:{x:0,da:0},casa:0,hov:null,t:0,d:true});
const RI={C:[],T:[0,1,2,3].map(nuovoT),z:false,cur:false};let CUR=null;
const prendi=()=>({off,man,sel,view,FT,AX,VP,step,lvS,VL,VAI,RC,RV,casa:PB.casa}),poni=o=>{({off,man,sel,view,FT,AX,VP,step,lvS,VL,VAI,RC,RV}=o);PB.casa=o.casa};
// quello che mostra il riquadro attivo sta in S: prima di salvare si ricopia al suo posto
function riSalva(){const r=S.ri;if(!r?.P)return;const p=r.P[r.a]||(r.P[r.a]={});p.v=['gr','fp','hm'].includes(S.view)?S.view:S.gk;for(const k of CR)p[k]=S[k]}
// esegue f con le variabili del riquadro i, poi rimette tutto com'era
function conR(i,f){const p=S.ri.P[i],q=RI.T[i],me=prendi(),s={view:S.view},c=[cx,ox,hx,hov],e=RI.C[i];for(const k of CR)s[k]=S[k];RQS=i+1;poni(q);S.view=p.v;for(const k of CR)S[k]=p[k];cx=hx=e.g;ox=e.o;hov=q.hov;
  try{return f()}finally{Object.assign(q,prendi());for(const k of CR)p[k]=S[k];Object.assign(S,s);poni(me);[cx,ox,hx,hov]=c;RQS=0}}
const visR=i=>i<nR()&&(!RI.z||i===S.ri.a),altri=()=>[0,1,2,3].filter(i=>visR(i)&&i!==S.ri.a);
function misuraR(i){const e=RI.C[i],r=e.q.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1),w=Math.round(r.width*d),h=Math.round(r.height*d);if(w<40||h<40)return false;for(const g of[e.g,e.o]){const c=g.canvas;if(c.width!==w||c.height!==h){c.width=w;c.height=h}g.setTransform(d,0,0,d,0,0)}const v=RI.T[i].view;v.W=r.width;v.H=r.height;return true}
function dipingi(i){const q=RI.T[i];q.t=performance.now();q.d=false;if(!misuraR(i))return;conR(i,()=>{const v=S.view,no=v!=='gr'&&(RP.on?'Nel replay ci sono solo le candele':last===null?'Aspetto i dati di Binance':'');
  if(no){view.Y=view.A=null;cx.fillStyle=C.bg;cx.fillRect(0,0,view.W,view.H);cx.textBaseline='middle';vuoto(cx,view.W,view.H,no);ox.clearRect(0,0,view.W,view.H)}else if(v==='hm')heat();else v==='gr'?grafico():draw()})}
// da ogni fotogramma: il cursore subito, gli altri riquadri uno alla volta e non più di quattro volte al secondo
function giraRi(t){if(RI.cur){RI.cur=false;for(const i of altri())if(RI.T[i].view.W)conR(i,()=>{overlay();leggiR(i)});if(CUR?.i!==S.ri.a)overlay();leggiR(S.ri.a)}
  let p=null;for(const i of altri()){const q=RI.T[i],e=t-q.t;if((q.d||e>1000)&&e>(S.ri.P[i].v==='hm'?450:RP.play?80:240)&&(p===null||q.t<RI.T[p].t))p=i}if(p!==null)dipingi(p)}
const sporcaR=()=>{for(const q of RI.T)q.d=true};
/* il cursore: la stessa ora e lo stesso prezzo su tutti */
function curR(h){if(!multi())return;CUR=h?{t:slotAt(Tx(h[0])),p:Py(h[1]),i:S.ri.a}:null;RI.cur=true}
function cursoreR(g){const c=CUR,io=RQS?RQS-1:S.ri.a;if(!c||!multi()||!S.ri.c||c.i===io&&!(S.view==='hm'&&RQS))return;let x,y,pw,bot,xa;
  if(S.view==='hm'){if(!hg.pw||hC===null)return;pw=hg.pw;bot=hg.ph;xa=hg.xa;x=(c.t-hg.T0)/hg.ms*pw;y=hg.ph/2-(c.p-hC)/hg.R*hg.ph/2}else{if(!view.Y)return;pw=view.pw;xa=view.xa;bot=TOP+view.ph;x=Xt(slotAt(c.t))+view.cw/2;y=view.Y(c.p)}
  g.save();g.strokeStyle=C.mio;g.lineWidth=1;g.setLineDash([4,4]);g.beginPath();if(x>0&&x<pw){g.moveTo(Math.round(x)+.5,0);g.lineTo(Math.round(x)+.5,bot)}const in1=y>4&&y<bot-2;if(in1){g.moveTo(0,Math.round(y)+.5);g.lineTo(pw,Math.round(y)+.5)}g.stroke();g.setLineDash([]);
  if(in1){g.fillStyle=C.mio;g.fillRect(xa,y-8.5,view.W-xa,17);g.fillStyle=C===TH.chiaro&&S.view!=='hm'?'#fff':'#04241a';g.font=`700 12px ${F}`;g.textAlign='left';g.textBaseline='middle';g.fillText(px(c.p),xa+5,y+.5)}g.restore()}
// i numeri della candela sotto il cursore, nella testata del riquadro
function leggiR(i){const e=RI.C[i].l;let t='';if(CUR&&S.view!=='hm'&&view.Y&&multi()){const b=barAt(slotAt(CUR.t));if(b&&b.h!==undefined)t=`max ${px(b.h,1)}  min ${px(b.l,1)}  chiude ${px(b.c,1)}`}if(e.textContent!==t)e.textContent=t}

/* passare da un riquadro all'altro */
function attiva(i){const r=S.ri;if(i===r.a)return true;if(!visR(i)||G||hp||hq||RI.fermo)return false;const p=r.P[i],old=r.a;if(RP.on&&p.v!=='gr'){avviso('Nel replay ci sono solo le candele. Esci dal replay per usare questo riquadro.');return false}
  if(RP.pick&&p.v!=='gr'){RP.pick=false;cv.classList.remove('pick')}riSalva();Object.assign(RI.T[old],prendi(),{hov:null});r.a=i;poni(RI.T[i]);for(const k of CR)S[k]=p[k];S.view=S.gk=p.v;hov=hsel=glide=CUR=null;
  BD.dataset.view=S.view;RI.C[i].q.append($('wrap'));if(last!==null)$('msg').hidden=true;segniR();size();disegnaV();dipingi(old);clampOff();domV();replayBar();bar2();try{history.replaceState(null,'',HASH[S.view])}catch{}save();return true}
function segniR(){RI.C.forEach((e,i)=>{e.e.toggleAttribute('data-on',i===S.ri.a);e.e.hidden=!visR(i)});mark();mark2();segnaV();segnaP();segnaI();testateR()}
// una mano appoggiata su un riquadro che non è attivo: prima diventa attivo, poi il gesto continua lì
RI.C=[0,1,2,3].map(i=>{const e=document.createElement('section');e.className='rq';e.innerHTML=`<div class="rqh"><select data-q="v" aria-label="Tipo di grafico">${Object.entries(TIPI).map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select><select data-q="t" aria-label="Durata"></select><button type="button" class="chr1" data-q="p"></button><button type="button" class="chr1" data-q="m" title="Mappa delle probabilità">Probabilità</button><button type="button" class="chr1" data-q="b" title="Bolle">Bolle</button><button type="button" class="chr1" data-q="i" aria-label="Indicatori" title="Indicatori"><svg viewBox="0 0 18 14" aria-hidden="true"><path d="M1 10l4-5 4 3 7-7M1 13.200h16"/></svg><span>Indicatori</span></button><span class="rql"></span><button type="button" class="rqz" data-q="z" aria-pressed="false" aria-label="Ingrandisci questo riquadro" title="Ingrandisci"><svg viewBox="0 0 18 18" aria-hidden="true"><path d="M10.500 3H15v4.500M7.500 15H3v-4.500M15 3l-5 5M3 15l5-5"/></svg></button></div><div class="rqc"><canvas></canvas><canvas aria-hidden="true"></canvas></div>`;
  const[a,b]=e.querySelectorAll('canvas'),q=e.querySelector('.rqc'),h=e.querySelector('.rqh');$('gri').append(e);
  const xy=k=>{const r=b.getBoundingClientRect();return[k.clientX-r.left,k.clientY-r.top]};
  b.onpointermove=k=>{if(k.pointerType!=='mouse'||k.buttons)return;const[x,y]=xy(k),T=RI.T[i];let c=null;if(T.view.W)conR(i,()=>{if(S.view==='hm'){if(hg.pw&&x<hg.pw&&y<hg.ph)c={t:hg.T0+x/hg.pw*hg.ms,p:hC+(hg.ph/2-y)/(hg.ph/2)*hg.R,i}}else if(view.Y&&x<view.pw&&y<TOP+view.ph)c={t:slotAt(Tx(x)),p:Py(y),i}});T.hov=c&&S.ri.P[i].v!=='hm'?[x,y]:null;CUR=c;RI.cur=true};
  b.onpointerleave=()=>{RI.T[i].hov=null;if(CUR?.i===i){CUR=null;RI.cur=true}};b.onmousedown=k=>k.preventDefault();
  b.onpointerdown=k=>{RI.T[i].hov=null;if(!attiva(i)||S.ri.a!==i)return;const c=S.view==='hm'?hv:cv;c.focus({preventScroll:true});c.onpointerdown(k)};
  b.addEventListener('wheel',k=>{if(!wide.matches&&!k.ctrlKey)return;k.preventDefault();if(attiva(i))(S.view==='hm'?hv:cv).dispatchEvent(new WheelEvent('wheel',k))},{passive:false});
  h.onpointerdown=()=>{if(!RP.on||S.ri.P[i].v==='gr')attiva(i)};
  h.onchange=k=>{const q=k.target.dataset.q,v=k.target.value;if(!attiva(i))return testateR();q==='v'?tipoR(v):$(S.view==='gr'?'gtf':S.view==='fp'?'tf':'hw').querySelector(`[data-v="${v}"]`)?.click();testateR()};
  h.onclick=k=>{const q=k.target.closest('button')?.dataset.q;if(!q||!attiva(i))return;if(q==='z'){RI.z=!RI.z;geo();segniR();size();sporcaR()}else if(q==='m')$('pm').click();else if(q==='b')$(S.view==='hm'?'hbo':'bo').click();else if(q==='i')return apriI(k.target.closest('button'));else if(S.view==='fp')$('src').querySelector(`[data-v="${S.all?0:1}"]`).click();else{const m=modoV(S.gtf);if(!S.gS)$('vs').click();else if(m<3)$('vsm').click();else{S.gSm=1;$('vs').click()}}testateR()};
  return{e,q,g:a.getContext('2d'),o:b.getContext('2d'),l:e.querySelector('.rql'),h}});
function tipoR(v){if(v===S.view)return;if(RP.on&&v!=='gr')return avviso('Nel replay ci sono solo le candele.');const r=S.ri;if(v==='hm'){const j=r.P.findIndex((p,i)=>p&&i!==r.a&&p.v==='hm');if(j>=0){r.P[j].v=S.view;RI.T[j]=nuovoT()}}if(VS[v])VS[v]={off:0,man:null,sel:null};show(v)}
function testateR(){if(!multi())return;RI.C.forEach((e,i)=>{if(!visR(i))return;const io=i===S.ri.a,p=io?S:S.ri.P[i],v=io?S.view:p.v,q=k=>e.h.querySelector(`[data-q=${k}]`);if(!TIPI[v])return;if(q('v').value!==v)q('v').value=v;
  const L=v==='gr'?Object.entries(TFN):v==='fp'?TFF.map(t=>[t,TFN[t]]):[...$('hw').children].map(b=>[b.dataset.v,b.textContent]),n=v==='gr'?p.gtf:v==='fp'?p.tf:S.hw;if(v==='hm'&&!L.some(l=>+l[0]===n))L.push([n,n<60?Math.round(n)+'m':(n/60).toFixed(1).replace('.0','')+'h']);put3(q('t'),L.map(([k,t])=>`<option value="${k}">${t}</option>`).join(''));if(q('t').value!==String(n))q('t').value=n;
  const c=q('p'),m=q('m');c.hidden=v==='hm';m.hidden=q('i').hidden=v!=='gr';q('b').hidden=v==='fp';q('b').dataset.o=v;q('b').setAttribute('aria-pressed',v==='hm'?!!S.hB:(p.gI||'').split(' ').includes('gr'));if(v==='gr'){c.setAttribute('aria-pressed',!!p.gS);put3(c,`VP${p.gS&&p.gtf<=1440?`<i> ${VPN[Math.max(p.gSm,p.gtf>240?3:p.gtf>60?2:1)]}</i>`:''}`);c.title='Volume profile';m.setAttribute('aria-pressed',!!p.gP)}else{c.setAttribute('aria-pressed',!!S.all);put3(c,S.all?'Tutti<i> gli exchange</i>':'<i>Solo </i>Binance');c.title='Dati usati nel footprint'}
  q('z').setAttribute('aria-pressed',RI.z)});for(const b of $('dsn').children)b.setAttribute('aria-pressed',+b.dataset.v===nR())}

/* quanti riquadri e dove cadono le divisioni */
function geo(){const n=RI.z?1:nR(),{fx,fy}=S.ri,g=$('gri'),L=wide.matches,X=L&&n>1,Y=L?n>2:n>1,f=v=>`minmax(0,${v.toFixed(4)}fr) minmax(0,${(1-v).toFixed(4)}fr)`;g.dataset.n=n;g.style.gridTemplateColumns=X?f(fx):'minmax(0,1fr)';g.style.gridTemplateRows=Y?f(fy):'minmax(0,1fr)';
  g.style.setProperty('--fx',fx);g.style.setProperty('--fy',fy);$('dvx').hidden=!X;$('dvy').hidden=!Y;$('dvx').ariaValueNow=Math.round(fx*100);$('dvy').ariaValueNow=Math.round(fy*100)}
function costruisci(){const n=nR(),r=S.ri;if(r.a>=n){const a=r.a;[r.P[0],r.P[a]]=[r.P[a],r.P[0]||sanoR({},0)];[RI.T[0],RI.T[a]]=[RI.T[a],RI.T[0]];r.a=0}// un riquadro nuovo mostra qualcosa che non c'è ancora
  riSalva();const cosa=p=>p.v+(p.v==='gr'?p.gtf:'');for(let i=0;i<n;i++)if(!r.P[i]){const G=r.P.slice(0,i).map(cosa);r.P[i]=sanoR({...PRIMI.find(p=>!G.includes(cosa(p)))||{v:'gr',gtf:1440},gP:false},i)}riSalva();unaHm(r.P);
  RI.z=false;CUR=null;BD.classList.toggle('multi',n>1);RI.C[r.a].q.append($('wrap'));geo();segniR();sporcaR();if(GK.includes(S.view)){if(r.P.slice(0,n).some(p=>p.v==='hm'))ordersOn();domV();size();clampOff();replayBar()}dirty=true}
function disponi(n){const r=S.ri;if(n===r.n&&n===nR())return;riSalva();Object.assign(RI.T[r.a],prendi());if(r.a>=n){const a=r.a;[r.P[0],r.P[a]]=[r.P[a],r.P[0]];[RI.T[0],RI.T[a]]=[RI.T[a],RI.T[0]];r.a=0}r.n=n;costruisci();save();if(!wide.matches)scrollTo(0,0)}
// una disposizione pronta o salvata
function applica(d){if(RP.on)esci();const r=S.ri;if(tool)pick(null);S.ri={...r,n:d.n,fx:fra(d.fx,.15,.85,.5),fy:fra(d.fy,.15,.85,.5),a:0,P:unaHm(d.P.map((p,i)=>sanoR({...p},i)))};RI.T=[0,1,2,3].map(nuovoT);poni(RI.T[0]);const p=S.ri.P[0];for(const k of CR)S[k]=p[k];for(const k in VS)VS[k]={off:0,man:null,sel:null};S.view=S.gk=p.v;costruisci();show(p.v)}
const PRONTE=[['Solo candele',{n:1,P:[{v:'gr',gtf:15,gP:true}]}],['Candele e footprint',{n:2,fx:.56,P:[{v:'gr',gtf:15,gP:true},{v:'fp',tf:5}]}],['Due durate',{n:2,P:[{v:'gr',gtf:5,gP:true},{v:'gr',gtf:60}]}],['Candele e ordini',{n:2,fx:.56,P:[{v:'gr',gtf:5,gP:true},{v:'hm'}]}],['Candele, footprint e ordini',{n:3,fx:.58,P:[{v:'gr',gtf:15,gP:true},{v:'fp',tf:5},{v:'hm'}]}],['Tre durate',{n:3,fx:.62,P:[{v:'gr',gtf:15,gP:true},{v:'gr',gtf:60},{v:'gr',gtf:240}]}],['Quattro durate',{n:4,P:[{v:'gr',gtf:1440},{v:'gr',gtf:240},{v:'gr',gtf:60},{v:'gr',gtf:15}]}]];
const iconaR=n=>`<svg viewBox="0 0 20 16" aria-hidden="true"><path d="M1.500 1.500h17v13h-17z${n===1?'':wide.matches?`M${n===3?11.5:10} 1.500v13`+(n===3?'M11.500 8h7':n===4?'M1.500 8h17':''):'M1.500 8h17'}"/></svg>`;
function elencoDis(){const mx=wide.matches?4:2;for(const i of['dsn','dsq'])put3($(i),[1,2,3,4].filter(n=>n<=mx).map(n=>`<button type="button" data-v="${n}" aria-label="${n===1?'Un grafico':n+' grafici'}" title="${n===1?'Un grafico':n+' grafici'}">${iconaR(n)}</button>`).join(''));for(const i of['dsn','dsq'])for(const b of $(i).children)b.setAttribute('aria-pressed',+b.dataset.v===nR());
  const riga=(n,r,i)=>`<li><button type="button" data-i="${i}">${iconaR(Math.min(mx,r.n))}<span><b>${esc(n)}</b><small>${r.P.slice(0,Math.min(mx,r.n)).map((p,j)=>{p=sanoR(p,j);return p.v==='hm'?'Ordini':`${TIPI[p.v]} ${TFN[p.v==='gr'?p.gtf:p.tf]}`}).join(', ')}</small></span></button>${typeof i==='number'?`<button type="button" class="btn ico" data-x="${i}" aria-label="Elimina ${esc(n)}">×</button>`:''}</li>`;
  put3($('dsp'),PRONTE.filter(([,r])=>r.n<=mx).map(([n,r],i)=>riga(n,r,'p'+PRONTE.findIndex(q=>q[0]===n))).join(''));put3($('dst'),S.dis.map((d,i)=>riga(d.n,d.r,i)).join('')||'<li class="solo">Sistema i riquadri come vuoi, dai un nome e salva.</li>');$('dsc').checked=!!S.ri.c;$('dscl').hidden=mx<2}
$('dsb').onclick=()=>{elencoDis();$('dsd').showModal()};
$('dsd').onclick=e=>{if(e.target===$('dsd')||e.target.closest('.dhd button'))return $('dsd').close();const b=e.target.closest('button');if(!b)return;const{i,x,v}=b.dataset;if(v){disponi(+v);elencoDis()}else if(x!==undefined){S.dis.splice(+x,1);save();elencoDis()}else if(i!==undefined){const d=i[0]==='p'?PRONTE[+i.slice(1)][1]:S.dis[+i]?.r;if(d){applica(d);$('dsd').close()}}};
$('dsn').onclick=e=>{const v=+e.target.closest('button')?.dataset.v;if(v)disponi(v)};
$('dsf').onsubmit=e=>{e.preventDefault();const i=$('dsf').elements[0],n=i.value.trim().slice(0,30);if(!n)return i.focus();riSalva();const{fx,fy,P}=S.ri,r=JSON.parse(JSON.stringify({n:nR(),fx,fy,P:P.slice(0,nR())})),k=S.dis.findIndex(d=>d.n.toLowerCase()===n.toLowerCase());k>=0?S.dis[k]={n,r}:S.dis.push({n,r});S.dis=S.dis.slice(-12);i.value='';save();elencoDis();avviso('Disposizione salvata.')};
$('dsc').onchange=e=>{S.ri.c=e.target.checked?1:0;save();CUR=null;RI.cur=true};
for(const[i,k]of[['dvx','fx'],['dvy','fy']]){const e=$(i),metti=v=>{S.ri[k]=Math.max(.2,Math.min(.8,v));geo();size();sporcaR()};
  e.onpointerdown=q=>{e.setPointerCapture(q.pointerId);RI.fermo=true;q.preventDefault()};e.onpointermove=q=>{if(!RI.fermo||!e.hasPointerCapture(q.pointerId))return;const r=$('gri').getBoundingClientRect();metti(k==='fx'?(q.clientX-r.left)/r.width:(q.clientY-r.top)/r.height)};
  e.onpointerup=e.onpointercancel=()=>{RI.fermo=false;save()};e.ondblclick=()=>{metti(.5);save()};e.onkeydown=q=>{const d={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[q.key];if(!d)return;q.preventDefault();metti(S.ri[k]+d*.02);save()}}

/* replay e "vai a un giorno" valgono per tutti i riquadri a candele */
const attivaC=()=>{if(S.view==='gr')return true;const i=S.ri.P.findIndex((p,j)=>visR(j)&&p.v==='gr');if(i<0){tipoR('gr');return S.view==='gr'}return attiva(i)};
for(const[i,a]of[['hrp','pick'],['hgg','gg']])$(i).onclick=()=>{if(!RP.on&&attivaC())azioneR(a)};
const riAzzera=()=>{for(const q of RI.T)Object.assign(q,{off:0,man:null,sel:null,VAI:null,d:true});CUR=null};
const vaiAltri=t=>{if(!multi()||RP.on)return;for(const i of altri())if(S.ri.P[i].v==='gr'&&S.ri.P[i].gtf>=15){conR(i,()=>vaiS(t,.35,true));RI.T[i].d=true}};
{const o=new ResizeObserver(()=>{size();sporcaR()});for(const e of RI.C)o.observe(e.q)}
wide.addEventListener('change',()=>{costruisci();put3($('dsn'),'');elencoDis()});
