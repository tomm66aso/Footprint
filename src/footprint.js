/* ---- grafico ---- */
// una candela del footprint: stoppino a sinistra, vendite e acquisti a ogni prezzo, POC bordato
function celle(g,b,f,x,cw,Y,st,rh,mx,mode,top,bot,tutti){
  const cxl=x+8,w=(cw-11)/2,P=Core.poc(f),I=Core.imbalances(f);g.fillStyle=b.c>=b.o?C.buy:C.sell;
  g.fillRect(x+3,Y(b.h),1,Math.max(1,Y(b.l)-Y(b.h)));g.fillRect(x+2,Math.min(Y(b.o),Y(b.c)),3,Math.max(1.5,Math.abs(Y(b.o)-Y(b.c))));
  for(const[r,c]of f){const y=Y((r+1)*st),h=Math.max(1,rh-1),im=I.get(r)||0;if(y>bot||y+h<top)continue;
    g.fillStyle=C.bg;g.fillRect(cxl,y,cw-10,h);
    g.fillStyle=im&1?C.sellF:`rgba(${C.sellA},${(.07+.38*Math.sqrt(c[0]/mx)).toFixed(3)})`;g.fillRect(cxl,y,w,h);
    g.fillStyle=im&2?C.buyF:`rgba(${C.buyA},${(.07+.38*Math.sqrt(c[1]/mx)).toFixed(3)})`;g.fillRect(cxl+w+1,y,w,h);
    if(mode===2&&rh>=11){const fs=Math.min(13,Math.max(10.5,rh-3)),all=tutti||r===P;g.textBaseline='middle';
      if(all||im&1||c[0]>=mx*.4){g.fillStyle=im&1?'#fff':C.ink;g.textAlign='right';g.font=`${im&1?700:500} ${fs}px ${F}`;g.fillText(vol(c[0]),cxl+w-4,y+h/2+.5)}
      if(all||im&2||c[1]>=mx*.4){g.fillStyle=im&2?'#fff':C.ink;g.textAlign='left';g.font=`${im&2?700:500} ${fs}px ${F}`;g.fillText(vol(c[1]),cxl+w+5,y+h/2+.5)}}}
  if(P!==null){g.strokeStyle=C.ink;g.lineWidth=1.5;g.strokeRect(cxl+.5,Y((P+1)*st)+.5,cw-11,Math.max(1,rh-2))}}
const piede=(g,x,y,w,h,d,v)=>{const q=v?Math.min(1,Math.abs(d/v)*4):0;g.fillStyle=C.bg;g.fillRect(x,y,w,h);g.fillStyle=`rgba(${d>=0?C.buyFA:C.sellFA},${.25+.75*q})`;g.fillRect(x,y,w,h);g.fillStyle=C===TH.scuro||q>.8?'#fff':C.ink};
const cv=$('cv');let cx=cv.getContext('2d');
let view={left:0,W:0,H:0};
let AX=58,VP=0;let FT=58;const DS=0,TOP=12,STEPS=[1,2,5,10,20,50,100,200];
const shift=()=>S.use&&S.off!==null?S.off:0;
const px=(p,d=2)=>(p+shift()).toFixed(d);
const vol=v=>{v=Math.abs(v);return v>=10000?Math.round(v/1000)+'k':v>=1000?(v/1000).toFixed(1)+'k':v>=9.95||v<.05?String(Math.round(v)):v.toFixed(1)};
const sgn=v=>(v>=0?'+':'−')+vol(v);
const pct=x=>{const n=Math.round(Math.abs(x)*100);return n?(x>0?'+':'−')+n+'%':'0%'};
const lastSlot=()=>Math.floor(now()/(S.tf*MIN))*S.tf*MIN;
const maxOff=()=>{if(S.view==='gr')return Math.max(0,(view.A?.length||0)-3);let f=Infinity;for(const[t,m]of mins)if(m.o!==undefined&&t<f)f=t;return f===Infinity?0:Math.max(0,(lastSlot()-f)/(S.tf*MIN)-2)};
const complete=b=>(b.t>=cover||hist==='err'&&b.t+S.tf*MIN>cover)&&!gaps.some(g=>g.t0<b.t+S.tf*MIN&&g.t1>=b.t);

const hv=$('hv'),ov=$('ov');let hx=hv.getContext('2d'),ox=ov.getContext('2d');
let DPR0=0;   // densità forzata, solo mentre si scatta una foto
function size(){if(!GK.includes(S.view))return;const r=$('wrap').getBoundingClientRect(),d=DPR0||Math.min(3,devicePixelRatio||1);
  view.W=r.width;view.H=r.height;cv.width=Math.round(r.width*d);cv.height=Math.round(r.height*d);cx.setTransform(d,0,0,d,0,0);hv.width=cv.width;hv.height=cv.height;hx.setTransform(d,0,0,d,0,0);ov.width=cv.width;ov.height=cv.height;ox.setTransform(d,0,0,d,0,0);dirty=true}

const minStep=tf=>tf===1?2:tf<=5?5:tf<=30?10:20;
function draw(){FT=58;
  const{W,H}=view;cx.font=`700 13px ${F}`;VP=S.vp?W>640?84:W>360||!multi()?36:0:0;AX=VP+Math.max(58,last===null?0:Math.ceil(cx.measureText(px(last)).width)+10);
  const CV=S.cv&&!(multi()&&H<300)?48:0,pw=W-AX,xa=pw+VP,ph=H-FT-TOP-CV,tfm=S.tf*MIN,cw=S.colW,mode=cw>=66?2:cw>=26?1:0;
  cx.fillStyle=C.bg;cx.fillRect(0,0,W,H);
  const L=lastSlot(),X0=t=>pw-((L-t)/tfm-off+1)*cw;   // bordo sinistro della candela
  const n0=Math.max(0,Math.floor(off)),n1=Math.ceil(off+pw/cw);
  const bars=[];for(let n=n0;n<=n1;n++){const b=Core.bar(mins,L-n*tfm,S.tf,false,0,S.all);if(b)bars.push(b)}
  view.left=L-n1*tfm;
  if(!bars.length)return;
  if(!RQS&&!$('msg').hidden)$('msg').hidden=true;
  let hi=-Infinity,lo=Infinity;for(const b of bars){hi=Math.max(hi,b.h);lo=Math.min(lo,b.l)}
  const ses=Core.session(mins,cfg(),now());
  if(!mode&&ses.hi!==null&&view.left<ses.lE){hi=Math.max(hi,ses.hi);lo=Math.min(lo,ses.lo)}
  // passo dei prezzi: il più fine che lascia righe leggibili. man: scala scelta a mano, in pixel per dollaro
  let st,rh,mid;const rh0=mode===2?13:7,need=s=>Math.floor(hi*10/s+1e-6)-Math.floor(lo*10/s+1e-6)+3,fit=ph/rh0;
  if(man)step=S.stp||STEPS.find(k=>k>=minStep(S.tf)&&k/10*man.ppd>=rh0)||200;else if(S.stp)step=S.stp;else{const m0=minStep(S.tf),A=STEPS.filter(s=>s>=m0),pick=f=>A.find(s=>need(s)<=f)||200;
    const finer=pick(fit*.85);if(step<m0||need(step)>fit)step=pick(fit);else if(finer<step)step=finer}
  st=step/10;if(man){rh=st*man.ppd;mid=man.mid}else{rh=Math.min(28,ph/need(step));mid=(hi+lo)/2}const Y=p=>TOP+ph/2-(p-mid)/st*rh;

  // griglia e asse prezzi
  cx.font=`12px ${F}`;cx.textBaseline='middle';cx.textAlign='left';
  const every=Math.max(1,Math.ceil(22/rh)),r0=Math.floor((mid-ph/2/rh*st)/st),r1=Math.ceil((mid+ph/2/rh*st)/st);
  cx.lineWidth=1;
  for(let r=r0;r<=r1;r++)if(r%every===0){const y=Y((r+(mode?.5:0))*st);if(y<TOP+4||y>TOP+ph-4)continue;
    cx.fillStyle=C.grid;cx.fillRect(0,Math.round(y),pw,1);if(last!==null&&Math.abs(y-Y(last))<15||S.lv&&lvV.y&&(Math.abs(y-Y(lvV.y.hi))<14||Math.abs(y-Y(lvV.y.lo))<14))continue;cx.fillStyle=C.mute;cx.fillText(px(r*st,st<1||shift()?1:0),xa+7,y)}

  volProfile(pw,ph,Y,st,rh);
  cx.save();cx.beginPath();cx.rect(0,DS,pw,H-DS);cx.clip();cx.save();cx.beginPath();cx.rect(0,DS,pw,TOP+ph-DS+1);cx.clip();   // le candele non escono dalla loro zona
  // range asiatico
  if(ses.hi!==null){const a=X0(ses.aS),z=X0(Math.min(ses.aE,L+tfm));
    cx.fillStyle=ia(.07);cx.fillRect(a,Y(ses.hi),z-a,Y(ses.lo)-Y(ses.hi))}

  if(last!==null){const y=Y(last);cx.strokeStyle=ia(.75);cx.lineWidth=1;cx.setLineDash([3,4]);cx.beginPath();cx.moveTo(0,y);cx.lineTo(pw,y);cx.stroke();cx.setLineDash([])}

  // scala dei colori comune alle candele visibili
  let mx=1;const F2=[];
  for(const b of bars){const x=X0(b.t),ok=mode&&complete(b);let f=null;
    if(ok){f=cellsOf(b.t).rows;if(f.size)for(const c of f.values())mx=Math.max(mx,c[0],c[1]);else f=null}
    F2.push([b,x,f])}
  for(const[b,x,f]of F2){
    const col=b.c>=b.o?C.buy:C.sell;
    if(sel===b.t){cx.fillStyle=ia(.09);cx.fillRect(x,DS,cw,H-DS)}
    if(f){ // footprint
      const cxl=x+8;celle(cx,b,f,x,cw,Y,st,rh,mx,mode,DS,TOP+ph,S.num);
      const A=S.ab?abs(b.t):0;if(A){cx.fillStyle=C.ans;cx.fillRect(cxl,A>0?Y(b.h)-9:Y(b.l)+6,cw-11,4)}
    }else{ // candela semplice
      const w=Math.min(mode?14:cw-3,Math.max(2,cw-3)),m=x+cw/2;
      cx.fillStyle=col;cx.fillRect(Math.round(m),Y(b.h),1,Math.max(1,Y(b.l)-Y(b.h)));
      const y0=Math.min(Y(b.o),Y(b.c)),hh=Math.max(1.5,Math.abs(Y(b.o)-Y(b.c)));
      cx.fillRect(m-w/2,y0,w,hh)
    }
  }
  cx.restore();
  for(const[b,x]of F2){ // piede: delta, volume, orario
    const fy=H-FT;
    if(mode){piede(cx,x+1,fy+4,cw-2,18,b.d,b.v);
      cx.textAlign='center';cx.font=`600 ${cw<40?11:13}px ${F}`;cx.fillText(cw<34?(b.d>=0?'+':'−'):sgn(b.d),x+cw/2,fy+13.5);
      if(cw>=40){const q=cw>=66?rel(b.t,S.all?Core.bar(mins,b.t,S.tf):b):null,a=vol(b.v),z=q===null?'':' '+fmtX(q);cx.font=`12px ${F}`;const wa=cx.measureText(a).width;cx.font=`${q>=2?700:400} 12px ${F}`;const wz=cx.measureText(z).width,x0=x+(cw-wa-wz)/2;
        cx.textAlign='left';cx.font=`12px ${F}`;cx.fillStyle=C.mute;cx.fillText(a,x0,fy+31);cx.font=`${q>=2?700:400} 12px ${F}`;cx.fillStyle=q>=2?C.ink:C.mute;cx.fillText(z,x0+wa,fy+31);cx.textAlign='center'}}
    else{const q=Math.min(1,Math.abs(b.d)/Math.max(1,b.v)*4)*13;cx.fillStyle=b.d>=0?C.buy:C.sell;cx.fillRect(x+1,b.d>=0?fy+20-q:fy+20,Math.max(1,cw-2),Math.max(1,q))}
    const k=Math.max(1,Math.ceil(44/cw)),slot=Math.round((b.t+Core.off(b.t))/tfm);
    if(slot%k===0){cx.textAlign='center';cx.fillStyle=C.mute;cx.font=`12px ${F}`;cx.fillText(hm(b.t),x+cw/2,H-9)}
  }

  // uscite di dati USA
  for(const n of groups(view.left,L+tfm)){const x=Math.round(X0(Math.floor(n.t/tfm)*tfm)+1),t=n.L.map(e=>e.s).join(', ');cx.fillStyle=C.ink;for(let y=TOP-6;y<TOP+ph;y+=7)cx.fillRect(x-1,y,1.5,4);
    cx.font=`600 12px ${F}`;cx.textAlign='left';const w=cx.measureText(t).width+10,lx=Math.min(pw-w,x);cx.fillStyle=C.chip;cx.fillRect(lx,TOP-9,w,16);cx.fillStyle=C.ink;cx.fillText(t,lx+5,TOP-.5)}
  // da dove i dati comprendono anche gli altri exchange
  if(S.all){const on=X.filter(x=>x.start);if(on.length){const t=Math.ceil(Math.max(...on.map(x=>x.start))/tfm)*tfm,x=X0(t);
    if(x>4&&x<pw-20&&t<=L){cx.fillStyle=C.mute;for(let y=TOP;y<TOP+ph;y+=7)cx.fillRect(Math.round(x),y,1,3);
      cx.font=`12px ${F}`;cx.textAlign='left';const w=cx.measureText('da qui tutti').width+10,lx=Math.min(pw-w,x);cx.fillStyle=C.line;cx.fillRect(lx,TOP-8,w,17);cx.fillStyle=C.ink;cx.fillText('da qui tutti',lx+5,TOP+1)}}}

  // POC della notte e livelli di ieri
  const lev=levels(ses);lvS=ses.hi===null?null:ses;
  if(S.lv){
    if(lev.poc!==null){const y=Y(lev.poc),x0=Math.max(0,X0(ses.aS)),x1=Math.min(pw,X0(ses.lE)),t=`POC notte ${px(lev.poc,1)}`;
      if(y>TOP&&y<TOP+ph&&x1>0&&x0<pw){cx.fillStyle=C.ink;for(let x=x0;x<x1;x+=9)cx.fillRect(x,Math.round(y),5,1.5);
        cx.font=`600 12px ${F}`;cx.textAlign='left';const w=cx.measureText(t).width+10,lx=Math.max(2,x0+2);cx.fillStyle=C.chip;cx.fillRect(lx,y-8,w,16);cx.fillStyle=C.ink;cx.fillText(t,lx+5,y+.5)}}
    if(lev.y)for(const p of[lev.y.hi,lev.y.lo]){const y=Y(p);if(y>TOP&&y<TOP+ph){cx.fillStyle=C.mute;cx.fillRect(0,Math.round(y),pw,1)}}}

  // livelli asiatici
  if(ses.hi!==null)for(const[p,name]of[[ses.hi,'Asia max'],[ses.lo,'Asia min']]){
    const y=Y(p),x0=Math.max(0,X0(ses.aS)),x1=Math.min(pw,X0(ses.lE)),txt=`${name} ${px(p)}`;
    if(x0>=pw||x1<=0)continue;
    // se sono fuori vista entrambi dallo stesso lato, basta il più vicino
    if(name==='Asia max'?Y(ses.lo)<TOP+16:Y(ses.hi)>TOP+ph-16)continue;
    cx.font=`600 12px ${F}`;cx.textAlign='left';
    const out=y<TOP-2?'▲ ':y>TOP+ph+2?'▼ ':'',w=cx.measureText(out+txt).width+10;
    const ly=out==='▲ '?TOP+7:out?TOP+ph-7:y;
    if(!out){cx.fillStyle=C.ink;cx.fillRect(x0,Math.round(y)-.5,x1-x0,1.5)}
    const lx=Math.max(2,x0+2);cx.fillStyle=C.ink;cx.fillRect(lx,ly-8,w,16);cx.fillStyle=C.bg;cx.fillText(out+txt,lx+5,ly+.5)}

  // etichette delle rotture, sulla candela in cui si decidono
  const used=[];for(const e of ses.events){const t=Math.floor((e.end-1)/tfm)*tfm,x=X0(t);if(x+cw<0||x>pw)continue;
    const txt=(e.dir>0?'▲ ':'▼ ')+e.kind[0].toUpperCase()+e.kind.slice(1);cx.font=`700 12px ${F}`;
    const w=cx.measureText(txt).width+12,lx=Math.min(pw-w-2,Math.max(2,x-w-2));let y=Y(e.ext)-(e.dir>0?16:-16);
    for(let i=0;i<8&&used.some(u=>Math.abs(u[1]-y)<23&&lx<u[0]+u[2]&&u[0]<lx+w);i++)y-=e.dir*24;
    y=Math.min(TOP+ph-12,Math.max(TOP+12,y));used.push([lx,y,w]);
    const k=e.kind;cx.fillStyle=k==='confermata'?(e.dir>0?C.buyF:C.sellF):k==='assorbita'?C.ans:C.chip;
    cx.fillRect(lx,y-10,w,20);cx.strokeStyle=C.bg;cx.lineWidth=2;cx.strokeRect(lx-1,y-11,w+2,22);
    cx.fillStyle=k==='assorbita'?C.ansInk:k==='confermata'?'#fff':C.ink;cx.textAlign='left';cx.fillText(txt,lx+6,y+.5)}
  // liquidazioni: rombo al prezzo del momento, blu se uno short ha dovuto comprare, rosso se un long ha dovuto vendere
  if(S.lq)for(const b of bars){const x=X0(b.t)+(mode?4:cw/2);for(let m=b.t;m<b.t+tfm;m+=MIN)for(const q of mins.get(m)?.lq||[]){if(q.q<1)continue;
      const y=Math.max(TOP+4,Math.min(TOP+ph-4,Y(Math.max(b.l,Math.min(b.h,q.p))))),z=Math.min(8,3.5+Math.sqrt(q.q)*.6);
      cx.beginPath();cx.moveTo(x,y-z);cx.lineTo(x+z,y);cx.lineTo(x,y+z);cx.lineTo(x-z,y);cx.closePath();cx.fillStyle=q.buy?C.buy:C.sell;cx.fill();cx.strokeStyle=C.ink;cx.lineWidth=1.5;cx.stroke()}}
  // delta cumulativo
  if(CV){const y0=H-FT-CV,M=Core.cvd(mins,Math.min(...[...mins.keys()]),L+tfm,cfg().aS),P=[];
    for(const b of [...bars].reverse()){let v=null;for(let m=b.t+tfm-MIN;m>=b.t;m-=MIN)if(mins.get(m)?.v!==undefined){v=M.get(m);break}
      const a=Core.at(Core.localDay(b.t),cfg().aS);if(v!==null)P.push([X0(b.t)+cw/2,v,b.t<=a&&a<b.t+tfm])}
    if(P.length){let a=Math.min(...P.map(q=>q[1])),z=Math.max(...P.map(q=>q[1]));const pd=Math.max(1,(z-a)*.12);a-=pd;z+=pd;const y=v=>y0+5+(CV-9)*(1-(v-a)/(z-a));
      cx.fillStyle=C.line;cx.fillRect(0,y0,pw,1);if(a<0&&z>0){cx.fillStyle=C.chip;cx.fillRect(0,Math.round(y(0)),pw,1)}
      cx.strokeStyle=C.ink;cx.lineWidth=2;cx.lineJoin='round';cx.beginPath();P.forEach((q,i)=>i&&!q[2]?cx.lineTo(q[0],y(q[1])):cx.moveTo(q[0],y(q[1])));cx.stroke();
      const e=P.at(-1);cx.fillStyle=C.ink;cx.beginPath();cx.arc(e[0],y(e[1]),3.5,0,7);cx.fill();
      const t=`Delta cumulativo dalle ${S.aS}`;cx.font=`12px ${F}`;cx.textAlign='left';const w=cx.measureText(t).width;cx.fillStyle=ba(.8);const cy=y(P.find(q=>q[0]>0)?.[1]??0)<y0+CV/2?y0+CV-9:y0+11;cx.fillRect(2,cy-8,w+8,15);cx.fillStyle=C.mute;cx.fillText(t,6,cy);
      view.cv=[sgn(e[1]),y(e[1])]}}
  cx.restore();
  if(CV&&view.cv){cx.font=`600 12px ${F}`;cx.textAlign='left';cx.fillStyle=C.ink;cx.fillText(view.cv[0],pw+7,Math.max(H-FT-CV+9,Math.min(H-FT-7,view.cv[1])))}
  if(S.lv&&lev.y)for(const[p,t]of[[lev.y.hi,'max'],[lev.y.lo,'min']]){const y=Y(p);if(y>TOP&&y<TOP+ph&&(last===null||Math.abs(y-Y(last))>17)){
      cx.fillStyle=C.line;cx.fillRect(xa,y-8,AX-VP,16);cx.fillStyle=C.ink;cx.font=`600 12px ${F}`;cx.textAlign='left';cx.fillText(`${ieriN(lev.y)} ${t}`,xa+5,y+.5)}}

  // prezzo attuale
  if(last!==null){const y=Y(last);if(y>TOP&&y<TOP+ph){cx.fillStyle=C.ink;cx.fillRect(xa,y-9,AX-VP,18);cx.fillStyle=C.bg;cx.font=`700 13px ${F}`;cx.textAlign='left';cx.fillText(px(last),xa+4,y+.5)}}
  {cx.fillStyle=C.mute;cx.font=`12px ${F}`;cx.textAlign='left';cx.fillText('Delta',pw+7,H-FT+(mode?13.5:20));if(mode&&cw>=40)cx.fillText('Volume',pw+7,H-FT+31)}
  Object.assign(view,{Y,pw,xa,cw,tfm,L,A:null});
  view.Y=Y;view.st=st;view.mid=mid;view.rh=rh;view.ph=ph;
  overlay();
  if(!RQS&&(!ffast||now()-panT>400)){panT=now();panel(ses);who();dietro();ladder(ses,lev);reading();drList()}}
let man=null,ffast=false,panT=0;
// righe di una candela chiusa e completa: non cambiano più, si calcolano una volta sola
const CB=new Map();function cellsOf(t){const k=t+'|'+S.tf+'|'+step+'|'+S.all;let b=CB.get(k);if(b)return b;b=Core.bar(mins,t,S.tf,true,step,S.all);
  if(t+S.tf*MIN<now()-15000){if(CB.size>400)CB.clear();CB.set(k,b)}return b}

// volume per prezzo della giornata, nella colonna tra il grafico e la scala
const PR={};function prof(st){const k=Math.floor(now()/5000)+'|'+minId+'|'+gaps.length,o=PR[st];if(o&&o.k===k)return o.P;const P=Core.profile(mins,day0(),now(),st,m=>m>=cover&&!gaps.some(q=>q.t0<m+MIN&&q.t1>=m));PR[st]={k,P};return P}
const area=()=>{const V=Core.value(prof(10));return V&&{poc:V.poc+.5,lo:V.lo,hi:V.hi+1,tot:V.tot}};      // righe da 1 $
function volProfile(pw,ph,Y,st,rh){
  if(!VP)return;const V=area();cx.fillStyle=C.line;cx.fillRect(pw,DS,1,ph+TOP-DS);if(!V)return;
  const s=STEPS.find(k=>k/10/st*rh>=4)||200,P=prof(s);let mx=0;for(const c of P.values())mx=Math.max(mx,c[0]+c[1]);
  cx.save();cx.beginPath();cx.rect(pw+1,DS+1,VP-2,ph+TOP-DS);cx.clip();
  for(const[k,c]of P){const y1=Y((k+1)*s/10),h=s/10/st*rh;if(y1+h<DS||y1>TOP+ph)continue;const p=(k+.5)*s/10;cx.fillStyle=p>=V.lo&&p<=V.hi?C.bar:C.chip;cx.fillRect(pw+2,y1+.5,(c[0]+c[1])/mx*(VP-6),Math.max(1,h-1))}
  const y=Y(V.poc);cx.fillStyle=C.ink;cx.fillRect(pw+1,Math.round(y)-1,VP-2,2);cx.restore()}
const AB=new Map();let abK='';function abs(t){if(minId!==abK){abK=minId;AB.clear()}const live=t+S.tf*MIN>now();if(live)return 0;const y=t+'|'+S.tf;let v=AB.get(y);
  if(v===undefined){const b=Core.bar(mins,t,S.tf,true,1),q=rel(t,b);v=q!==null&&q<1?0:Core.absorbed(b);AB.set(y,v)}return v}

