/* ---- grafico a candele: stesse mani e stessi disegni del footprint, ma con tutta la storia e il replay ---- */
const MESI=['gen','feb','mar','apr','mag','giu','lug','ago','set','ott','nov','dic'],GIO=['dom','lun','mar','mer','gio','ven','sab'];
// scritte sotto le candele: prima i cambi di giorno o di mese, poi gli orari dove c'è posto
function etichette(V,tf,cw){const O=Array(V.length),P=[],ok=(x,m)=>!P.some(p=>Math.abs(p-x)<m),put=(i,t,f,m)=>{const x=i*cw;if(ok(x,m)){P.push(x);O[i]={t,f}}},D=V.map(k=>tf<1440?new Date(k[0]+Core.off(k[0])):new Date(Core.trade(k[0]+(tf>1440?36e5:0))));
  const gg=(d,i)=>tf===240||tf<1440&&!Core.aperta(Math.floor(d/864e5)*864e5)&&!Core.weekend(V[i][0])?Core.trade(V[i][0])/864e5:Math.floor(d/864e5),gd=i=>new Date(gg(D[i],i)*864e5),mm=d=>d.getUTCFullYear()*12+d.getUTCMonth();
  for(const y of[1,0])for(let i=1;i<V.length;i++)if(mm(D[i])!==mm(D[i-1])&&!D[i].getUTCMonth()==!!y)put(i,D[i].getUTCMonth()?MESI[D[i].getUTCMonth()]:`gen ${D[i].getUTCFullYear()}`,true,tf<1440?46:44);
  if(tf<=1440)for(let i=1;i<V.length;i++)if(gg(D[i],i)!==gg(D[i-1],i-1)&&(tf<1440||D[i].getUTCDay()===1))put(i,tf<1440?`${GIO[gd(i).getUTCDay()]} ${gd(i).getUTCDate()}`:String(D[i].getUTCDate()),tf<1440,tf<1440?50:30);
  if(tf<1440){const e=[5,10,15,30,60,120,180,240,360,720].find(m=>m>=tf&&m/tf*cw>=52);if(e)for(let i=0;i<V.length;i++){const m=D[i].getUTCHours()*60+D[i].getUTCMinutes();if(m%e===0||tf===240)put(i,hm(V[i][0]),false,50)}}
  return O}
// indice di un orario sull'asse: le candele sono una accanto all'altra, senza buchi per il weekend
const IX=t=>{const A=view.A,n=A.length,z=A[n-1][0];if(t>=z)return n-1+(t-z)/view.tfm;if(t<A[0][0])return(t-A[0][0])/view.tfm;const i=Core.lowerT(A,t+1)-1;return i+Math.min(.999,(t-A[i][0])/view.tfm)};
const IT=i=>{const A=view.A,n=A.length;if(i>=n-1)return A[n-1][0]+(i-n+1)*view.tfm;if(i<0)return A[0][0]+i*view.tfm;const k=Math.floor(i);return A[k][0]+(i-k)*view.tfm};
const gr=()=>S.view==='gr'&&view.A;
const Xt=t=>gr()?view.pw-(view.A.length-IX(t)-off)*view.cw:view.pw-((view.L-t)/view.tfm-off+1)*view.cw;
const Tx=x=>gr()?IT(view.A.length-off-(view.pw-x)/view.cw):view.L-((view.pw-x)/view.cw-1+off)*view.tfm;
const slotAt=t=>{if(!gr())return Math.floor(t/view.tfm)*view.tfm;const A=view.A,z=A.at(-1)[0];if(t>=z)return z+Math.floor((t-z)/view.tfm)*view.tfm;if(t<A[0][0])return A[0][0]-Math.ceil((A[0][0]-t)/view.tfm)*view.tfm;return A[Core.lowerT(A,t+1)-1][0]};
const dopo=(t,n=1)=>gr()?IT(IX(t)+n):t+n*view.tfm;
function barAt(t){if(!gr())return Core.bar(mins,t,S.tf);const k=view.A[Core.lowerT(view.A,t)];return k&&k[0]===t?{t,o:k[1],h:k[2],l:k[3],c:k[4],v:k[5],b:k[6],d:2*k[6]-k[5],S:k[7]}:null}
const pz=()=>S.view==='gr'&&RP.on?view.A?.at(-1)?.[4]??null:last,ora=()=>S.view==='gr'&&RP.on?RP.t:now();
let H1M={v:-1,M:new Map()};const h1map=()=>{const B=KB[60];if(B.v!==H1M.v)H1M={v:B.v,M:new Map(B.L.map(k=>[k[0],{h:k[2],l:k[3]}]))};return inS()?oreS():RP.on?H1M.M:h1};

function grafico(){FT=26;
  const{W,H}=view,g=cx,tf=S.gtf,B=KB[baseOf(tf)],m=$('msg');g.fillStyle=C.bg;g.fillRect(0,0,W,H);g.textBaseline='middle';
  if(!RP.on){kneed(B);kneed(KB[60]);if(VAI)arrivaS()}const A=RP.on?replayA(tf):serie(tf);
  if(!A.length){view.A=null;if(RQS){vuoto(g,W,H,B.err>1?'Binance non manda lo storico':'Carico le candele…');view.Y=null;return ox.clearRect(0,0,W,H)}m.hidden=false;const t=B.err>1?'<b>Binance non manda lo storico a questa connessione</b><span>Prova da un\'altra rete, per esempio dai dati del telefono. Riprovo da solo.</span>':'<b>Carico le candele…</b><span></span>';put3(m,t);ox.clearRect(0,0,W,H);PB.q=null;elencoP();return}
  if(!RQS)m.hidden=true;const p1=A.at(-1)[4];g.font=`700 13px ${F}`;VP=0;AX=Math.max(58,Math.ceil(g.measureText(px(p1)).width)+12);
  const bassa=multi()&&H<330,{v:VV,d:VD,s:VB,c:VC1,o:hOI,l:hLS}=altezze(H-FT-TOP,bassa),pw=W-AX,ph=H-FT-TOP-VV-VD-VB-VC1-hOI-hLS,cw=S.gcw,n=A.length,tfm=tf*MIN,bot=TOP+ph;if(ph<80)return;
  Object.assign(view,{A,pw,xa:pw,cw,tfm,L:A[n-1][0],ph});
  if(vivoI()&&!RP.on)ordersOn();if(S.gP)mappa();{const m=S.gP?spazioM(pw,cw,tfm):0,r=-Math.max(m,postoI(pw,cw,m>0))||0;if(off===0||off===PB.casa){off=r;PB.casa=r}}   // fermo sull'adesso: a destra resta posto per il ventaglio
  const X=i=>pw-(n-i-off)*cw,i0=Math.max(0,Math.floor(n-off-pw/cw)),i1=Math.min(n-1,Math.ceil(n-off));view.left=A[Math.min(i0,n-1)][0];
  // vicino al bordo sinistro: altre candele di Binance, e quando finiscono lo storico
  if(i0<80){if(inS()){if(tf<60&&A[0][0]>fondoS(tf)+2*tfm&&(tf<15?RC.A[0]?.[0]===A[0][0]:true)&&!RV.b){const r=RV;r.b=1;r.x++;setTimeout(()=>r.b=0,400)}}else if(!B.end&&B!==KB[60])kolder(B);else if(B.end&&B.L.length)altroS(tf)}
  let hi=-Infinity,lo=Infinity,vm=1,vs=1,dm=1;for(let i=i0;i<=i1;i++){const k=A[i];hi=Math.max(hi,k[2]);lo=Math.min(lo,k[3]);if(k[7]){vs=Math.max(vs,k[5]);continue}vm=Math.max(vm,k[5]);dm=Math.max(dm,Math.abs(2*k[6]-k[5]))}
  const ps=RP.on&&RP.pos&&byId(RP.pos);if(ps){hi=Math.max(hi,ps.s,ps.g);lo=Math.min(lo,ps.s,ps.g)}
  if(S.gP&&PB.q?.st&&!man&&tf<240&&Xt(PB.q.t)<pw){const z=Math.min(PB.q.z,Tx(pw)),a=z>PB.q.t?Math.min(PB.q.st.amp(z)*PB.q.st.k[1],hi-lo):0;hi=Math.max(hi,PB.q.p+a);lo=Math.min(lo,PB.q.p-a)}
  let ppd,mid;if(man)({ppd,mid}=man);else{if(!(hi>lo)){hi=p1+5;lo=p1-5}ppd=ph*.9/(hi-lo);mid=(hi+lo)/2}
  const Y=p=>TOP+ph/2-(p-mid)*ppd,pa=mid-ph/2/ppd,pb=mid+ph/2/ppd;Object.assign(view,{Y,st:1,rh:ppd,mid});
  const yL=S.gL&&tf<=240?Core.prevDay(h1map(),ora()):null;
  scalaPrezzi(g,Y,pa,pb,pw,W,TOP-8,bot+4,[p1,p1-16/ppd,...(yL?[yL.hi,yL.lo]:[])]);
  g.save();g.beginPath();g.rect(0,0,pw,H);g.clip();g.save();g.beginPath();g.rect(0,0,pw,bot+1);g.clip();
  // range asiatico di ogni giorno a schermo
  lvS=null;if(S.gA&&tf<=60&&cw*60/tf>=5){const c=cfg(),d1=Core.localDay(A[i1][0]);
    for(let d=Core.localDay(A[i0][0]);d<=d1;d+=864e5){if(!Core.aperta(d))continue;const a=Core.at(d,c.aS),z=Core.at(d,c.aE),e=Core.at(d,c.lE),j0=Core.lowerT(A,a),j1=Core.lowerT(A,z);if(j1<=j0)continue;
      let h=-Infinity,l=Infinity;for(let j=j0;j<j1;j++){h=Math.max(h,A[j][2]);l=Math.min(l,A[j][3])}const x0=X(j0),x1=X(j1),done=j1<n,x2=done?X(Math.min(n,Core.lowerT(A,e)))+(ora()<e?pw:0):x1;
      g.fillStyle=ia(.055);g.fillRect(x0,Y(h),x1-x0,Y(l)-Y(h));if(done){g.fillStyle=ia(.6);g.fillRect(x0,Math.round(Y(h)),x2-x0,1);g.fillRect(x0,Math.round(Y(l)),x2-x0,1)}
      if(d===d1){lvS={hi:h,lo:l};if(done&&X(n)-x0>100)for(const[p,q,s]of[[h,'Asia max',-9],[l,'Asia min',Y(l)+18>bot?-9:10]]){const y=Y(p)+s;if(y<TOP||y>bot)continue;scritta(g,`${q} ${px(p)}`,Math.max(4,x0+4),y,C.ink)}}}}
  if(S.gS)volumiS(g,Y,X,A,i0,i1,pw,bot,tf,ppd);
  // dati USA; sotto il tasto delle probabilità se capitano lì
  const lp=$('pmw').offsetLeft+$('pmb').offsetWidth+24;
  for(const e of groups(A[i0][0],ora()+tfm*30)){if(e.k<2||tf>240)continue;const x=Xt(slotAt(e.t))+cw/2;if(x>pw)break;g.fillStyle=ia(.5);for(let y=TOP;y<bot;y+=7)g.fillRect(Math.round(x),y,1,3);const t=e.L.map(q=>q.s).join(', ');chip(g,t,x,x<lp?TOP+42:TOP+2,C.chip,C.ink,pw,'center')}
  if(S.gP)ventaglio(g,Y,pw,tf);
  const bw=Math.max(1,cw<4?cw-.6:cw-Math.max(1.5,cw*.22)),wk=Math.max(1,Math.min(1.6,cw*.14)),OI1={Y,X,A,i0,i1,cw,bw,pw,bot,tf,n};sottoI(g,OI1);
  // candele
  for(let i=i0;i<=i1;i++){const k=A[i],x=X(i),u=k[4]>=k[1];if(sel===k[0]){g.fillStyle=ia(.09);g.fillRect(x,0,cw,H)}
    g.fillStyle=u?C.buy:C.sell;g.fillRect(x+cw/2-wk/2,Y(k[2]),wk,Math.max(1,Y(k[3])-Y(k[2])));if(cw>=2.6)g.fillRect(x+(cw-bw)/2,Math.min(Y(k[1]),Y(k[4])),bw,Math.max(1.2,Math.abs(Y(k[1])-Y(k[4]))))}
  if(S.gS)for(const f of VL)f();
  // lontano da adesso l'asse dice solo il giorno: il mese e l'anno si scrivono qui
  if(!RP.on&&tf<1440&&now()-A[i1][0]>40*864e5)scritta(g,new Date(A[i1][0]).toLocaleDateString('it-IT',{timeZone:'Europe/Rome',month:'long',year:'numeric'}),8,bot-14,C.mute);
  if(attesaS(tf)&&!inS()&&i0<80)scritta(g,'Carico altre candele…',8,TOP+54,C.mute);
  if(yL)for(const p of[yL.hi,yL.lo]){const y=Y(p);if(y<TOP||y>bot)continue;g.fillStyle=C.mute;for(let x=0;x<pw;x+=8)g.fillRect(x,Math.round(y),4,1)}
  {const y=Math.round(Y(p1))+.5;g.strokeStyle=ia(.6);g.lineWidth=1;g.setLineDash([3,4]);g.beginPath();g.moveTo(0,y);g.lineTo(pw,y);g.stroke();g.setLineDash([])}
  sopraI(g,OI1);g.restore();
  // volume e delta, una corsia per uno
  let y0=bot+2;const corsia=(h,t,f)=>{g.fillStyle=C.line;g.fillRect(0,y0,pw,1);for(let i=i0;i<=i1;i++)f(A[i],X(i),y0,h);g.font=`12px ${F}`;g.textAlign='left';const w=g.measureText(t).width;g.fillStyle=ba(.75);g.fillRect(2,y0+4,w+8,15);g.fillStyle=C.mute;g.fillText(t,6,y0+12);y0+=h};
  if(VV)corsia(VV,'Volume',(k,x,y,h)=>{const q=(h-6)*k[5]/(k[7]?vs:vm);g.fillStyle=C.bar;g.fillRect(x+(cw-bw)/2,y+h-q,bw,q)});
  if(VD)corsia(VD,A[i1][7]&&A[i0][7]?'Delta: solo da dicembre 2025':'Delta',(k,x,y,h)=>{if(k[7])return;const d=2*k[6]-k[5],q=(h/2-2)*Math.abs(d)/dm;g.fillStyle=d>=0?C.buy:C.sell;g.fillRect(x+(cw-bw)/2,d>=0?y+h/2-q:y+h/2,bw,Math.max(.8,q))});
  if(VB){corsiaS(g,y0,VB,OI1);y0+=VB}const CD=[];if(VC1){const q=corsiaC(g,y0,VC1,OI1);if(q)CD.push(q);y0+=VC1}if(hOI){CD.push(...corsiaO(g,y0,hOI,OI1));y0+=hOI}if(hLS){CD.push(...corsiaL(g,y0,hLS,OI1));y0+=hLS}
  g.fillStyle=C.line;g.fillRect(0,H-FT,W,1);const LB=etichette(A.slice(i0,i1+1),tf,cw);g.font=`12px ${F}`;g.textAlign='center';LB.forEach((l,j)=>{const x=X(i0+j)+cw/2;if(l&&x>22&&x<pw-20){g.fillStyle=l.f?C.ink:C.mute;g.fillText(l.t,x,H-FT/2+1)}});
  g.restore();for(const q of CD){g.font=`600 12px ${F}`;g.textAlign='left';g.fillStyle=q.m?C.mute:C.ink;g.fillText(q.t,pw+5,q.y+.5)}
  // scala: livelli di ieri, prezzo, tempo che manca alla chiusura
  if(yL)for(const[p,t]of[[yL.hi,'max'],[yL.lo,'min']]){const y=Y(p);if(y>TOP&&y<bot&&(y<Y(p1)-19||y>Y(p1)+34)){g.fillStyle=C.line;g.fillRect(pw,y-8,AX,16);g.fillStyle=C.ink;g.font=`600 12px ${F}`;g.textAlign='left';g.fillText(`${ieriN(yL)} ${t}`,pw+5,y+.5)}}
  {const y=Math.max(TOP+9,Math.min(bot-9,Y(p1)));targa(g,Y,p1,pw,AX,TOP,bot);const z=Core.next(A[n-1][0],tf)-ora();if(z>0&&y<bot-26){const s=Math.floor(z/1000),t=s>=86400?`${Math.floor(s/86400)}g ${Math.floor(s%86400/3600)}h`:s>=3600?`${Math.floor(s/3600)}h ${String(Math.floor(s%3600/60)).padStart(2,'0')}m`:`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;g.fillStyle=C.line;g.fillRect(pw,y+9,AX,15);g.fillStyle=C.ink;g.font=`12px ${F}`;g.textAlign='left';g.fillText(t,pw+5,y+17)}}
  overlay();if(!RP.on&&lvS)lvS={...lvS};
  if(!RQS&&(!ffast||now()-panT>300)){panT=now();if(!RP.on){const s=Core.session(mins,cfg(),now());ladder(s,levels(s))}leggiCandela();drList();replayBar();elencoP()}}
const giorno=(t,tf)=>{const d=new Date(tf<1440?t+Core.off(t):Core.trade(t+(tf>1440?36e5:0)));return`${tf>1440?'Settimana del ':GIO[d.getUTCDay()]+' '}${d.getUTCDate()} ${MESI[d.getUTCMonth()]}${tf>=1440||d.getUTCFullYear()!==new Date(now()).getUTCFullYear()?' '+d.getUTCFullYear():''}`};
function leggiCandela(){const t=hov?slotAt(Tx(hov[0])):sel,b=t!==null&&view.A?barAt(t):null;let h='Tocca una candela per leggere i suoi numeri.';
  if(b){const c=b.c/b.o-1;h=`${giorno(b.t,S.gtf)}${S.gtf<1440?`, <b>${hm(b.t)}</b>`:''} · Apre <b>${px(b.o)}</b> · Max <b>${px(b.h)}</b> · Min <b>${px(b.l)}</b> · Chiude <b>${px(b.c)}</b> (${p2(c)}) · ${b.S?`Variazioni di prezzo <b>${vol(b.v)}</b>`:`Volume <b>${vol(b.v)}</b> · Delta <b>${sgn(b.d)}</b> (${pct(b.v?b.d/b.v:0)})`}`+leggiI(b)}
  put3($('read'),h)}
