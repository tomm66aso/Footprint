/* ---- disegni ---- */
// h {p} · v {t} · t,c,r,f,m {a:{t,p},b:{t,p}} · c anche o, distanza della parallela · x {t,p} · L,S {t0,t1,e,s,g}. Prezzi sulla scala di Binance
// aspetto: c colore, w spessore 1-3, s tratto 0-2, n testo, nt senza scritte, lk bloccato, al avviso, ex prolungata a destra
let DR=[],dsel=null,tool=null,work=null,lost=null,lvS=null;const KEY='footprint-oro-disegni';
const fin=(...L)=>L.every(v=>typeof v==='number'&&isFinite(v));
const okD=d=>!!d&&typeof d.id==='string'&&(d.k==='h'?fin(d.p):d.k==='v'?fin(d.t):d.k==='x'?fin(d.t,d.p):d.k==='L'||d.k==='S'?fin(d.t0,d.t1,d.e,d.s,d.g):'tcrf'.includes(d.k)&&!!d.a&&!!d.b&&fin(d.a.t,d.a.p,d.b.t,d.b.p));
function loadD(){DR=(readL(KEY,[]).filter?.(okD)||[]).map(d=>STILE[d.k]?{...stile(d.k),...d}:d)}
const saveD=()=>writeL(KEY,DR.filter(d=>d.k!=='m').slice(-300));
addEventListener('storage',e=>{if(e.key===KEY){loadD();dirty=true}});
const NOME={h:'Linea orizzontale',v:'Linea verticale',t:'Linea di tendenza',c:'Canale',r:'Rettangolo',f:'Fibonacci',m:'Misura',x:'Testo',L:'Long',S:'Short'};
const HINT={h:'Tocca il prezzo dove mettere la linea',v:'Tocca il momento dove mettere la linea',t:'Trascina da un punto all\'altro',c:'Trascina lungo il primo lato: la parallela la sistemi dopo',r:'Trascina da un angolo all\'altro',f:'Trascina dal minimo al massimo, o al contrario',m:'Trascina da un punto all\'altro',x:'Tocca dove scrivere',L:'Tocca il prezzo di entrata del long',S:'Tocca il prezzo di entrata dello short'};
const STILE={h:{c:'teal',w:2,s:0},v:{c:'grey',w:1,s:1},t:{c:'teal',w:2,s:0},c:{c:'blue',w:2,s:0},r:{c:'violet',w:1,s:0},f:{c:'blue',w:1,s:0},x:{c:'ink',w:2,s:0}},COL={ink:'Neutro',teal:'Verde acqua',blue:'Blu',violet:'Viola',pink:'Rosa',red:'Rosso',green:'Verde',grey:'Grigio'};
const stile=k=>({...STILE[k],...(S.dst?.[k]||{})}),colD=d=>C.pen[d.c]||C.pen[stile(d.k).c]||C.pen.teal,tinta=(h,a)=>`rgba(${parseInt(h.slice(1,3),16)},${parseInt(h.slice(3,5),16)},${parseInt(h.slice(5,7),16)},${a})`;
loadD();
const byId=id=>DR.find(d=>d.id===id),isP=d=>d.k==='L'||d.k==='S',sd=d=>d.k==='L'?1:-1,rnd=p=>Math.round(p*100)/100;
const okMin=m=>m>=cover&&!gaps.some(q=>q.t0<m+MIN&&q.t1>=m);
// punto sul grafico: tempo al centro della candela, prezzo agganciato ai massimi e minimi vicini
function snap(x,y){const t=slotAt(Tx(x));let p=Math.round(Py(y)*10)/10,b=barAt(t),d=7;const ses=lvS;
  for(const q of[b?.h,b?.l,ses?.hi,ses?.lo]){if(q===undefined||q===null)continue;const k=Math.abs(view.Y(q)-y);if(k<d){d=k;p=q}}return{t:t+view.tfm/2,t0:t,p:rnd(p)}}
function pick(k){if(k&&S.view==='hm'&&multi()){const i=S.ri.P.findIndex((p,j)=>visR(j)&&p.v!=='hm');if(i>=0)attiva(i)}tool=k;work=null;dsel=null;DR=DR.filter(d=>d.k!=='m');if(k&&S.dh){S.dh=false;occhio()}for(const b of $('dt').querySelectorAll('[data-k]'))b.setAttribute('aria-pressed',b.dataset.k===k);cv.classList.toggle('tool',!!k);
  document.body.classList.remove('dt');$('pb').setAttribute('aria-expanded',false);
  if((k==='L'||k==='S')&&off<.5){const n=Math.max(1,Math.round(view.pw/view.cw*.3));if(off>-n){off=-n;clampOff()}}   // spazio a destra per la posizione
  bar2();dirty=true}
const occhio=()=>{const b=$('dv');b.setAttribute('aria-pressed',!!S.dh);b.title=S.dh?'Mostra i disegni':'Nascondi i disegni';b.lastElementChild.textContent=S.dh?'Mostra':'Nascondi';dirty=true};
$('dv').onclick=()=>{S.dh=!S.dh;dsel=null;save();bar2();occhio()};
$('pb').onclick=()=>{const o=document.body.classList.toggle('dt');$('pb').setAttribute('aria-expanded',o);if(o&&tool)pick(null),document.body.classList.add('dt'),$('pb').setAttribute('aria-expanded',true)};
$('dt').onclick=e=>{const k=e.target.closest('button')?.dataset.k;if(k)pick(tool===k?null:k)};
// rettangolo e misura prendono candele intere: il lato sinistro sta all'inizio della candela, il destro alla fine
const whole=d=>d.k==='r'||d.k==='m',side2=(q,o)=>q.t0>=o?dopo(q.t0):q.t0;
function pair(d,q){if(whole(d)){const A=d.A??=d.a.t-view.tfm/2;d.a.t=q.t0>=A?A:dopo(A);d.b={t:q.t0>=A?dopo(q.t0):q.t0,p:q.p}}else d.b={t:q.t,p:q.p};if(d.k==='c')d.o=-Math.max(.5,Math.round(view.ph/view.rh*view.st*.1*2)/2)*(d.b.p>=d.a.p?1:-1)}
const mk=(k,o)=>({id:now().toString(36)+Math.random().toString(36).slice(2,6),k,...(STILE[k]?stile(k):{}),...o});
function drawDown(x,y){const q=snap(x,y);if('tcrfm'.includes(tool)){if(work)pair(work,q);else{work=mk(tool,{a:{t:q.t,p:q.p},b:{t:q.t,p:q.p},fresh:true});pair(work,q)}}else work=one(q);overlay()}
function one(q){if(tool==='h')return mk('h',{p:q.p});if(tool==='v')return mk('v',{t:q.t0});if(tool==='x')return mk('x',{t:q.t,p:q.p,n:'Testo'});
  const d=Math.max(.5,Math.round(view.ph/view.rh*view.st*.11*2)/2),z=tool==='L'?1:-1,room=(view.pw-Xt(q.t0))/view.cw-.25,rr=S.rr||2;let n=Math.max(2,Math.round(view.pw/view.cw*.3));if(room>=1.5)n=Math.min(n,room);return mk(tool,{t0:q.t0,t1:dopo(q.t0,n),e:q.p,s:rnd(q.p-z*d),g:rnd(q.p+z*d*rr),nt:S.nt?1:0})}
function drawMove(x,y){if(!work)return;const q=snap(x,y);if(work.a)pair(work,q);else work={...one(q),id:work.id};overlay()}
function drawUp(x,y,n){if(!work)return;if(work.a&&work.fresh&&n<=10){work.fresh=false;bar2('Ora tocca il secondo punto');return overlay()}   // un tocco solo: aspetta il secondo
  if(work.a&&(work.a.p===work.b.p&&(whole(work)||work.a.t===work.b.t))&&!(work.k==='m'&&Math.abs(work.a.t-work.b.t)>view.tfm)){work=null;return overlay()}
  delete work.fresh;delete work.A;const d=work;work=null;DR.push(d);tool=null;for(const b of $('dt').querySelectorAll('[data-k]'))b.setAttribute('aria-pressed',false);cv.classList.remove('tool');dsel=d.id;saveD();bar2();dirty=true;
  if(d.k==='x'){const i=$('sty').querySelector('[data-t=n]');i?.focus();i?.select()}}
const desel=()=>{dsel=null;DR=DR.filter(d=>d.k!=='m');bar2();dirty=true};
function del(id){const i=DR.findIndex(d=>d.id===id);if(i<0)return;if(RP.pos===id)return chiudi();const[d]=DR.splice(i,1);dsel=null;saveD();dirty=true;if(d.k==='m')return bar2();lost=[d,i];bar2('Disegno eliminato','undo');clearTimeout(del.t);del.t=setTimeout(()=>{lost=null;if(!tool&&!dsel)bar2()},6000)}
// centro della candela che contiene un orario, qualunque sia la durata a schermo
const Xc=(X,d,cw)=>cw?X(slotAt(d.t))+cw/2:X(d.t);
// punti da trascinare di ogni disegno
function knobs(d,X,Y,pw,top,ph){const m=(a,b)=>(a+b)/2;if(d.lk)return[];
  if(d.k==='h')return[['p',pw*.5,Y(d.p)]];if(d.k==='v')return[['t',Xc(X,d,view.cw),top+ph*.5]];if(d.k==='x')return[];
  if(isP(d)){const a=X(d.t0),b=X(d.t1),c=m(Math.max(0,a),Math.min(pw,b)),L=[['g',c,Y(d.g)],['s',c,Y(d.s)]];return d.rp?L:[...L,['e',a,Y(d.e)],['t1',b,Y(d.e)]]}
  const L=[['a',X(d.a.t),Y(d.a.p)],['b',X(d.b.t),Y(d.b.p)]];if(d.k==='r')L.push(['ab',X(d.a.t),Y(d.b.p)],['ba',X(d.b.t),Y(d.a.p)]);if(d.k==='c')L.push(['o',m(X(d.a.t),X(d.b.t)),m(Y(d.a.p),Y(d.b.p))+Y(d.o)-Y(0)]);return L}
// estremo destro di una linea prolungata
const lungo=(d,x0,y0,x1,y1,pw)=>{if(!d.ex||x0===x1)return[x0,y0,x1,y1];if(x1<x0)[x0,y0,x1,y1]=[x1,y1,x0,y0];const k=(y1-y0)/(x1-x0),e=Math.max(x1,pw+4);return[x0,y0,e,y1+k*(e-x1)]};
function near(d,x,y,r){const X=Xt,Y=view.Y;
  if(d.k==='h')return Math.abs(Y(d.p)-y)<=r;if(d.k==='v')return Math.abs(Xc(X,d,view.cw)-x)<=r;
  if(d.k==='x'){const a=X(d.t);return x>=a-r&&x<=a+(d._w||60)+r&&Math.abs(Y(d.p)-y)<=11+r/2}
  if(isP(d)){const a=X(d.t0),b=X(d.t1),u=Math.min(Y(d.s),Y(d.g)),z=Math.max(Y(d.s),Y(d.g));return x>=a-4&&x<=b+4&&y>=u-4&&y<=z+4}
  const x0=X(d.a.t),y0=Y(d.a.p),x1=X(d.b.t),y1=Y(d.b.p);if(d.k==='t'||d.k==='c'){const L=lungo(d,x0,y0,x1,y1,view.pw),k=d.k==='c'?Y(d.o)-Y(0):0;return Core.segDist(x,y,...L)<=r||!!k&&Core.segDist(x,y,L[0],L[1]+k,L[2],L[3]+k)<=r}
  const l=Math.min(x0,x1),q=Math.max(x0,x1),u=Math.min(y0,y1),z=Math.max(y0,y1);
  if(d.k==='f')return x>=l-r&&x<=Math.max(q,l+60)+r&&Core.FIB.some(f=>Math.abs(y1+(y0-y1)*f-y)<=r);
  const inn=x>=l-r&&x<=q+r&&y>=u-r&&y<=z+r;return d.k==='m'?inn:inn&&(x<=l+r||x>=q-r||y<=u+r||y>=z-r)}
const hitAt=(x,y,r)=>S.dh||x>view.pw||y<DS||y>TOP+view.ph?null:[...DR].reverse().find(d=>near(d,x,y,r))||null;
function grabAt(x,y,r,any){if(S.dh||x>view.xa||y<DS||y>TOP+view.ph)return null;const c=byId(dsel);
  if(c&&!c.lk){let b=null,m=r+4;for(const[k,a,z]of knobs(c,Xt,view.Y,view.pw,TOP,view.ph)){const q=Math.hypot(a-x,z-y);if(q<m){m=q;b=k}}if(b)return{d:c,part:b};if(near(c,x,y,r)&&!c.rp)return{d:c,part:'all'}}
  if(any){const d=hitAt(x,y,6);if(d&&!d.lk&&!d.rp)return{d,part:'all'}}return null}
function editMove(x,y){const{d,o,part}=G,q=snap(x,y);if(d.lk||d.rp&&d.out)return;
  if(part==='all'){const n=Math.round((x-G.x)/view.cw),dp=rnd(Py(y)-Py(G.y));
    if(d.k==='h')d.p=q.p;else if(d.k==='v')d.t=dopo(slotAt(o.t),n);else if(d.k==='x'){d.t=dopo(o.t,n);d.p=rnd(o.p+dp)}else if(isP(d)){d.t0=dopo(o.t0,n);d.t1=dopo(o.t1,n);for(const k of'esg')d[k]=rnd(o[k]+dp)}else for(const k of'ab')d[k]={t:dopo(o[k].t,n),p:rnd(o[k].p+dp)}}
  else if(part==='p')d.p=q.p;else if(part==='t')d.t=q.t0;
  else if(part==='o'){const x0=Xt(d.a.t),x1=Xt(d.b.t),u=x1===x0?0:(x-x0)/(x1-x0);d.o=rnd(Py(y)-(d.a.p+(d.b.p-d.a.p)*Math.max(0,Math.min(1,u))))||.1}
  else if(isP(d)){const z=sd(d),lim=(v,a)=>z*a>0?Math.max(v,d.e+.1):Math.min(v,d.e-.1);if(part==='t1')d.t1=Math.max(dopo(d.t0),dopo(q.t0));else if(part==='g')d.g=rnd(lim(q.p,1));else if(part==='s')d.s=d.rp&&RP.t>d.f?q.p:rnd(lim(q.p,-1));   // in replay, a trade partito, lo stop si può portare in guadagno
    else{const lo=Math.min(d.s,d.g)+.1,hi=Math.max(d.s,d.g)-.1;d.e=rnd(Math.max(lo,Math.min(hi,q.p)));d.t0=Math.min(q.t0,dopo(d.t1,-1))}}
  else{const T=part[0],U=part==='ab'||part==='ba'?part[1]:part,W=T==='a'?'b':'a';d[T].t=whole(d)?side2(q,Math.min(d[W].t,o[T].t>o[W].t?d[W].t:d[W].t-1)):q.t;d[U].p=q.p}
  delete d.out;bar2();overlay();if(S.gP&&isP(d))dirty=true}
function endEdit(){saveD();dirty=true;if(RP.on)giudica()}

/* esito, volume e delta: dai minuti in memoria se bastano, altrimenti dalle candele caricate */
let m0K=0,m0V=0;const minsDa=()=>{const k=Math.floor(now()/MIN)+mins.size;if(k!==m0K){m0K=k;m0V=Infinity;for(const[t,m]of mins)if(m.o!==undefined&&t<m0V)m0V=t}return m0V};
function fonte(a){const z=ora();if(a<cuci())return daS(a,Math.min(z,Math.max(cuci(),a)));for(const b of[1,5,15,60]){const B=KB[b];ktail(B);if(B.L.length&&B.L[0][0]<=a&&(B.live||B.L.at(-1)[0]+B.w>=z))return B}kneed(KB[60]);return null}
const EM=new Map();
function esito(d){if(d.rp)return d.out||{st:'aperta',f:d.f,r:risultato(d)};const rp=S.view==='gr'&&RP.on,t=ora();if(d.out&&!rp)return d.out;
  const k=[d.id,d.e,d.s,d.g,d.t0,Math.floor(t/3000),rp].join();let o=EM.get(k);if(o)return o;if(EM.size>200)EM.clear();
  if(!rp&&d.t0>=minsDa())o=Core.track(mins,{side:sd(d),...d},t);else{const B=fonte(d.t0);o=B?Core.trackL(B.L,{side:sd(d),...d},rp||B.S?Core.slot(t,B.b):t):{st:'vuoto'}}
  if(!rp&&(o.st==='stop'||o.st==='target')&&byId(d.id)===d&&G?.k!=='edit'){d.out=o;saveD()}EM.set(k,o);return o}
const Rv=v=>Math.abs(v)<.05?'0.0R':(v>0?'+':'−')+Math.abs(v).toFixed(1)+'R';
const esT=d=>{const o=esito(d);return o.st==='stop'?d.rp?`stop, ${Rv(o.r)}`:`stop preso, ${dT(o.t)}`:o.st==='target'?d.rp?`obiettivo, ${Rv(o.r)}`:`obiettivo preso, ${dT(o.t)}`:o.st==='chiusa'?`chiuso, ${Rv(o.r)}`:o.st==='aperta'?`ora ${Rv(o.r)}`:o.st==='attesa'?'in attesa dell\'entrata':'cerco lo storico'};
const rrOf=d=>Math.abs(d.g-d.e)/Math.max(.01,Math.abs(d.e-(d.s0??d.s))),lt=d=>{const v=Core.lots(S.rk,Math.abs(d.e-(d.s0??d.s)));return v<.01?'meno di 0.01':v.toFixed(2)};
const BX=new Map();function boxOf(d){const t0=Math.min(d.a.t,d.b.t),t1=Math.min(ora(),Math.max(d.a.t,d.b.t)),lo=d.k==='m'?-Infinity:Math.min(d.a.p,d.b.p),hi=d.k==='m'?Infinity:Math.max(d.a.p,d.b.p),k=[t0,t1>now()-MIN?Math.floor(now()/3000):t1,lo,hi,minId,KB[60].v].join();let v=BX.get(k);if(v)return v;if(BX.size>60)BX.clear();
  if(t0>=minsDa())v=Core.box(mins,t0,t1,lo,hi,okMin);else{const B=fonte(t0);v=B?{...Core.boxL(B.L,t0,t1,lo,hi),st:1,S:B.S}:null}BX.set(k,v);return v}
const boxT=d=>{const b=boxOf(d);return b?b.S?`${vol(b.v)} variazioni di prezzo`:`${b.st?'circa ':''}${vol(b.v)} once, delta ${sgn(b.d)}`:'volume in arrivo'};
const dT=t=>{const d=Core.localDay(t),o=Core.localDay(now());return(d===o?'':new Date(t).toLocaleDateString('it-IT',{timeZone:'Europe/Rome',day:'numeric',month:'short',...(new Date(t).getUTCFullYear()===new Date(now()).getUTCFullYear()?{}:{year:'numeric'})})+', ')+hm(t)};
const lung=x=>x<36e5?Math.round(x/MIN)+' min':x<1728e5?+(x/36e5).toFixed(1)+' h':Math.round(x/864e5)+' giorni';
function descr(d){const l=pz();
  if(d.k==='h')return l===null?px(d.p):`${px(d.p)}, a ${Math.abs(d.p-l).toFixed(1)} $ dal prezzo`;if(d.k==='v')return dT(d.t);if(d.k==='x')return px(d.p,1);
  if(isP(d))return`Rischio ${Math.abs(d.e-(d.s0??d.s)).toFixed(1)} $, ${rrOf(d).toFixed(1)}R, ${lt(d)} lotti`;
  const dp=d.b.p-d.a.p,dt=Math.abs(d.b.t-d.a.t),m=`${dp>=0?'+':'−'}${Math.abs(dp).toFixed(1)} $`;
  if(d.k==='m')return`${m} (${p2(dp/d.a.p)}), ${lung(dt)}`;if(d.k==='r')return`${Math.abs(dp).toFixed(1)} $, ${lung(dt)}. ${boxT(d)[0].toUpperCase()+boxT(d).slice(1)}`;return`${px(d.a.p,1)} → ${px(d.b.p,1)}, ${m}${d.k==='c'?`, largo ${Math.abs(d.o).toFixed(1)} $`:''}`}

/* istruzioni e ripristino in alto; pannello di modifica per il disegno scelto */
function bar2(t,mode){const e=$('dh'),d=byId(dsel),B=(k,n)=>`<button class="btn" data-a="${k}">${n}</button>`;let h='';
  if(mode==='undo')h=`<p>${t}</p>`+B('undo','Ripristina');else if(tool)h=`<p>${t||HINT[tool]}</p>`+B('stop','Annulla');else if(d?.k==='m')h=`<p>${ink('Misura')} ${descr(d)}</p>`+B('ok','Togli');
  e.hidden=!h;put3(e,h);pannello(d&&d.k!=='m'&&!tool?d:null)}
$('dh').onclick=e=>{const a=e.target.dataset?.a;if(a==='stop')pick(null);else if(a==='ok')desel();else if(a==='undo'&&lost){DR.splice(lost[1],0,lost[0]);dsel=lost[0].id;lost=null;saveD();bar2();dirty=true}};
let styK='';const ALR=d=>'htcrf'.includes(d.k)||isP(d)&&!d.rp;
function pannello(d){const e=$('sty'),b=document.body;if(!d){if(!e.hidden){e.hidden=true;styK='';b.classList.remove('sty')}return}
  const P=isP(d),k=[d.id,d.c,d.w,d.s,d.lk,d.al,d.ex,d.nt,!!d.out,wide.matches].join();
  if(k!==styK){styK=k;const on=v=>`aria-pressed="${!!v}"`,f=(t,n)=>`<label>${n}<input inputmode="decimal" autocomplete="off" data-t="${t}"></label>`;
    e.innerHTML=`<div class="th"><h2>${NOME[d.k]}</h2><span><button class="btn" data-a="lk" ${on(d.lk)}>${d.lk?'Bloccato':'Blocca'}</button><button class="btn" data-a="dup">Duplica</button><button class="btn" data-a="ok" aria-label="Chiudi il pannello">×</button></span></div><p></p>`
      +(P?`<div class="g3">${d.rp?'':f('e','Entrata')}${f('s','Stop')}${f('g','Obiettivo')}</div>`:`<div class="col" role="group" aria-label="Colore">${Object.keys(COL).map(c=>`<button data-c="${c}" ${on(c===d.c)} aria-label="${COL[c]}" style="background:${C.pen[c]}"></button>`).join('')}</div>
      <div class="due"><div class="seg" role="group" aria-label="Spessore">${[1,2,3].map(w=>`<button data-w="${w}" ${on(w===d.w)} aria-label="${['Sottile','Media','Spessa'][w-1]}"><i style="border-width:${[1,2.5,5][w-1]}px"></i></button>`).join('')}</div><div class="seg" role="group" aria-label="Tratto">${['solid','dashed','dotted'].map((s,i)=>`<button data-s="${i}" ${on(i===d.s)} aria-label="${['Continuo','Tratteggiato','Punteggiato'][i]}"><i style="border-top-style:${s}"></i></button>`).join('')}</div></div>
      <div class="${d.k==='h'?'due':''}">${d.k==='h'?f('p','Prezzo'):''}<label>Testo<input data-t="n" maxlength="60" autocomplete="off"></label></div>`)
      +`<div class="fondo">${ALR(d)?`<button class="btn" data-a="al" ${on(d.al)}>${d.al?'Avviso attivo':'Avvisami'}</button>`:''}${'tc'.includes(d.k)?`<button class="btn" data-a="ex" ${on(d.ex)}>Prolunga</button>`:''}${P?`<button class="btn" data-a="nt" ${on(!d.nt)}>Testi</button>`:'<button class="btn" data-a="def">Usa sempre</button>'}<button class="btn" data-a="del">${RP.pos===d.id?'Chiudi trade':'Elimina'}</button></div>`}
  e.hidden=false;put3(e.querySelector('p'),descr(d)+(P?`: ${esT(d)}`:'')+probT(d)+(P&&!d.out&&tondoDi(d.s,sd(d))!==null?`. ${tondoT(d.s,sd(d))}`:''));for(const i of e.querySelectorAll('[data-t]'))if(document.activeElement!==i)i.value=i.dataset.t==='n'?d.n||'':px(d[i.dataset.t]);
  if(!wide.matches&&!b.classList.contains('sty'))scrollTo(0,0);b.classList.add('sty');if(!wide.matches){const h=e.offsetHeight+'px';if(b.style.getPropertyValue('--sh')!==h)b.style.setProperty('--sh',h)}}
$('sty').onclick=e=>{const b=e.target.closest('button'),d=byId(dsel);if(!b||!d)return;const q=b.dataset,a=q.a;
  if(q.c)d.c=q.c;else if(q.w)d.w=+q.w;else if(q.s)d.s=+q.s;else if(a==='lk')d.lk=d.lk?0:1;else if(a==='ok')return desel();else if(a==='del')return del(d.id);
  else if(a==='dup'){const o=JSON.parse(JSON.stringify(d)),v=view.ph/view.rh*view.st*.06;o.id=mk('h',{}).id;delete o.out;delete o.rp;delete o.f;delete o.s0;delete o.lk;for(const k of['p','e','s','g'])if(o[k]!==undefined&&!(k==='s'&&!isP(o)))o[k]=rnd(o[k]-v);if(o.a){o.a.p=rnd(o.a.p-v);o.b.p=rnd(o.b.p-v)}if(o.k==='v')o.t=dopo(slotAt(o.t),3);DR.push(o);dsel=o.id}
  else if(a==='al'){d.al=d.al?0:1;if(d.al){if('tc'.includes(d.k))d.ex=1;if('Notification'in window&&Notification.permission==='default')Notification.requestPermission().catch(()=>{});suono(0)}}
  else if(a==='nt'){d.nt=d.nt?0:1;S.nt=d.nt;save()}   // la scelta vale anche per i prossimi long e short
  else if(a==='ex')d.ex=d.ex?0:1;else if(a==='def'){S.dst={...S.dst,[d.k]:{c:d.c,w:d.w,s:d.s}};save();b.textContent='Fatto';return}
  saveD();bar2();dirty=true};
$('sty').oninput=e=>{const d=byId(dsel);if(d&&e.target.dataset.t==='n'){d.n=e.target.value.slice(0,60);overlay()}};
$('sty').onchange=e=>{const k=e.target.dataset.t,d=byId(dsel);if(!d||!k)return;if(k==='n')return void saveD();const v=num(e.target.value),l=pz();let p=v===null?null:rnd(v-shift());
  if(p!==null&&l!==null&&Math.abs(p-l)>l*.5)p=null;if(p!==null&&isP(d)){const q={...d,[k]:p},z=sd(d);if(!((q.g-q.e)*z>=.1&&(d.rp&&RP.t>d.f||(q.e-q.s)*z>=.1)))p=null}
  if(p!==null){d[k]=p;delete d.out;saveD();if(RP.on)giudica()}else avviso(d.k==='L'?'In un long lo stop sta sotto l\'entrata e l\'obiettivo sopra.':d.k==='S'?'In uno short lo stop sta sopra l\'entrata e l\'obiettivo sotto.':'Prezzo non valido.');e.target.value=px(d[k]);bar2();dirty=true};
$('sty').onkeydown=e=>{if(e.key==='Enter')e.target.blur?.();if(e.key==='Escape')desel()};

/* ---- avvisi al tocco ---- */
let toT;function avviso(t){const e=$('toast');e.textContent=t;e.hidden=false;clearTimeout(toT);toT=setTimeout(()=>e.hidden=true,6000)}
let AC=null;function suono(v){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();AC.resume?.();if(!v)return;for(const[t,f]of[[0,880],[.18,1174]]){const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=f;g.gain.setValueAtTime(.0001,AC.currentTime+t);g.gain.exponentialRampToValueAtTime(.25,AC.currentTime+t+.02);g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+t+.3);o.connect(g).connect(AC.destination);o.start(AC.currentTime+t);o.stop(AC.currentTime+t+.32)}}catch{}}
// tempo di borsa: sul grafico weekend e festivi non ci sono, quindi una linea li salta
const borsa=t=>S.gW?t:Core.borsa(t);
function prezziDi(d){const t=now();if(d.k==='h')return[d.p];if(isP(d))return[d.e,d.s,d.g];if(d.k==='f')return Core.FIB.map(f=>d.b.p+(d.a.p-d.b.p)*f);
  if(d.k==='r')return t>=Math.min(d.a.t,d.b.t)&&t<=Math.max(d.a.t,d.b.t)?[d.a.p,d.b.p]:[];
  const[a,b]=d.a.t<d.b.t?[d.a,d.b]:[d.b,d.a],u=(borsa(t)-borsa(a.t))/(borsa(b.t)-borsa(a.t)||1);if(u<0||u>1&&!d.ex)return[];const p=a.p+(b.p-a.p)*u;return d.k==='c'?[p,p+d.o]:[p]}
// tra un controllo e l'altro si ricordano gli estremi: anche uno spunto di un istante conta
let alH=-Infinity,alL=Infinity,alT=0;function allarmi(){if(last===null)return;alH=Math.max(alH,last);alL=Math.min(alL,last);if(now()-alT<200)return;alT=now();const hi=alH,lo=alL;alH=alL=last;if(hi===lo)return;
  for(const d of DR){if(!d.al)continue;const q=prezziDi(d).find(v=>v>=lo&&v<=hi);if(q===undefined)continue;d.al=0;saveD();const t=`${d.n||NOME[d.k]}: il prezzo tocca ${px(q)}`;avviso(t);suono(1);if('Notification'in window&&Notification.permission==='granted'&&document.hidden)try{new Notification('Oro',{body:t})}catch{}if(dsel===d.id)bar2();dirty=true}}

/* ---- disegna tutto su un grafico qualsiasi: X e Y trasformano tempo e prezzo in pixel ---- */
function chip(g,t,x,y,bg,fg,w0,al='left'){g.font=`600 12px ${F}`;const w=g.measureText(t).width+10;let l=al==='right'?x-w:al==='center'?x-w/2:x;l=Math.max(2,Math.min(w0-w-2,l));g.fillStyle=bg;g.fillRect(l,y-8.5,w,17);g.fillStyle=fg;g.textAlign='left';g.textBaseline='middle';g.fillText(t,l+5,y+.5);return w}
let FO=false;   // si sta scattando una foto: niente lotti
const TRATTO=[[],[8,5],[2,4]],GROSSO=[1.25,2,3.5];
function scritta(g,t,x,y,c,al='left'){g.font=`600 13px ${F}`;g.textAlign=al;g.textBaseline='middle';g.lineWidth=4;g.strokeStyle=ba(.8);g.setLineDash([]);g.lineJoin='round';g.strokeText(t,x,y);g.fillStyle=c;g.fillText(t,x,y)}
function paint(g,X,Y,o){
  if(S.dh)return;const{pw,top,ph}=o,bot=top+ph,cw=o.lite?0:view.cw;g.save();g.lineJoin='round';
  for(const d of work&&!o.lite?[...DR,work]:DR){
    const on=!o.lite&&(d.id===dsel||d===work),c=colD(d),linea=()=>{g.strokeStyle=c;g.lineWidth=GROSSO[(d.w||2)-1]+(on?.75:0);g.setLineDash(isP(d)?[]:TRATTO[d.s]||[])};linea();
    const camp=(x,y)=>{if(!d.al||o.lite)return;g.setLineDash([]);g.beginPath();g.arc(x,y,4,0,7);g.fillStyle=c;g.fill();g.lineWidth=2;g.strokeStyle=C.bg;g.stroke()};
    if(d.k==='h'){const y=Y(d.p);if(y<top||y>bot)continue;g.beginPath();g.moveTo(0,y);g.lineTo(pw,y);g.stroke();if(o.lite)chip(g,px(d.p,1),pw-2,y,c,C.penInk,pw,'right');else if(d.n&&!(gr()&&S.gP&&PB.q?.st))scritta(g,d.n,pw-10,y-11,c,'right');camp(pw-6,y)}
    else if(d.k==='v'){const x=Xc(X,d,cw);if(x<0||x>pw)continue;g.beginPath();g.moveTo(x,top);g.lineTo(x,bot);g.stroke();g.setLineDash([]);if(!o.lite)chip(g,d.n||dT(d.t),x,bot-10,c,C.penInk,pw,'center')}
    else if(d.k==='x'){if(o.lite||!d.n)continue;const x=X(d.t),y=Y(d.p),z=[12,14,18][(d.w||2)-1];if(y<top||y>bot||x>pw)continue;g.setLineDash([]);g.font=`600 ${z}px ${F}`;d._w=g.measureText(d.n).width+4;if(on){g.fillStyle=ia(.12);g.fillRect(x-4,y-z*.75,d._w+4,z*1.5)}g.lineWidth=4;g.strokeStyle=ba(.8);g.textAlign='left';g.textBaseline='middle';g.strokeText(d.n,x,y);g.fillStyle=c;g.fillText(d.n,x,y)}
    else if(isP(d)){const a=X(d.t0),b=Math.max(a+3,X(d.t1)),ye=Y(d.e),ys=Y(d.s),yg=Y(d.g);if(b<0||a>pw)continue;const y0=Y(d.s0??d.s);g.setLineDash([]);
      g.fillStyle=`rgba(${C.okA},.2)`;g.fillRect(a,Math.min(ye,yg),b-a,Math.abs(yg-ye));g.fillStyle=`rgba(${C.sellA},.2)`;g.fillRect(a,Math.min(ye,y0),b-a,Math.abs(y0-ye));
      for(const[y,k]of[[yg,C.ok],[ys,C.sell],[ye,C.ink]]){g.strokeStyle=k;g.lineWidth=on?2:1.25;g.beginPath();g.moveTo(a,y);g.lineTo(b,y);g.stroke()}
      if(!o.lite&&!d.nt){const pm=gr()&&S.gP&&PB.q?.st&&a+290>pw&&a>170,x=pm?a-8:Math.max(2,Math.min(a+4,pw-150)),al=pm?'right':'left',z=yg<ye?-1:1,big=Math.abs(yg-ye)>26,bs=Math.abs(y0-ye)>26,D=(p,q)=>`${Math.abs(p-q).toFixed(1)} $`,vivo=!d.out||!d.rp,dm=duelloM(d);
        if(vivo){chip(g,`Obiettivo ${D(d.g,d.e)}, ${rrOf(d).toFixed(1)}R${dm?`: ${pcP(dm.ob)}`:''}`,x,yg+z*(big?-11:11),C.okF,'#fff',pw,al);chip(g,`Stop ${D(d.s,d.e)}${dm?`: ${pcP(dm.st)}`:''}`,x,ys-z*(bs?-11:11),C.sellF,'#fff',pw,al)}
        const t=d===work?`${NOME[d.k]} ${px(d.e,1)}`:`${NOME[d.k]}${FO?'':`, ${lt(d)} lotti`}: ${esT(d)}`;chip(g,t,x+(on&&!d.rp&&!pm?12:0),ye,C.ans,C.ansInk,pw,al)}
      const q=d===work?null:esito(d);if(q&&(q.st==='stop'||q.st==='target')){const x=cw?X(slotAt(q.t))+cw/2:X(q.t),y=q.st==='stop'?ys:yg;g.beginPath();g.arc(x,y,5,0,7);g.fillStyle=q.st==='stop'?C.sell:C.ok;g.fill();g.lineWidth=2;g.strokeStyle=C.ink;g.stroke()}}
    else{const x0=X(d.a.t),y0=Y(d.a.p),x1=X(d.b.t),y1=Y(d.b.p),l=Math.min(x0,x1),q=Math.max(x0,x1),u=Math.min(y0,y1),z=Math.max(y0,y1);if(q<-200&&!d.ex||l>pw)continue;
      if(d.k==='t'||d.k==='c'){const L=lungo(d,x0,y0,x1,y1,pw),k=d.k==='c'?Y(d.o)-Y(0):0;if(k){g.setLineDash([]);g.fillStyle=tinta(c,.09);g.beginPath();g.moveTo(L[0],L[1]);g.lineTo(L[2],L[3]);g.lineTo(L[2],L[3]+k);g.lineTo(L[0],L[1]+k);g.fill();linea()}
        for(const v of k?[0,k]:[0]){g.beginPath();g.moveTo(L[0],L[1]+v);g.lineTo(L[2],L[3]+v);g.stroke()}
        if(d.n&&!o.lite){const m=(Math.max(0,L[0])+Math.min(pw,L[2]))/2,k=L[2]===L[0]?0:(L[3]-L[1])/(L[2]-L[0]);scritta(g,d.n,m,L[1]+k*(m-L[0])-13,c,'center')}camp(x1,y1)}
      else if(d.k==='r'){g.fillStyle=tinta(c,.14);g.fillRect(l,u,q-l,z-u);g.strokeRect(l,u,q-l,z-u);g.setLineDash([]);if(!o.lite&&(q-l>70||on)){const t=(d.n?d.n+': ':'')+boxT(d);chip(g,t,l,u-10<top+4?u+10:u-10,C.chip,C.ink,pw)}camp(q,u)}
      else if(d.k==='f'){const e=Math.max(q,l+60);for(const f of Core.FIB){const y=y1+(y0-y1)*f,p=d.b.p+(d.a.p-d.b.p)*f;linea();if(f!==0&&f!==1)g.strokeStyle=tinta(c,.7);g.beginPath();g.moveTo(l,y);g.lineTo(e,y);g.stroke();if(!o.lite&&y>top&&y<bot)chip(g,`${+(f*100).toFixed(1)}%  ${px(p,1)}`,e+3,y,ba(.8),c,pw)}
        g.strokeStyle=tinta(c,.5);g.lineWidth=1.25;g.setLineDash([3,4]);g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();if(d.n&&!o.lite)scritta(g,d.n,l,u-12,c);camp(e,y1)}
      else{const up=d.b.p>=d.a.p;g.setLineDash([]);g.fillStyle=ia(.13);g.fillRect(l,u,q-l,z-u);g.strokeStyle=C.ink;g.lineWidth=1.25;const mx=(x0+x1)/2,my=(y0+y1)/2;
        const ar=(a,b,c,e)=>{const k=Math.atan2(e-b,c-a);g.beginPath();g.moveTo(a,b);g.lineTo(c,e);g.lineTo(c-7*Math.cos(k-.5),e-7*Math.sin(k-.5));g.moveTo(c,e);g.lineTo(c-7*Math.cos(k+.5),e-7*Math.sin(k+.5));g.stroke()};if(z-u>4)ar(mx,y0,mx,y1);if(q-l>4)ar(x0,my,x1,my);
        const dp=d.b.p-d.a.p,n=Math.max(1,Math.round((q-l)/view.cw)),yy=up?u-30<top?z+12:u-29:z+30>bot?u-29:z+12;
        chip(g,`${up?'+':'−'}${Math.abs(dp).toFixed(1)} $ (${p2(dp/d.a.p)}), ${lung(Math.abs(d.b.t-d.a.t))}, ${n} ${n===1?'candela':'candele'}`,mx,yy,C.ans,C.ansInk,pw,'center');chip(g,boxT(d),mx,yy+18,C.ans,C.ansInk,pw,'center')}}
    g.setLineDash([]);if(on&&d!==work&&!RQS)for(const[,x,y]of knobs(d,X,Y,pw,top,ph)){g.beginPath();g.arc(x,y,6,0,7);g.fillStyle=C.bg;g.fill();g.lineWidth=2.25;g.strokeStyle=C.ink;g.stroke()}}
  g.restore()}
function overlay(){
  const{W,H}=view,g=ox;g.clearRect(0,0,W,H);if(S.view==='hm')return cursoreR(g);if(!view.Y||S.view!=='fp'&&!gr())return;const{pw,ph,xa}=view,bot=TOP+ph;
  g.save();g.beginPath();g.rect(0,0,pw,bot);g.clip();paint(g,Xt,view.Y,{pw,top:0,ph:bot});if(gr()&&S.gP)targhe(g);
  if(hov){g.strokeStyle=ia(.5);g.lineWidth=1;g.setLineDash([3,3]);g.beginPath();g.moveTo(0,hov[1]+.5);g.lineTo(pw,hov[1]+.5);const x=RP.pick&&gr()?Xt(slotAt(Tx(hov[0])))+view.cw:Math.round(Xt(slotAt(Tx(hov[0])))+view.cw/2)+.5;g.moveTo(x,0);g.lineTo(x,bot);g.stroke();g.setLineDash([]);if(RP.pick&&gr()){g.fillStyle=ba(.6);g.fillRect(x,0,pw-x,bot)}}
  g.restore();
  // prezzi dei disegni sulla scala
  const tag=(p,bg,fg)=>{const y=view.Y(p);if(y<9||y>bot-7)return;g.fillStyle=bg;g.fillRect(xa,y-8.5,W-xa,17);g.fillStyle=fg;g.font=`600 12px ${F}`;g.textAlign='left';g.textBaseline='middle';g.fillText(px(p),xa+5,y+.5)};
  if(!S.dh)for(const d of work?[...DR,work]:DR){if(d.k==='h')tag(d.p,colD(d),C.penInk);else if(isP(d)&&(d===work||d.id===dsel)){tag(d.g,C.okF,'#fff');tag(d.s,C.sellF,'#fff');tag(d.e,C.ans,C.ansInk)}}
  if(hov){tag(Py(hov[1]),C.chip,C.ink);const t=slotAt(Tx(hov[0]));chip(g,TF()>=1440?giorno(t,TF()):dT(t),hov[0],H-11,C.chip,C.ink,pw,'center')}
  cursoreR(g)}

/* elenco dei disegni nella colonna */
function drList(){const L=DR.filter(d=>d.k!=='m'&&(!d.rp||!d.out)),z=DR.filter(d=>d.rp&&d.out).length;
  put3($('drl'),L.length?[...L].reverse().slice(0,40).map(d=>`<div class="dr"><button data-id="${d.id}"><i style="background:${isP(d)?d.k==='L'?C.buy:C.sell:colD(d)}"></i><b>${esc(d.n||NOME[d.k])}</b><small>${descr(d)}${isP(d)?`: ${esT(d)}`:''}${d.al?'. Avviso attivo':''}</small></button><button class="btn" data-del="${d.id}" aria-label="Elimina ${esc(d.n||NOME[d.k])}">Elimina</button></div>`).join(''):`<p>Ancora nessuno. ${wide.matches?'Scegli uno strumento a sinistra del grafico':'Tocca la matita sopra il grafico'} e disegna.</p>`);
  $('drx').hidden=L.length+z<2}
$('drl').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.del)return del(b.dataset.del);const d=byId(b.dataset.id);if(!d)return;dsel=d.id;tool=null;
  const t=d.t??d.t0??Math.max(d.a?.t??0,d.b?.t??0);if(t&&view.Y){const x=Xt(t);if(x<0||x>view.pw){off+=(view.pw*.6-x)/V.cw;clampOff()}}bar2();dirty=true;if(!wide.matches)scrollTo({top:0,behavior:calmo.matches?'auto':'smooth'})};
let dxT=0;$('drx').onclick=()=>{const b=$('drx');if(now()-dxT>4000){dxT=now();b.textContent='Tocca ancora per confermare';setTimeout(()=>b.textContent='Cancella tutti',4000);return}dxT=0;DR=DR.filter(d=>d.id===RP.pos);dsel=null;saveD();bar2();b.textContent='Cancella tutti';dirty=true};
