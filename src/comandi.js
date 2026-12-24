/* ---- comandi ---- */
// footprint e candele condividono mani e disegni, ma ognuno ha durata, larghezza, posizione e scala proprie
const V={get cw(){return S.view==='gr'?S.gcw:S.colW},set cw(v){if(S.view==='gr')S.gcw=Math.max(1.6,Math.min(60,v));else S.colW=Math.max(8,Math.min(150,v))}},TF=()=>S.view==='gr'?S.gtf:S.tf;
const VS={fp:{off:0,man:null,sel:null},gr:{off:0,man:null,sel:null}};
const mark=()=>{for(const b of $('tf').children)b.setAttribute('aria-pressed',+b.dataset.v===S.tf);for(const b of $('gtf').children)b.setAttribute('aria-pressed',+b.dataset.v===S.gtf);for(const b of $('src').children)b.setAttribute('aria-pressed',!!+b.dataset.v===S.all)};
$('src').onclick=e=>{const v=e.target.dataset?.v;if(v===undefined)return;S.all=(v==='1')===S.all&&matchMedia('(max-width:480px)').matches?!S.all:v==='1';mark();offText();save();dirty=true};
const clampOff=()=>{const pw=Math.max(0,view.pw||view.W-AX),mn=S.view!=='hm'?-pw/V.cw*.75:0;off=Math.max(mn,Math.min(maxOff(),off));if(RQS)return;if(S.view!=='hm')$('now').hidden=off===0||off<(S.view==='gr'&&PB.casa<0?PB.casa+4:.5)||RP.on;$('au').hidden=!man;dirty=true};
$('tf').onclick=e=>{const v=+e.target.dataset?.v;if(!v)return;off=off*S.tf/v;S.tf=v;sel=null;man=null;exhausted=false;mark();clampOff();save()};
// cambio di durata sulle candele: il momento al bordo destro resta lo stesso
$('gtf').onclick=e=>{const v=+e.target.dataset?.v;if(!v||v===S.gtf)return;if(RP.on&&v<15&&!minutiS(RP.t))return avviso(`Su ${TFN[v]} lo storico parte da gennaio 2021.`);VAI=null;const t=off>1&&view.A?IT(view.A.length-1-off):null;S.gtf=v;sel=null;man=null;mark();save();if(t!==null&&!RP.on){const A=serie(v);if(A.length&&t>A[0][0]){view.A=A;off=A.length-1-Core.lowerT(A,t)}else{off=0;vaiS(t,1,false)}}else if(off>0)off=0;clampOff();if(RP.on)giudica();replayBar();segnaV()};
function zoom(f,ax=1){if(Math.abs(off)<.5)ax=1;const pw=view.W-AX,n=off+(1-ax)*pw/V.cw;V.cw*=f;off=n-(1-ax)*pw/V.cw;exhausted=false;clampOff();save()}
const Z=[8,14,30,48,78,104,140];
$('zi').onclick=()=>zoom(S.view==='gr'?1.35:(Z.find(z=>z>S.colW+1)||150)/S.colW);
$('zo').onclick=()=>zoom(S.view==='gr'?1/1.35:(Z.findLast(z=>z<S.colW-1)||8)/S.colW);
$('now').onclick=()=>{off=0;hoff=0;man=null;hman=false;hC=null;S.view==='hm'?hclamp():clampOff()};
$('au').onclick=()=>{man=null;if(off<0)off=0;clampOff()};
const Py=y=>view.mid+(TOP+view.ph/2-y)/view.rh*view.st;
const pos=e=>{const q=cv.getBoundingClientRect();return[e.clientX-q.left,e.clientY-q.top]};
const manual=()=>man||(man={mid:view.mid,ppd:view.rh/view.st});
// allarga o stringe i prezzi tenendo fermo quello sotto y
function pzoom(f,y=TOP+view.ph/2){const m=manual(),p=m.mid+(TOP+view.ph/2-y)/m.ppd;m.ppd=Math.max(view.ph/500,Math.min(260,m.ppd*f));m.mid=p-(TOP+view.ph/2-y)/m.ppd;exhausted=false;live1()}
const live1=()=>{ffast=true;clampOff()};
// la striscia degli orari in fondo: trascinata verso sinistra allarga le candele, verso destra le stringe, col bordo destro fermo
const sulTempo=(x,y,g=0)=>!!view.Y&&x<view.xa&&y>view.H-FT-g;
const P=new Map();let G=null,glide=null,hov=null,axT=0;   // G: gesto in corso
function pinchOf(){const[a,b]=[...P.values()];return{dx:Math.abs(a[0]-b[0]),dy:Math.abs(a[1]-b[1]),x:(a[0]+b[0])/2,y:(a[1]+b[1])/2}}
cv.onpointerdown=e=>{
  if(!view.Y)return;const[x,y]=pos(e);glide=null;hov=null;curR(null);document.body.classList.remove('dt');$('pb').setAttribute('aria-expanded',false);try{cv.setPointerCapture(e.pointerId)}catch{}
  P.set(e.pointerId,[x,y]);
  if(P.size===2){if(work&&G?.k==='draw')work=null;if(G?.k==='edit')endEdit();const q=pinchOf();G={k:'pinch',q,X:q.dx>q.dy*.45,Y:q.dy>q.dx*.45};return}
  if(P.size>2)return;const r0=e.pointerType==='mouse'?8:20;
  if(tool){G={k:'draw',x,y,n:0};return drawDown(x,y)}
  if(x>view.xa&&y<TOP+view.ph){G={k:'axis',y,n:0};return}
  if(sulTempo(x,y,e.pointerType==='mouse'?0:8)){G={k:'time',x,n:0};return}
  const h=RP.pick?null:grabAt(x,y,r0,e.pointerType==='mouse');if(h){G={k:'edit',n:0,x,y,...h,o:JSON.parse(JSON.stringify(h.d))};dsel=h.d.id;bar2();overlay();return}
  G={k:'pan',x,y,off,mid:view.mid,lock:man?'xy':null,n:0,v:[[e.timeStamp,x,y]]}};
cv.onpointermove=e=>{
  const[x,y]=pos(e);
  if(!P.has(e.pointerId)){if(e.pointerType==='mouse'&&view.Y){hov=x<view.pw&&y>DS&&y<TOP+view.ph?[x,y]:null;if(S.view==='gr')leggiCandela();cv.classList.toggle('ns',x>view.xa&&y<TOP+view.ph);cv.classList.toggle('ew',!tool&&sulTempo(x,y));cv.classList.toggle('hand',!tool&&!!hov&&!!grabAt(x,y,8,true));if(tool&&work)drawMove(x,y);else overlay();curR(hov)}return}
  P.set(e.pointerId,[x,y]);if(!G)return;
  if(G.k==='pinch'){if(P.size<2)return;const q=pinchOf(),o=G.q;off+=(q.x-o.x)/V.cw;if(G.Y||man){const m=manual();m.mid+=(q.y-o.y)/m.ppd}
    if(G.X&&o.dx>20&&q.dx>20)zoom(q.dx/o.dx,q.x/(view.W-AX));if(G.Y&&o.dy>20&&q.dy>20)pzoom(q.dy/o.dy,q.y);G.q=q;return live1()}
  G.n=Math.max(G.n,Math.hypot(x-(G.x??x),y-(G.y??y)));
  if(G.k==='draw')return drawMove(x,y);
  if(G.k==='edit'){if(G.n>4)editMove(x,y);return}
  if(G.k==='axis'){const d=y-G.y;if(Math.abs(d)<2&&!G.go)return;G.go=true;G.y=y;pzoom(Math.exp(-d*.006));return}
  if(G.k==='time'){const d=x-G.x;if(Math.abs(d)<2&&!G.go)return;G.go=true;G.x=x;zoom(Math.exp(-d*.006));ffast=true;return}
  if(G.n<=5)return;const dx=x-G.x,dy=y-G.y;
  if(!G.lock)G.lock=Math.abs(dy)>Math.abs(dx)*.55?'xy':'x';               // una strisciata orizzontale lascia la scala automatica
  if(G.lock==='x'&&Math.abs(dy)>56){G.lock='xy';G.y=y;G.mid=view.mid}
  cv.classList.add('pan');off=G.off+dx/V.cw;if(G.lock==='xy'){const m=manual();m.mid=G.mid+(y-G.y)/m.ppd}
  G.v.push([e.timeStamp,x,y]);if(G.v.length>6)G.v.shift();live1()};
function up(e,cancel){
  cv.classList.remove('pan');const g=G,had=P.delete(e.pointerId);if(!had)return;const[x,y]=pos(e);
  if(P.size){G=null;if(P.size===1&&g?.k==='pinch'){const[a,b]=[...P.values()][0];G={k:'pan',x:a,y:b,off,mid:man?.mid??view.mid,lock:man?'xy':null,n:99,v:[]}}return}
  G=null;dirty=true;if(!g||cancel){if(g?.k==='edit')endEdit();if(g?.k==='draw'){work=null;overlay()}return}
  if(g.k==='draw')return drawUp(x,y,g.n);
  if(g.k==='axis'){if(!g.go){const t=now();if(t-axT<350){man=null;clampOff()}axT=t}return}
  if(g.k==='edit'){endEdit();return}
  if(g.k==='time'){if(g.go)return;const t=now(),due=t-axT<350;axT=t;if(due){axT=0;zoom((S.view==='gr'?12:78)/V.cw);return}if(S.view==='gr')return}
  if(g.k!=='pan'&&g.k!=='time')return;
  if(g.n>5){const a=g.v[0],b=g.v.at(-1);if(e.pointerType!=='mouse'&&a&&b&&b[0]>a[0]&&e.timeStamp-b[0]<60&&!matchMedia('(prefers-reduced-motion:reduce)').matches){const dt=b[0]-a[0];glide={x:(b[1]-a[1])/dt,y:g.lock==='xy'?(b[2]-a[2])/dt:0,t:performance.now()};if(Math.hypot(glide.x,glide.y)<.15)glide=null}return}
  // tocco: prima i disegni, poi le candele
  if(RP.pick&&S.view==='gr'){if(x<view.pw&&view.A)inizia(Math.min(Core.next(slotAt(Tx(x)),S.gtf),now()));return}
  const h=hitAt(x,y,e.pointerType==='mouse'?7:14);if(h){dsel=h.id;bar2();return overlay()}
  if(dsel){desel();return}
  const t=slotAt(Tx(x)),b=x<view.pw&&barAt(t);sel=b&&!intero()?t:null;selRow=Py(y);if(multi()&&e.pointerType!=='mouse'){CUR=sel?{t:sel,p:Py(y),i:S.ri.a}:null;RI.cur=true}}   // a schermo intero il tocco serve ai comandi
cv.onpointerup=e=>up(e);cv.onpointercancel=e=>up(e,true);
cv.onpointerleave=e=>{if(e.pointerType==='mouse'&&hov){hov=null;curR(null);overlay();if(S.view==='gr')leggiCandela()}};
cv.addEventListener('wheel',e=>{const[x,y]=pos(e);if(view.Y&&(e.shiftKey||x>view.xa)&&y<TOP+view.ph){e.preventDefault();pzoom(Math.exp(-(e.deltaY||e.deltaX)*.0018),x>view.xa?undefined:y);return}
  if(Math.abs(e.deltaX)>Math.abs(e.deltaY)){e.preventDefault();off-=e.deltaX/V.cw;live1()}
  else if(e.ctrlKey||wide.matches||sulTempo(x,y)){e.preventDefault();zoom(Math.exp(-e.deltaY*.0018),x/(view.W-AX));ffast=true}},{passive:false});
cv.onkeydown=e=>{const k=e.key;if(k==='Escape'){if(tool)pick(null);else if(dsel)desel();else return;return}if((k==='Delete'||k==='Backspace')&&dsel){e.preventDefault();return del(dsel)}
  if(k===' '&&RP.on&&S.view==='gr'){e.preventDefault();RP.play=!RP.play;return replayBar()}if(RP.on&&S.view==='gr'&&(k==='ArrowRight'||k==='ArrowLeft')){e.preventDefault();RP.play=false;k==='ArrowRight'?avanti():indietro();giudica();return replayBar()}
  if(k==='ArrowLeft')off++;else if(k==='ArrowRight')off--;else if(k==='ArrowUp'||k==='ArrowDown'){const m=manual();m.mid+=(k==='ArrowUp'?1:-1)*24/m.ppd}else if(k==='End'){off=0;man=null}else if(k==='+'||k==='=')return $('zi').click();else if(k==='-')return $('zo').click();else return;e.preventDefault();clampOff()};

