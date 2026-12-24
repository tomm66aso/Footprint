/* ---- scheda degli ordini ---- */
const mark2=()=>{for(const b of $('hw').children)b.setAttribute('aria-pressed',+b.dataset.v===S.hw);for(const b of $('hcs').children)b.setAttribute('aria-pressed',+b.dataset.v===S.hc)};
const CHASH='#chiedi',HASH={db:'#oggi',gr:'#grafico',fp:'#footprint',hm:'#ordini',ma:'#macro',st:'#setup',di:'#diario'},DAHASH=h=>h===CHASH?(S.stv=2,'st'):h==='#dashboard'?'db':Object.keys(HASH).find(k=>HASH[k]===h),GK=['gr','fp','hm'];
function show(v,keep){const p=S.view;if(VS[p]&&view.Y)VS[p]={off,man,sel};if(tool)pick(null);if(GK.includes(v))S.gk=v;
  S.view=v;document.body.dataset.view=v;if(VS[v])({off,man,sel}=VS[v]);Object.assign(view,{A:null,Y:null,left:0});dsel=null;hov=null;glide=null;RP.play=false;bar2();
  for(const b of $('tabs').querySelectorAll('[data-v]')){const o=b.dataset.v===v||b.dataset.v==='gk'&&GK.includes(v);b.setAttribute('aria-pressed',o);o?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current')}
  for(const b of $('tip').children)b.setAttribute('aria-pressed',b.dataset.v===v);
  if(v==='hm')ordersOn();if(['db','di','st','ma'].includes(v))annoApri();if(v==='db'||v==='ma'){mercatiOn();notizieOn()}if(v==='ma'){oggiOn();accendiR('ma')}if(v==='st'){if(location.hash==='#setup'&&keep&&S.stv===2)S.stv=0;stv();casiV()}if(v==='gr')replayBar();domV();size();clampOff();hclamp();save();dirty=true;lento=0;if(!wide.matches)scrollTo(0,0);
  if(!keep)try{history.replaceState(null,'',v==='st'&&S.stv===2?CHASH:HASH[v])}catch{}}
// Setup ha due facce: i casi passati e la giornata in numeri
function stv(){document.body.dataset.stv=S.stv;for(const b of $('stv').children)b.setAttribute('aria-pressed',+b.dataset.v===S.stv);if(S.stv===1){oggiOn();accendiR('num')}if(S.stv===2)chiediOn();lento=0;dirty=true}
$('stv').onclick=e=>{const v=e.target.dataset?.v;if(v===undefined)return;S.stv=+v;save();stv();if(!S.stv)casiV();try{history.replaceState(null,'',S.stv===2?CHASH:HASH.st)}catch{}};
$('tip').onclick=e=>{const v=e.target.closest('button')?.dataset.v;if(v&&v!==S.view)show(v)};
$('tabs').onclick=e=>{const b=e.target.closest('[data-v]')?.dataset.v,v=b==='gk'?S.gk:b;if(v&&v!==S.view&&!(b==='gk'&&GK.includes(S.view)))show(v)};
const hclamp=()=>{const old=Math.min(...[...mins.keys()],now());hoff=Math.max(0,Math.min(Math.max(0,now()-Math.min(old,Hs[0]?.t??old)-S.hw*MIN*.5),hoff));if(S.view==='hm')$('now').hidden=hoff<S.hw*600&&!hman;if(hoff<S.hw*600)hoff=0;hfast=dirty=true};
$('hw').onclick=e=>{const v=+e.target.dataset?.v;if(v){S.hw=v;hsc=null;exhausted=false;mark2();hclamp();save()}};
$('hcs').onclick=e=>{const v=e.target.dataset?.v;if(v!==undefined){S.hc=+v;hsc=null;mark2();hfast=dirty=true;save()}};
const HRS=[5,10,20,40];if(!HRS.includes(S.hr))S.hr=10;if(!SLICE[S.hw])S.hw=5;
const hzoom=d=>{const v=HRS[Math.max(0,Math.min(3,HRS.indexOf(S.hr)+d))];if(v===S.hr)return;S.hr=v;hC=null;hsc=null;hfast=dirty=true;save()};
$('hr').onclick=e=>{const v=+e.target.dataset?.v;if(v)hzoom(v)};
const full=on=>{if(on&&RP.pick){RP.pick=false;cv.classList.remove('pick');replayBar()}document.body.classList.toggle('full',on);$('fs').setAttribute('aria-pressed',on);$('fs').setAttribute('aria-label',on?'Esci da schermo intero':'Schermo intero');size();sveglia();if(on)entra()};
$('fs').onclick=()=>{const on=!document.body.classList.contains('full');full(on);try{on?document.documentElement.requestFullscreen?.()?.catch(()=>{}):document.fullscreenElement&&document.exitFullscreen()}catch{}};
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)full(false)});
let hp=null;
hv.onpointerdown=e=>{hp=[e.clientX,e.clientY,0,hoff,hC,null];try{hv.setPointerCapture(e.pointerId)}catch{}};
const hat=e=>{const q=hv.getBoundingClientRect(),x=e.clientX-q.left,y=e.clientY-q.top;return hg.pw&&x<hg.pw&&y<hg.ph?{t:hg.T0+x/hg.pw*hg.ms,p:hC+(hg.ph/2-y)/(hg.ph/2)*hg.R}:null};
hv.onpointermove=e=>{if(!hp){if(e.pointerType==='mouse'){hsel=hat(e);hfast=dirty=true}return}const dx=e.clientX-hp[0];hp[2]=Math.max(hp[2],Math.hypot(dx,e.clientY-hp[1]));if(hp[2]>5&&hg.pw){const dy=e.clientY-hp[1];hp[5]??=hman||Math.abs(dy)>Math.abs(dx)*.55;hoff=hp[3]+dx/hg.pw*hg.ms;if(hp[5]&&hp[4]!==null){hman=true;hC=hp[4]+dy/hg.ph*2*hg.R}hclamp()}};
hv.onpointerup=e=>{if(hp&&hp[2]<=5&&hg.pw){hsel=hat(e);hfast=dirty=true}hp=null};
hv.onpointerleave=e=>{if(e.pointerType==='mouse'&&!hp){hsel=null;hfast=dirty=true}};
hv.onpointercancel=()=>{hp=null};
hv.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY)&&hg.pw){e.preventDefault();hoff-=e.deltaX/hg.pw*hg.ms;hclamp()}},{passive:false});
hv.onkeydown=e=>{const k=e.key;if(k==='ArrowLeft')hoff+=S.hw*MIN*.2;else if(k==='ArrowRight')hoff-=S.hw*MIN*.2;else if(k==='End')hoff=0;else if(k==='+')hzoom(-1);else if(k==='-')hzoom(1);else return;e.preventDefault();hclamp()};
addEventListener('hashchange',()=>{const v=DAHASH(location.hash);if(v)show(v,1)});
