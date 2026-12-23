/* ---- dashboard da comporre: più disposizioni, ognuna è un elenco di [riquadro, colonne, righe] ---- */
const DK='footprint-oro-dash',PRIMA=[['ver',3,4],['cas',3,4],['fat',3,4],['sim',3,4],['ore',4,3],['sen',4,3],['chi',4,3],['foo',8,9],['liv',4,3],['usa',4,3],['ord',4,3]],PRIMA1='cas,3,4 fat,3,4 sim,3,4 ore,3,4 sen,4,3 chi,4,3 liv,4,3 foo,8,6 usa,4,3 ord,4,3',MODELLI={
  Oggi:PRIMA,
  Mattina:[['let',4,2],['not',2,2],['att',2,2],['ora',2,2],['vol',2,2],['foo',8,6],['sen',4,3],['chi',4,3],['ord',4,3],['usa',4,3],['liv',4,3]],
  Londra:[['foo',8,6],['let',4,3],['chi',4,3],['pos',4,3],['rot',4,3],['ord',4,3]],
  'New York':[['gio',8,6],['usa',4,3],['sen',4,3],['let',4,2],['att',2,2],['ora',2,2],['vol',2,2],['not',2,2]],
  Settimana:[['gra',8,6],['liv',4,3],['cot',4,3],['sen',4,3],['tas',4,3],['opz',4,3]]};
const copia=x=>JSON.parse(JSON.stringify(x)),okL=l=>l&&typeof l.n==='string'&&Array.isArray(l.w);
let DL=readL(DK,null);if(!DL||!Array.isArray(DL.L)||!DL.L.filter(okL).length)DL={i:0,L:Object.entries(MODELLI).map(([n,w])=>({n,w:copia(w)}))};
DL.L=DL.L.filter(okL);
// chi aveva già le sue disposizioni trova la nuova davanti, le altre restano
if(!DL.m2){DL.m2=1;if(!DL.L.some(l=>l.w.some(x=>x[0]==='cas')))DL.L.unshift({n:DL.L.some(l=>l.n==='Oggi')?'Nuova':'Oggi',w:copia(PRIMA)});DL.i=0;writeL(DK,DL)}
// il verso della giornata: chi non ha toccato la disposizione di partenza la trova rifatta, agli altri si aggiunge davanti
if(!DL.m3){DL.m3=1;const l=DL.L.find(l=>l.w.some(x=>x[0]==='cas'));if(l&&!l.w.some(x=>x[0]==='ver'))l.w=l.w.map(x=>x.join()).join(' ')===PRIMA1?copia(PRIMA):[['ver',3,4],...l.w];writeL(DK,DL)}
for(const l of DL.L)l.w=l.w.filter((x,i,A)=>RQ[x[0]]&&A.findIndex(y=>y[0]===x[0])===i);DL.i=Math.max(0,Math.min(DL.L.length-1,DL.i|0));
const saveDL=()=>writeL(DK,DL),LA=()=>DL.L[DL.i],CO={on:false,prima:null};
const haW=(...k)=>S.view==='db'&&LA().w.some(x=>k.includes(x[0]));
const EL=new Map(),visti=new IntersectionObserver(L=>{for(const e of L)e.target._v=e.isIntersecting;dirty=true},{rootMargin:'120px'});
const LARG=[2,3,4,6,8,12],FRA={2:'⅙',3:'¼',4:'⅓',6:'½',8:'⅔',12:'1'};
function nodo(k){let e=EL.get(k);if(e)return e;const q=RQ[k];e=document.createElement('section');e.className='w'+(q.tela?' tela':'');e.dataset.k=k;e.innerHTML=q.html()+'<span class="ang"></span>';
  e.querySelector('.tt').insertAdjacentHTML('beforeend',`<div class="cm"><button data-m="-1" aria-label="Sposta ${q.n} indietro">‹</button><button data-m="1" aria-label="Sposta ${q.n} avanti">›</button><button data-m="w"></button><button data-m="x" aria-label="Togli ${q.n}">×</button></div>`);
  if(q.v)e.querySelector('.b').insertAdjacentHTML('beforeend',`<button class="apri" aria-label="Apri ${q.n}"></button>`);
  q.init?.(e);e._v=true;visti.observe(e);EL.set(k,e);return e}
const misura=(e,[,w,h])=>{const c=wide.matches?w:w<=3?1:2;e.style.setProperty('--w',c);e.style.setProperty('--h',h);e.classList.toggle('str',wide.matches?w<=2:c===1);const b=e.querySelector('[data-m=w]');b.textContent=wide.matches?FRA[w]||w+'/12':c===1?'½':'1';b.setAttribute('aria-label',`Larghezza di ${RQ[e.dataset.k].n}: ${b.textContent}`)};
function accendi(){RQ.sen.on();annoApri();for(const[k]of LA().w)RQ[k].on?.()}
function monta(){const g=$('grid');const N=LA().w.map(x=>{const e=nodo(x[0]);misura(e,x);return e});for(const c of[...g.children])if(!N.includes(c))c.remove();N.forEach((e,i)=>{if(g.children[i]!==e)g.insertBefore(e,g.children[i]||null)});
  const T=$('lay');put3(T,DL.L.map((l,i)=>`<button data-i="${i}" aria-pressed="${i===DL.i}">${esc(l.n)}</button>`).join('')+(DL.L.length<9?'<button class="piu" data-i="n" aria-label="Nuova disposizione">+</button>':''));
  for(const t of g.querySelectorAll('[data-seg] button'))t.setAttribute('aria-pressed',+t.dataset.v===S[t.parentNode.dataset.seg]);
  if(S.view==='db')accendi();if(CO.on)libreria();adatta();lento=0;dirty=true}
function adatta(){}
// movimento: ogni riquadro scivola dalla posizione vecchia alla nuova
function scivola(fa,su){const g=$('grid'),A=new Map([...g.children].map(e=>[e,e.getBoundingClientRect()]));fa();if(calmo.matches)return;
  for(const e of g.children){const a=A.get(e),b=e.getBoundingClientRect();if(!a){e.animate({opacity:[0,1]},{duration:180});continue}const x=a.left-b.left,y=a.top-b.top;if(Math.abs(x)+Math.abs(y)<2)continue;e.animate({translate:[`${x}px ${y}px`,'0 0'],zIndex:e===su?[5,5]:[0,0]},{duration:200,easing:'cubic-bezier(.2,.7,.2,1)'})}}
let diT;const dico=t=>{clearTimeout(diT);$('dire').textContent='';diT=setTimeout(()=>$('dire').textContent=t,400)};
function ordina(k,j){const L=LA().w,i=L.findIndex(x=>x[0]===k);if(i<0||j<0||j>=L.length||i===j)return;const e=EL.get(k),g=$('grid');scivola(()=>{const[x]=L.splice(i,1);L.splice(j,0,x);const r=LA().w[j+1]?EL.get(LA().w[j+1][0]):null;g.moveBefore?g.moveBefore(e,r):g.insertBefore(e,r);adatta()},e);saveDL();dico(`${RQ[k].n}, posizione ${j+1} di ${L.length}`)}
function togli(k){scivola(()=>{LA().w=LA().w.filter(x=>x[0]!==k);monta()});saveDL();dico(`${RQ[k].n} tolto`)}
function metti(k){const q=RQ[k];scivola(()=>{LA().w.push([k,q.w,q.h]);monta()});saveDL();dico(`${q.n} aggiunto`);EL.get(k).scrollIntoView({block:'nearest',behavior:calmo.matches?'auto':'smooth'})}
function libreria(){const G={};for(const k in RQ)(G[RQ[k].g]??=[]).push(k);const on=new Set(LA().w.map(x=>x[0]));put3($('lib'),`<h3>Tutti i dati<small>${on.size} in uso</small></h3>`+Object.entries(G).map(([g,L])=>`<h4>${g}</h4><div class="due">${L.map(k=>`<button data-k="${k}" aria-pressed="${on.has(k)}">${RQ[k].n}</button>`).join('')}</div>`).join(''))}
function componi(on){if(on===CO.on)return;CO.on=on;document.body.classList.toggle('comp',on);if(on)$('lriga').scrollIntoView({block:'start'});$('comp').hidden=$('lib').hidden=!on;$('ed').setAttribute('aria-pressed',on);if(on){CO.prima=copia(LA());$('lnome').value=LA().n;$('ldel').disabled=DL.L.length<2}monta()}
$('ed').onclick=()=>componi(!CO.on);$('lok').onclick=()=>componi(false);
$('lrip').onclick=()=>{DL.L[DL.i]=copia(CO.prima);$('lnome').value=LA().n;scivola(monta);saveDL()};
let ldT=0;$('ldel').onclick=()=>{const b=$('ldel');if(now()-ldT>4000){ldT=now();b.textContent='Confermi?';setTimeout(()=>b.textContent='Elimina',4000);return}ldT=0;b.textContent='Elimina';if(DL.L.length<2)return;DL.L.splice(DL.i,1);DL.i=0;componi(false);monta();saveDL()};
$('lnome').oninput=e=>{LA().n=e.target.value.trim()||'Senza nome';saveDL();const b=$('lay').children[DL.i];if(b)b.textContent=LA().n;$('lay')._h=''};
$('lay').onclick=e=>{const v=e.target.dataset?.i;if(v===undefined)return;const c=CO.on;if(v==='n'){DL.L.push({n:'Nuova',w:[['let',4,2],['foo',8,6]]});DL.i=DL.L.length-1;componi(false);monta();componi(true);$('lnome').focus();$('lnome').select()}else{if(+v===DL.i)return;componi(false);DL.i=+v;monta();if(c)componi(true)}saveDL()};
$('lib').onclick=e=>{const k=e.target.closest('button')?.dataset.k;if(!k)return;LA().w.some(x=>x[0]===k)?togli(k):metti(k)};
$('grid').onclick=e=>{const w=e.target.closest('.w'),k=w?.dataset.k;if(!k)return;const m=e.target.closest('[data-m]')?.dataset.m;
  if(m){const x=LA().w.find(x=>x[0]===k),i=LA().w.indexOf(x);if(m==='x')togli(k);else if(m==='w')scivola(()=>{x[1]=wide.matches?LARG[(LARG.indexOf(x[1])+1)%6]:x[1]<=3?4:2;misura(w,x);adatta()});else ordina(k,i+ +m);saveDL();dirty=true;lento=0;return}
  const s=e.target.closest('[data-seg]');if(s&&e.target.dataset.v){S[s.dataset.seg]=+e.target.dataset.v;save();for(const b of s.children)b.setAttribute('aria-pressed',b===e.target);exhausted=false;dirty=true;return}
  if(e.target.closest('.apri')&&!CO.on){if(k==='foo')S.tf=S.wtf;if(k==='gra')S.gtf=S.wgt;mark();show(RQ[k].v)}};

/* trascinare dal titolo, ridimensionare dall'angolo */
let DG=null;const scPos=()=>wide.matches?$('dash').scrollTop:scrollY,scBy=v=>{if(wide.matches)$('dash').scrollTop+=v;else scrollBy(0,v)};
$('grid').addEventListener('pointerdown',e=>{if(!CO.on||e.button||DG)return;const w=e.target.closest('.w');if(!w)return;const ang=e.target.closest('.ang'),h=ang||e.target.closest('.tt');if(!h||e.target.closest('button'))return;e.preventDefault();
  try{h.setPointerCapture(e.pointerId)}catch{}const r=w.getBoundingClientRect(),x=LA().w.find(x=>x[0]===w.dataset.k);DG={id:e.pointerId,w,h,x:e.clientX,y:e.clientY,px:e.clientX,py:e.clientY,s:scPos(),r,it:x,o:[...x],k:ang?'size':'move',go:false,ref:undefined};
  document.documentElement.classList.add('tira');DG.f=requestAnimationFrame(tiraF)});
let tT=0;function tiraF(t){if(!DG)return;const d=Math.min(40,t-tT);tT=t;if(DG.go&&DG.k==='move'){const a=wide.matches?$('dash').getBoundingClientRect():{top:0,bottom:innerHeight-60},z=70,v=DG.py<a.top+z?-(a.top+z-DG.py):DG.py>a.bottom-z?DG.py-a.bottom+z:0;if(v){const p=scPos();scBy(Math.max(-90,Math.min(90,v))/90*d*.9);if(scPos()!==p)segui()}}DG.f=requestAnimationFrame(tiraF)}
function segui(){const{w,px:x,py:y}=DG,g=$('grid'),mk=$('mark');w.style.translate=`${x-DG.x}px ${y-DG.y+scPos()-DG.s}px`;let b=null,m=1e9;for(const e of g.children){if(e===w)continue;const r=e.getBoundingClientRect(),dx=Math.max(r.left-x,0,x-r.right),dy=Math.max(r.top-y,0,y-r.bottom),q=Math.hypot(dx,dy);if(q<m){m=q;b=[e,r]}}
  if(!b)return;const[e,r]=b,pieno=r.width>g.clientWidth*.9,pre=pieno?y<(r.top+r.bottom)/2:x<(r.left+r.right)/2,ref=pre?e:e.nextElementSibling;DG.ref=ref===w?w.nextElementSibling:ref;const uguale=DG.ref===w.nextElementSibling;mk.hidden=uguale;
  if(!uguale)Object.assign(mk.style,pieno?{left:r.left+'px',width:r.width+'px',height:'4px',top:(pre?r.top-8:r.bottom+4)+'px'}:{top:r.top+'px',height:r.height+'px',width:'4px',left:(pre?r.left-8:r.right+4)+'px'})}
document.addEventListener('pointermove',e=>{if(!DG||e.pointerId!==DG.id)return;DG.px=e.clientX;DG.py=e.clientY;const dx=e.clientX-DG.x,dy=e.clientY-DG.y;if(!DG.go&&Math.hypot(dx,dy)<5)return;
  if(DG.k==='size'){DG.go=true;const g=$('grid'),n=wide.matches?12:2,gap=wide.matches?12:8,c=(g.clientWidth-(n-1)*gap)/n,u=parseFloat(getComputedStyle(g).getPropertyValue('--u')),W=Math.round((DG.r.width+dx+gap)/(c+gap)),H=Math.max(2,Math.min(12,Math.round((DG.r.height+dy+gap)/(u+gap))));
    const w=wide.matches?LARG.reduce((a,v)=>Math.abs(v-W)<Math.abs(a-W)?v:a):W<=1?DG.o[1]<=3?DG.o[1]:2:DG.o[1]>3?DG.o[1]:4;if(w!==DG.it[1]||H!==DG.it[2]){DG.it[1]=w;DG.it[2]=H;misura(DG.w,DG.it);dirty=true;lento=0}return}
  if(!DG.go){DG.go=true;DG.w.classList.add('su')}segui()});
function lascia(e,annulla){if(!DG||e.pointerId!==undefined&&e.pointerId!==DG.id)return;const d=DG;DG=null;cancelAnimationFrame(d.f);document.documentElement.classList.remove('tira');$('mark').hidden=true;
  if(d.k==='size'){if(annulla){d.it[1]=d.o[1];d.it[2]=d.o[2];misura(d.w,d.it)}adatta();saveDL();lento=0;dirty=true;return}
  const L=LA().w,g=$('grid');if(!d.go)return;scivola(()=>{});const A=new Map([...g.children].map(e=>[e,e.getBoundingClientRect()]));d.w.classList.remove('su');d.w.style.translate='';
  if(!annulla&&d.ref!==undefined&&d.ref!==d.w.nextElementSibling){g.moveBefore?g.moveBefore(d.w,d.ref):g.insertBefore(d.w,d.ref);const O=[...g.children].map(e=>e.dataset.k);L.sort((a,b)=>O.indexOf(a[0])-O.indexOf(b[0]));adatta();saveDL();dico(`${RQ[d.w.dataset.k].n}, posizione ${O.indexOf(d.w.dataset.k)+1} di ${O.length}`)}else if(annulla)dico('Spostamento annullato');
  if(!calmo.matches)for(const e of g.children){const a=A.get(e),b=e.getBoundingClientRect(),x=a.left-b.left,y=a.top-b.top;if(Math.abs(x)+Math.abs(y)>2)e.animate({translate:[`${x}px ${y}px`,'0 0'],zIndex:e===d.w?[5,5]:[0,0]},{duration:200,easing:'cubic-bezier(.2,.7,.2,1)'})}}
document.addEventListener('pointerup',e=>lascia(e));document.addEventListener('pointercancel',e=>lascia(e,true));document.addEventListener('keydown',e=>{if(e.key==='Escape'&&DG)lascia({},true)});
wide.addEventListener('change',()=>{monta();styK='';bar2();size()});new ResizeObserver(()=>{if(S.view==='db')adatta();dirty=true;lento=0}).observe($('dash'));

/* aggiorna i riquadri a schermo: quelli con il prezzo spesso, gli altri ogni secondo */
let lento=0;const SVELTI=new Set(['foo','gra','gio','let']);
function cruscotto(t){SES=Core.session(mins,cfg(),now());LEV=levels(SES);panel(SES);const tutti=t-lento>1000;if(tutti)lento=t;momento(tutti);
  for(const[k]of LA().w){const e=EL.get(k);if(!e||!e._v||!tutti&&!SVELTI.has(k))continue;try{RQ[k].run(e)}catch(x){if(!e._x){e._x=1;console.error('riquadro '+k,x)}}}}
