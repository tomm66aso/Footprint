/* ---- scheda degli ordini ---- */
const mark2=()=>{for(const b of $('hw').children)b.setAttribute('aria-pressed',+b.dataset.v===S.hw);for(const b of $('hcs').children)b.setAttribute('aria-pressed',+b.dataset.v===S.hc)};
const CHASH='#chiedi',HASH={db:'#oggi',gr:'#grafico',fp:'#footprint',hm:'#ordini',ma:'#macro',st:'#statistiche'},VHASH={'#setup':'st','#chiedi':'st','#dashboard':'db','#diario':'db'},DAHASH=h=>VHASH[h]||Object.keys(HASH).find(k=>HASH[k]===h),GK=['gr','fp','hm'];
function show(v,keep){const p=S.view;if(VS[p]&&view.Y)VS[p]={off,man,sel};if(tool)pick(null);if(GK.includes(v))S.gk=v;
  S.view=v;document.body.dataset.view=v;if(VS[v])({off,man,sel}=VS[v]);Object.assign(view,{A:null,Y:null,left:0});dsel=null;hov=null;glide=null;RP.play=false;bar2();
  for(const b of $('tabs').querySelectorAll('[data-v]')){const o=b.dataset.v===v||b.dataset.v==='gk'&&GK.includes(v);b.setAttribute('aria-pressed',o);o?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current')}
  for(const b of $('tip').children)b.setAttribute('aria-pressed',b.dataset.v===v);
  if(v==='hm'||GK.includes(v)&&multi()&&S.ri.P.slice(0,nR()).some(p=>p.v==='hm'))ordersOn();if(['db','st','ma'].includes(v))annoApri();if(v==='db'||v==='ma'){mercatiOn();notizieOn()}if(v==='ma'){oggiOn();accendiR('ma')}if(v==='st')statOn(keep&&location.hash===CHASH);if(v==='db')mostraT();if(v==='gr')replayBar();segnaBo();segnaI();domV();size();clampOff();hclamp();save();dirty=true;lento=0;if(GK.includes(v)){sporcaR();testateR()}if(!wide.matches)scrollTo(0,0);
  if(!keep)try{history.replaceState(null,'',HASH[v])}catch{}}
$('tip').onclick=e=>{const v=e.target.closest('button')?.dataset.v;if(v&&v!==S.view)show(v)};
$('tabs').onclick=e=>{const b=e.target.closest('[data-v]')?.dataset.v,v=b==='gk'?S.gk:b;if(v&&v!==S.view&&!(b==='gk'&&GK.includes(S.view)))show(v)};
const hclamp=()=>{const old=Math.min(...[...mins.keys()],now());hoff=Math.max(0,Math.min(Math.max(0,now()-Math.min(old,Hs[0]?.t??old)-S.hw*MIN*.5),hoff));if(S.view==='hm'&&!RQS)$('now').hidden=hoff<S.hw*600&&!hman;if(hoff<S.hw*600)hoff=0;hfast=dirty=true};
$('hw').onclick=e=>{const v=+e.target.dataset?.v;if(v){S.hw=v;hsc=null;exhausted=false;mark2();hclamp();save()}};
$('hcs').onclick=e=>{const v=e.target.dataset?.v;if(v!==undefined){S.hc=+v;hsc=null;mark2();hfast=dirty=true;save()}};
const HRS=[5,10,20,40];if(!(S.hr>=4&&S.hr<=40&&S.hr%1===0))S.hr=10;if(!(S.hw>=2&&S.hw<=720))S.hw=5;
const hzoom=d=>{const v=d>0?HRS.find(h=>h>S.hr):HRS.findLast(h=>h<S.hr);if(!v)return;S.hr=v;hC=null;hsc=null;hfast=dirty=true;save()};
$('hr').onclick=e=>{const v=+e.target.dataset?.v;if(v)hzoom(v)};
const full=on=>{if(on&&RP.pick){RP.pick=false;cv.classList.remove('pick');replayBar()}document.body.classList.toggle('full',on);$('fs').setAttribute('aria-pressed',on);$('fs').setAttribute('aria-label',on?'Esci da schermo intero':'Schermo intero');size();sveglia();if(on)entra()};
$('fs').onclick=()=>{const on=!document.body.classList.contains('full');full(on);try{on?document.documentElement.requestFullscreen?.()?.catch(()=>{}):document.fullscreenElement&&document.exitFullscreen()}catch{}};
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)full(false)});
// tempo e prezzi della heatmap: si allargano dagli assi, con la rotella o con due dita. Il bordo destro resta fermo
const htempo=v=>{S.hw=Math.max(2,Math.min(720,v));exhausted=false;mark2();hclamp();save()},hprezzi=v=>{const r=Math.max(4,Math.min(40,Math.round(v)));if(r!==S.hr){S.hr=r;hfast=dirty=true;save()}};
let hp=null,hq=null,hT=0;const HP=new Map(),hxy=e=>{const q=hv.getBoundingClientRect();return[e.clientX-q.left,e.clientY-q.top]},hzona=(x,y,g=0)=>!hg.pw?null:x<hg.xa&&y>hg.ya-g?'t':x>hg.xa&&y<hg.ph?'p':null;
const hpinch=()=>{const[a,b]=[...HP.values()];return[Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1])]};
hv.onpointerdown=e=>{const[x,y]=hxy(e);try{hv.setPointerCapture(e.pointerId)}catch{}HP.set(e.pointerId,[x,y]);if(HP.size===2){const[a,b]=hpinch();hp=null;hq={a,b,w:S.hw,r:S.hr,x:a>b*.45,y:b>a*.45};return}
  hp=[e.clientX,e.clientY,0,hoff,hC,null];hp.z=hzona(x,y,e.pointerType==='mouse'?0:8);hp.w=S.hw;hp.r=S.hr};
const hat=e=>{const q=hv.getBoundingClientRect(),x=e.clientX-q.left,y=e.clientY-q.top;return hg.pw&&x<hg.pw&&y<hg.ph?{t:hg.T0+x/hg.pw*hg.ms,p:hC+(hg.ph/2-y)/(hg.ph/2)*hg.R}:null};
hv.onpointermove=e=>{const[x,y]=hxy(e);if(!HP.has(e.pointerId)){if(e.pointerType==='mouse'){const z=hzona(x,y);hv.classList.toggle('ew',z==='t');hv.classList.toggle('ns',z==='p');hsel=hat(e);hfast=dirty=true;if(multi()){CUR=hsel&&{...hsel,i:S.ri.a};RI.cur=true}}return}
  HP.set(e.pointerId,[x,y]);if(hq){if(HP.size<2)return;const[a,b]=hpinch();if(hq.x&&hq.a>20&&a>20)htempo(hq.w*hq.a/a);if(hq.y&&hq.b>20&&b>20)hprezzi(hq.r*hq.b/b);return}if(!hp)return;
  const dx=e.clientX-hp[0],dy=e.clientY-hp[1];hp[2]=Math.max(hp[2],Math.hypot(dx,dy));if(hp.z){if(hp[2]>2)hp.z==='t'?htempo(hp.w*Math.exp(dx*.006)):hprezzi(hp.r*Math.exp(dy*.006));return}
  if(hp[2]>5&&hg.pw){hp[5]??=hman||Math.abs(dy)>Math.abs(dx)*.55;hoff=hp[3]+dx/hg.pw*hg.ms;if(hp[5]&&hp[4]!==null){hman=true;hC=hp[4]+dy/hg.ph*2*hg.R}hclamp()}};
const hsu=(e,via)=>{HP.delete(e.pointerId);if(hq){if(!HP.size)hq=null;hp=null;return}if(!via&&hp&&hg.pw){if(hp.z){hsc=null;if(hp[2]<=2){const t=now();if(t-hT<350){hp.z==='t'?htempo(5):(hman=false,hC=null,hprezzi(10));hT=0}else hT=t}}else if(hp[2]<=5){hsel=hat(e);hfast=dirty=true}}hp=null};
hv.onpointerup=e=>hsu(e);
hv.onpointerleave=e=>{if(e.pointerType==='mouse'&&!hp){hsel=null;if(multi()){CUR=null;RI.cur=true}hfast=dirty=true}};
hv.onpointercancel=e=>hsu(e,true);
hv.addEventListener('wheel',e=>{if(!hg.pw)return;const[x,y]=hxy(e),z=hzona(x,y);if(Math.abs(e.deltaX)>Math.abs(e.deltaY)){e.preventDefault();hoff-=e.deltaX/hg.pw*hg.ms;return hclamp()}
  if(z==='p'||e.shiftKey){e.preventDefault();hR=Math.max(4,Math.min(40,(Math.round(hR)===S.hr?hR:S.hr)*Math.exp(e.deltaY*.0018)));return hprezzi(hR)}if(z==='t'||e.ctrlKey||wide.matches){e.preventDefault();htempo(S.hw*Math.exp(e.deltaY*.0018))}},{passive:false});let hR=10;
hv.onkeydown=e=>{const k=e.key;if(k==='ArrowLeft')hoff+=S.hw*MIN*.2;else if(k==='ArrowRight')hoff-=S.hw*MIN*.2;else if(k==='End')hoff=0;else if(k==='+')hzoom(-1);else if(k==='-')hzoom(1);else return;e.preventDefault();hclamp()};
addEventListener('hashchange',()=>{const v=DAHASH(location.hash);if(v)vaiV(v)});
// da un indirizzo: con più riquadri aperti si va su quello che mostra già quel tipo di grafico
function vaiV(v){const i=GK.includes(v)&&multi()?S.ri.P.findIndex((p,j)=>j<nR()&&p.v===v):-1;if(i>=0&&S.ri.P[S.ri.a].v!==v){if(!GK.includes(S.view))show(S.gk,1);attiva(i)}else show(v,1)}
