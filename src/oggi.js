/* ---- la giornata: prezzo dalle 23:00, movimento atteso dalle opzioni, notizie, opzioni aperte ---- */
let tg={},tsel=null,SK=null;
// prezzo da cui parte la giornata: apertura delle 23:00
const open0=()=>{const a=day0();for(let m=a;m<Math.min(now(),a+6*36e5);m+=MIN){const k=mins.get(m);if(k&&k.o!==undefined)return k.o}return m15.get(a)?.o??null};
const cone=t=>IV0&&IV0.d===day0()&&open0()!==null?Core.move(open0(),IV0.iv,t-day0()):null;
const gapX=()=>CH&&CH.length&&last!==null?Math.round(last-CH[0].F):0;            // distanza tra l'oro tokenizzato di Bybit e il perpetual di Binance
function giornata(g,W,HH){
  const wide=W>640;g.font=`700 13px ${F}`;const ax=last===null?58:Math.max(58,Math.ceil(g.measureText(px(last)).width)+10),bw=wide?128:62,pw=W-ax-bw,TP=26,FTH=24,ph=HH-FTH-TP;
  g.fillStyle=C.bg;g.fillRect(0,0,W,HH);let ses=Core.session(mins,cfg(),now());const lev=levels(ses);
  if(ses.aS<day0()){const T=Core.trade(now()),c=cfg();ses={...ses,aS:Core.at(T,c.aS),aE:Core.at(T,c.aE),lE:Core.at(T,c.lE),hi:null,lo:null}}   // tra le 23:00 e mezzanotte la notte da disegnare è la prossima
  if(last===null||ph<80)return;
  const a=day0(),z=a+864e5,Xh=t=>(t-a)/864e5*pw,p0=open0()??last,sg=cone(z),P=[[a,p0]];let hi=Math.max(p0,last),lo=Math.min(p0,last);
  for(let m=a;m<now();m+=MIN){const k=mins.get(m);if(!k||k.c===undefined)continue;P.push([Math.min(now(),m+MIN),k.c]);hi=Math.max(hi,k.h);lo=Math.min(lo,k.l)}
  if(sg){hi=Math.max(hi,p0+sg);lo=Math.min(lo,p0-sg)}
  if(lev.y){const r=(hi-lo)*.3;if(lev.y.hi<hi+r)hi=Math.max(hi,lev.y.hi);if(lev.y.lo>lo-r)lo=Math.min(lo,lev.y.lo)}
  const pd=(hi-lo)*.05||1;hi+=pd;lo-=pd;const Y=p=>TP+ph*(1-(p-lo)/(hi-lo));tg={a,pw,TP,ph,hi,lo};
  g.textBaseline='middle';g.font=`12px ${F}`;
  // finestra di Londra e notte
  const lx0=Xh(ses.aE),lx1=Xh(ses.lE);g.fillStyle=ia(.05);g.fillRect(lx0,TP,lx1-lx0,ph);
  // cono
  if(sg){const C1=[];for(let i=0;i<=48;i++){const t=a+i*18e5;C1.push([Xh(t),cone(t)])}g.beginPath();C1.forEach(([x,s],i)=>i?g.lineTo(x,Y(p0+s)):g.moveTo(x,Y(p0)));for(const[x,s]of[...C1].reverse())g.lineTo(x,Y(p0-s));g.fillStyle=ia(.07);g.fill();
    g.strokeStyle=C.bar;g.lineWidth=1.25;for(const k of[1,-1]){g.beginPath();C1.forEach(([x,s],i)=>i?g.lineTo(x,Y(p0+k*s)):g.moveTo(x,Y(p0)));g.stroke()}}
  // griglia
  const st=[2,5,10,20,50,100].find(k=>k/(hi-lo)*ph>=34)||200;g.textAlign='left';const busy=[last,...(lev.y?[lev.y.hi,lev.y.lo]:[])];
  for(let p=Math.ceil(lo/st)*st;p<hi;p+=st){const y=Y(p);if(y<TP+6||y>TP+ph-6)continue;g.fillStyle=ia(.08);g.fillRect(0,Math.round(y),pw,1);if(busy.some(b=>Math.abs(Y(b)-y)<16))continue;g.fillStyle=C.mute;g.fillText(px(p,shift()?1:0),W-ax+7,y)}
  g.textAlign='center';for(let h=wide?0:4;h<24;h+=wide?2:4){const t=Core.at(Core.trade(now()),h*60),x=Xh(t);g.fillStyle=C.mute;g.fillText(hm(t),x,HH-FTH/2+1);g.fillStyle=ia(.35);g.fillRect(Math.round(x),TP+ph,1,4)}
  g.fillStyle=C.line;g.fillRect(0,TP+ph,W,1);g.fillRect(pw,TP,1,ph);g.fillRect(0,TP,W,1);
  g.textAlign='center';g.fillStyle=C.mute;g.fillText('Asia',(Xh(ses.aS)+lx0)/2,TP/2+1);g.fillText('Londra',(lx0+lx1)/2,TP/2+1);
  // range asiatico
  if(ses.hi!==null&&ses.phase!=='weekend'){g.fillStyle=ia(.12);g.fillRect(Xh(ses.aS),Y(ses.hi),Xh(Math.min(ses.aE,now()))-Xh(ses.aS),Math.max(1,Y(ses.lo)-Y(ses.hi)));
    if(now()>ses.aE)for(const p of[ses.hi,ses.lo]){g.fillStyle=C.ink;g.fillRect(lx0,Math.round(Y(p))-.5,Xh(z)-lx0,1)}}
  if(lev.y)for(const p of[lev.y.hi,lev.y.lo]){const y=Y(p);if(y<TP||y>TP+ph)continue;g.fillStyle=C.mute;for(let x=0;x<pw;x+=8)g.fillRect(x,Math.round(y),4,1)}
  // notizie
  const NB=[];for(const n of groups(a,z)){const x=Math.round(Xh(n.t));g.fillStyle=n.k===2?C.ink:C.mute;for(let y=TP+1;y<TP+ph;y+=7)g.fillRect(x-1,y,n.k===2?2:1,4);
    const t=n.L.map(e=>e.s).join(', ');g.font=`600 12px ${F}`;const w=g.measureText(t).width+10,xl=Math.max(2,Math.min(pw-w-2,x-w/2));let y=TP+3;while(NB.some(b=>b[2]===y&&xl<b[1]+3&&b[0]<xl+w+3))y+=20;NB.push([xl,xl+w,y]);g.fillStyle=n.k===2?C.ink:C.chip;g.fillRect(xl,y,w,17);g.fillStyle=n.k===2?C.bg:C.ink;g.textAlign='left';g.fillText(t,xl+5,y+9)}
  // prezzo
  for(const[w,c]of[[5,ba(.85)],[2,C.ink]]){g.beginPath();let pt=0;P.forEach(([t,p],i)=>{i&&t-pt<10*MIN?g.lineTo(Xh(t),Y(p)):g.moveTo(Xh(t),Y(p));pt=t});g.lineWidth=w;g.strokeStyle=c;g.lineJoin='round';g.stroke()}
  g.beginPath();g.arc(Xh(now()),Y(last),4.5,0,7);g.fillStyle=C.ink;g.fill();g.lineWidth=2;g.strokeStyle=C.bg;g.stroke();
  g.save();g.beginPath();g.rect(0,TP,pw,ph);g.clip();paint(g,Xh,Y,{pw,top:TP,ph,lite:true});g.restore();
  // etichette del cono e del range
  g.font=`600 12px ${F}`;g.textAlign='right';if(sg)for(const k of[1,-1]){const y=Y(p0+k*sg)+k*(wide?16:26),t=(k>0?'+':'−')+sg.toFixed(0)+' $';g.fillStyle=C.mute;g.fillText(t,pw-5,y)}
  if(ses.hi!==null&&ses.phase!=='weekend'){const tight=Y(ses.lo)-Y(ses.hi)<18;for(const[p,n]of tight?[[ses.hi,'Asia']]:[[ses.hi,'Asia max'],[ses.lo,'Asia min']]){const y=Y(p);if(y<TP||y>TP+ph)continue;g.textAlign='left';const t=wide?`${n} ${px(p)}`:n,w=g.measureText(t).width+8,x=2;g.fillStyle=C.ink;g.fillRect(x,y-8,w,16);g.fillStyle=C.bg;g.fillText(t,x+4,y+.5)}}
  // opzioni aperte a destra
  const dx=gapX();SK=CH?Core.strikes(CH,now(),8*864e5):null;
  if(SK){const V=SK.filter(o=>{const p=o.k+dx;return p>lo&&p<hi}),mx=Math.max(1,...V.map(o=>o.c+o.p)),h=wide?9:7;const U=[];
    for(const o of V){const y=Y(o.k+dx),u=(bw-8)/mx;g.fillStyle=C.chip;g.fillRect(pw+3,y-h/2,o.p*u,h);g.fillStyle=C.bar;g.fillRect(pw+3+o.p*u+(o.p&&o.c?1:0),y-h/2,o.c*u,h)}
    g.font=`600 12px ${F}`;g.textAlign='left';for(const o of[...V].sort((p,q)=>q.c+q.p-p.c-p.p).slice(0,wide?8:5)){const y=Y(o.k+dx);if(o.c+o.p<mx*.12||U.some(v=>Math.abs(v-y)<24)||y<TP+20)continue;U.push(y);g.fillStyle=C.ink;g.fillText(wide?`${o.k}: ${vol(o.c+o.p)} once`:vol(o.c+o.p),pw+5,y-h/2-7)}}
  // scala
  if(lev.y)for(const[p,t]of[[lev.y.hi,'max'],[lev.y.lo,'min']]){const y=Y(p);if(y>TP+6&&y<TP+ph-6&&Math.abs(y-Y(last))>17){g.fillStyle=C.line;g.fillRect(W-ax,y-8,ax,16);g.fillStyle=C.ink;g.font=`600 12px ${F}`;g.textAlign='left';g.fillText(`${lev.y.fri?'Ven':'Ieri'} ${t}`,W-ax+5,y+.5)}}
  {const y=Y(last);g.fillStyle=C.ink;g.fillRect(W-ax,y-9,ax,18);g.fillStyle=C.bg;g.font=`700 13px ${F}`;g.textAlign='left';g.fillText(px(last),W-ax+4,y+.5)}
  if(tsel!==null){const x=Xh(tsel);g.strokeStyle=C.ink;g.lineWidth=1;g.setLineDash([2,3]);g.beginPath();g.moveTo(x,TP);g.lineTo(x,TP+ph);g.stroke();g.setLineDash([])}}
// la riga da leggere: adesso, oppure l'orario indicato sul grafico
function leggi(){
  const p0=open0(),t=tsel!==null&&tsel<=now()?tsel:now(),fut=tsel!==null&&tsel>now(),p=fut?null:tsel===null?last:mins.get(Math.floor(t/MIN)*MIN)?.c,u=tsel??now(),s=cone(u);let h='';
  if(p0!==null){if(fut)h=`Alle <b>${hm(u)}</b> il movimento atteso è <b>±${s===null?'–':s.toFixed(0)} $</b>${s===null?'':`: tra ${px(p0-s,0)} e ${px(p0+s,0)}`}.`;
    else if(p!==undefined&&p!==null){const d=p-p0;h=`${tsel===null?'Adesso':`Alle <b>${hm(u)}</b>`} <b>${px(p,1)}</b>, <b>${d>=0?'+':'−'}${Math.abs(d).toFixed(1)} $</b> dalle 23:00.${s?` Il movimento atteso a quest'ora è ±${s.toFixed(0)} $: ${Math.abs(d)>s?'il prezzo è <b>fuori dal cono</b>':'il prezzo è dentro'}.`:''}`}}
  const n=tsel!==null&&groups(tsel-20*MIN,tsel+20*MIN)[0];if(n)h+=` ${hm(n.t)}: ${n.L.map(e=>e.n).join(', ')}.`;
  return h}
