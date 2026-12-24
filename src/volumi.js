/* ---- volume profile fisso, solo sulle candele: un profilo per ogni sessione, giornata o settimana ---- */
// 1 sessioni (Asia, Londra, New York), 2 giornata 23:00-23:00, 3 settimana. Sui timeframe grandi si passa da solo al periodo più lungo
if(![1,2,3].includes(S.gSm))S.gSm=1;
const VPN=['','a sessione','al giorno','a settimana'],modoV=tf=>Math.max(S.gSm,tf>240?3:tf>60?2:1);
function periodiV(modo,a,z){const L=[],c=cfg();
  if(modo===3){let d=Core.localDay(a);d-=((new Date(d).getUTCDay()+6)%7)*864e5;for(;Core.at(d,-60)<=z;d+=7*864e5)L.push({n:'Settimana',a:Core.at(d,-60),b:Core.at(d+4*864e5,1380)});return L}
  for(let d=Core.localDay(a);Core.at(d,-60)<=z;d+=864e5){if(!Core.aperta(d))continue;
    if(modo===2)L.push({n:'Giorno',a:Core.at(d,-60),b:Core.at(d,1380)});
    else{const aE=Core.at(d,c.aE),u=Core.ny(d,570);L.push({n:'Asia',a:Core.at(d,c.aS),b:aE},{n:'Londra',a:aE,b:u},{n:'New York',a:u,b:Core.ny(d,960)})}}
  return L.filter(p=>p.b>p.a)}
// scambi veri dove il footprint è completo, candele al minuto nelle ultime 50 ore, prima di allora candele M5
let VM={k:null,t:Infinity};const primoMin=()=>{const k=Math.floor(now()/MIN)+'|'+mins.size;if(VM.k!==k){let t=Infinity;for(const[m,q]of mins)if(q.o!==undefined&&m<t)t=m;VM={k,t}}return VM.t};
// nello storico: minuti dal 2021, quarti d'ora prima e sulle settimane. Il volume è il numero di variazioni di prezzo
const VC=new Map();function profiloS(p,st,b){const fino=!minutiS(p.a)||p.b-p.a>2*864e5,q=fino?9e5:MIN,z=Math.floor(Math.min(b,cuci())/q)*q,k=['s',p.a,z,st].join();if(VC.has(k))return VC.get(k);let P=new Map();
  if(fino){if(!H10.D){dieci();return null}P=Core.profileD(H10.D,p.a,z,st)}else for(let m=meseK(p.a);m<=meseK(z-1);m++){const D=mese(m);if(!D)return null;for(const[y,c]of Core.profileD(D,p.a,z,st)){const e=P.get(y);if(e){e[0]+=c[0];e[1]+=c[1]}else P.set(y,c)}}
  if(VC.size>400)VC.clear();const r=P.size?P:null;VC.set(k,r);return r}
function profiloV(p,st,fine){const b=Math.min(p.b,fine);if(b<=p.a)return null;if(p.a<cuci())return profiloS(p,st,b);const viva=b<p.b,k=[p.a,p.b,st,viva?Math.floor(b/(RP.on?P5:5000)):A5.v,A5.ok].join();if(VC.has(k))return VC.get(k);
  const P=!RP.on&&p.a>=primoMin()?Core.profile(mins,p.a,b,st,m=>m>=cover&&!gaps.some(q=>q.t0<m+MIN&&q.t1>=m)):A5.vivo?Core.profileD(D5,p.a,RP.on?Math.floor(b/P5)*P5:b,st):null,r=P&&P.size?P:null;
  if(VC.size>400)VC.clear();if(r||A5.ok)VC.set(k,r);return r}
let VL=[];   // le scritte vanno sopra le candele: si disegnano dopo
function volumiS(g,Y,X,A,i0,i1,pw,bot,tf,ppd){const modo=modoV(tf);VL=[];if(tf>1440)return;annoApri();const z=ora(),st=STEPS.find(s=>s/10*ppd>=3)||200,n=A.length,Xp=t=>t<=A[n-1][0]?X(Core.lowerT(A,t)):Xt(t);
  for(const p of periodiV(modo,A[i0][0]-(modo===3?7:1)*864e5,A[i1][0]+tf*MIN)){if(p.a>=z)continue;const x0=Xp(p.a),x1=Xp(p.b),w=x1-x0;if(x1<=0||x0>=pw||w<16)continue;
    const P=profiloV(p,st,z);if(!P)continue;let mx=0;for(const q of P.values())mx=Math.max(mx,q[0]+q[1]);if(!mx)continue;
    const V=Core.value(profiloV(p,10,z)||P),a=V.lo,b=V.hi+1,l=(p.b>z?Math.min(x1,pw)-x0:w)*.7,h=st/10*ppd;let top=Infinity;                      // POC e area di valore sempre a righe da 1 $
    for(const[k,q]of P){const y=Y((k+1)*st/10);top=Math.min(top,y);if(y>bot||y+h<TOP)continue;const m=(k+.5)*st/10;g.fillStyle=ia(m>=a&&m<=b?.3:.13);g.fillRect(x0,y+.5,Math.max(1,(q[0]+q[1])/mx*l),Math.max(1,h-(h>4?1:.4)))}
    const fx=Math.min(x1,pw),lx=Math.max(x0,0),poc=V.poc+.5;g.fillStyle=ia(.5);for(const v of[a,b]){const y=Math.round(Y(v));if(y>TOP&&y<bot)for(let x=x0;x<fx;x+=6)g.fillRect(x,y,3,1)}
    const yp=Math.round(Y(poc));if(yp>TOP&&yp<bot){g.fillStyle=C.ink;g.fillRect(x0,yp-1,x1-x0,2)}
    g.font=`600 13px ${F}`;const lar=fx-lx,nome=lar>g.measureText(p.n).width+8,et=`POC ${px(poc,0)}`;if(nome&&modo===1&&!(p.n==='Asia'&&S.gA)&&top-9>TOP-2&&top<bot)VL.push(()=>scritta(g,p.n,lx+3,Math.max(TOP+6,top-9),C.mute));
    {const le=g.measureText(et).width;if(lar>le+(p.b>z?10:44)&&yp>TOP+14&&yp<bot-4)VL.push(()=>scritta(g,et,fx-le-4,yp-9,C.ink))}}}
function segnaV(){if(RQS)return;const b=$('vsm');$('vs').setAttribute('aria-pressed',!!S.gS);b.hidden=!S.gS||S.gtf>1440;if(!b.hidden)put3(b,VPN[modoV(S.gtf)]);b.setAttribute('aria-label',`Volume profile ${VPN[modoV(S.gtf)]}, cambia periodo`)}
$('vs').onclick=()=>{S.gS=!S.gS;save();segnaV();if(S.gS)annoApri();dirty=true};
$('vsm').onclick=()=>{const m=modoV(S.gtf),min=S.gtf>240?3:S.gtf>60?2:1;S.gSm=m>=3?min:m+1;save();segnaV();dirty=true};
segnaV();
