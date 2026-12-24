/* ---- DOM: gli ordini in attesa riga per riga, con quello che è stato scambiato a ogni prezzo ---- */
// m: riga al centro scelta a mano (null = segue il prezzo), k0: riga al centro, q: riga toccata, g: misure dell'ultimo disegno
const DM={m:null,k0:null,q:null,g:null,L:[],lt:0,R:null,rk:''};if(![.1,.5,1].includes(S.dmS))S.dmS=.5;if(![5,15,60,240].includes(S.dmT))S.dmT=15;
// indicatori delle aggressioni: sp chi spinge adesso, co colpi freschi, bo bolle accanto ai prezzi, sz spazzate, rg prezzi che reggono
const DIN=['sp','co','bo','sz'];if(typeof S.dmI!=='string')S.dmI=wide.matches?'sp co bo sz':'sp co sz';const dI=k=>S.dmI.split(' ').includes(k),FR=30;   // FR: secondi di "adesso"
// spazzata: un'aggressione sola che attraversa almeno un dollaro
const SPZ={passi:1,once:50},SW=[];
const domOn=()=>!!S.dm&&(wide.matches&&multi()?GK.includes(S.view)&&!RP.on:wide.matches?S.view==='hm'||S.view==='fp'||S.view==='gr'&&!RP.on:S.view==='hm'),kD=p=>Math.floor(p/S.dmS+1e-6);
function domV(){const on=domOn();if(on)ordersOn();if(BD.classList.contains('dom')!==on){BD.classList.toggle('dom',on);DM.m=null}BD.classList.toggle('dlarg',on&&dI('bo'));for(const b of $('dmi').children)b.setAttribute('aria-pressed',dI(b.dataset.v));$('dmb').setAttribute('aria-pressed',!!S.dm);$('dmb').textContent=wide.matches?'DOM':'Torna alla mappa';
  for(const b of $('dmst').children)b.setAttribute('aria-pressed',+b.dataset.v===S.dmS);for(const b of $('dmt').children)b.setAttribute('aria-pressed',+b.dataset.v===S.dmT);if(on)dom()}
// once in attesa per riga, exchange per exchange; prezzi già riportati su Binance
function libroD(){const O={b:new Map(),a:new Map(),sb:0,sa:0};BK.forEach((b,i)=>{if(!b.ok)return;for(const[s,M]of[['b',b.bid],['a',b.ask]])for(const[p,q]of M){const y=p-b.sh;if(Math.abs(y-last)>42)continue;if(Math.abs(y-last)<=5)O['s'+s]+=q;const k=kD(y);let e=O[s].get(k);if(!e)O[s].set(k,e=[0,0,0,0]);e[0]+=q;e[i+1]+=q}});return O}
function scambiD(){const t=now(),k=[Math.floor(t/1000),S.dmS,S.dmT].join();if(k===DM.rk)return DM.R;DM.rk=k;const R=DM.R=new Map();for(let m=Math.floor(t/MIN)*MIN-(S.dmT-1)*MIN;m<=t;m+=MIN){const x=mins.get(m);if(x)for(const Q of[x.cells,x.xc])if(Q)for(const[b,c]of Q){const j=kD(b/10);let e=R.get(j);if(!e)R.set(j,e=[0,0]);e[0]+=c[0];e[1]+=c[1]}}return R}
// colpi degli ultimi 30 secondi, riga per riga e in tutto, da pezzi di 5 secondi
function freschiD(){const R=new Map(),k1=Math.floor(now()/5000),O={R,s:0,b:0,bin:0};for(let k=k1-FR/5+1;k<=k1;k++){O.bin+=BIN.get(k)||0;const c=fine.get(k);if(c)for(const[b,q]of c){const j=kD(b/10);let e=R.get(j);if(!e)R.set(j,e=[0,0]);e[0]+=q[0];e[1]+=q[1];O.s+=q[0];O.b+=q[1]}}
  // il ritmo si misura su Binance, contro lo stesso orario dell'ultimo mese
  const a=(k1-FR/5+1)*5000;O.x=U15&&cover<a?Core.relVol(U15,O.bin,a,now()):null;return O}
const BOT=120;   // secondi di bolle
// bolle: pezzi di 5 secondi, unite se stanno una sull'altra
function bolleDm(st){const L=[],k1=Math.floor(now()/5000);for(let k=k1-BOT/5;k<=k1;k++){const c=fine.get(k);if(!c)continue;const M=new Map();for(const[b,q]of c){const j=Math.floor(b/10/st+1e-6);let e=M.get(j);if(!e)M.set(j,e={t:k*5000+2500,s:0,b:0,pq:0});e.s+=q[0];e.b+=q[1];e.pq+=(b+.5)/10*(q[0]+q[1])}for(const e of M.values()){e.q=e.s+e.b;e.p=e.pq/e.q;L.push(e)}}return L.sort((a,b)=>b.q-a.q)}
// quanto è cambiata ogni riga negli ultimi 10 secondi, a parità di exchange collegati
function cambioD(){const a=H.at(-1),b=H.at(-6),R=new Map();if(!a||!b||a.t-b.t>16000||a.n!==b.n)return R;for(let i=0;i<HN;i++){const j=a.c0+i-b.c0;if(j<0||j>=HN)continue;const d=(a.v[i]-b.v[j])/10;if(d){const k=kD((a.c0-HC+i)/10);R.set(k,(R.get(k)||0)+d)}}return R}
// livelli da segnare accanto al prezzo: Asia, ieri, le tue linee, i long e short ancora vivi, il trade aperto
function livD(){if(now()-DM.lt<2000)return DM.L;DM.lt=now();const s=Core.session(mins,cfg(),now()),y=levels(s).y,L=[],p=(p,n,c)=>L.push({p,n,c});if(s.hi!==null&&s.phase!=='weekend'){p(s.hi,'Asia max',C.mute);p(s.lo,'Asia min',C.mute)}if(y){p(y.hi,ieriN(y,1)+' max',C.mute);p(y.lo,ieriN(y,1)+' min',C.mute)}
  if(!S.dh)for(const d of DR){if(d.k==='h')p(d.p,d.n||'La tua linea',colD(d));else if(isP(d)&&!d.out&&!d.rp){const n=NOME[d.k].toLowerCase();p(d.e,`Entrata del ${n}`.replace('del short','dello short'),C.ink);p(d.s,`Stop del ${n}`.replace('del short','dello short'),C.sell);p(d.g,`Obiettivo del ${n}`.replace('del short','dello short'),C.ok)}}
  return DM.L=L}
const finD=()=>S.dmT<60?S.dmT+' min':S.dmT/60+(S.dmT===60?' ora':' ore');
function dom(){const T=tela($('dm'));if(!T)return;const{g,W,H:HH}=T,f=(t,x,y,al,col,w=600,z=12.5)=>{g.font=`${w} ${z}px ${F}`;g.textAlign=al;g.fillStyle=col;g.fillText(t,x,y)};
  const O=last===null?null:libroD();if(!O||!O.b.size&&!O.a.size){DM.g=null;f(last===null?'Carico i dati di Binance…':'Raccolgo gli ordini…',W/2,HH/2,'center',C.mute,500,14);return}
  const st=S.dmS,rh=wide.matches?23:25,HS=dI('sp')?42:0,top=94+HS,n=Math.max(4,Math.floor((HH-top)/rh)),k1=kD(last),R=scambiD(),D=cambioD(),LV=livD(),chiaro=C===TH.chiaro;
  if(DM.m!==null)DM.k0=DM.m=Math.max(kD(last-40),Math.min(kD(last+40),DM.m));else if(DM.k0===null||Math.abs(k1-DM.k0)>n*.22)DM.k0=k1;
  const Z=dI('bo')&&(!wide.matches||W>=340)?Math.round(wide.matches?Math.max(130,W*.36):W*.27):0,LW=W-Z,kt=DM.k0+Math.floor(n/2),c=(LW<290?[0,.17,.395,.625,.835,1]:[0,.165,.4,.6,.835,1]).map(q=>Math.round(Z+q*LW)),dentro=k=>k<=kt&&k>kt-n;DM.g={top,rh,kt,n};$('dmn').hidden=DM.m===null;
  const mx=Math.max(1,...[...O.b,...O.a].filter(e=>dentro(e[0])).map(e=>e[1][0])),ms=Math.max(1,...[...R].filter(e=>dentro(e[0])).flatMap(e=>e[1])),W1=wallsNow();
  // chi pesa di più entro 5 dollari
  const{sb,sa}=O,u=sb/(sb+sa||1),FF=dI('co')||HS?freschiD():null;if(HS){const v=FF.b/(FF.b+FF.s||1),x=FF.x;f(`${vol(FF.b)} comprate`,12,17,'left',C.ink,700,14);f(`${vol(FF.s)} vendute`,W-12,17,'right',C.ink,700,14);f(W>420?`ultimi ${FR} s${x===null?'':`, ritmo ${x<9.95?x.toFixed(1):Math.round(x)} volte il solito`}`:W>320?`${FR} s${x===null?'':' · ritmo '+fmtX(x)}`:'',W/2,17,'center',C.mute,500,12);if(FF.b+FF.s>0){g.fillStyle=C.buyF;g.fillRect(12,29,Math.max(0,(W-24)*v-1),7);g.fillStyle=C.sellF;g.fillRect(12+(W-24)*v+1,29,Math.max(0,(W-24)*(1-v)-1),7)}else{g.fillStyle=C.line;g.fillRect(12,29,W-24,7)}}
  f(`${vol(sb)} in acquisto`,12,17+HS,'left',C.ink,700,14);f(`${vol(sa)} in vendita`,W-12,17+HS,'right',C.ink,700,14);if(W>320)f(W>420?'in attesa entro 5 $':'entro 5 $',W/2,17+HS,'center',C.mute,500,12);g.fillStyle=C.buyF;g.fillRect(12,29+HS,Math.max(0,(W-24)*u-1),7);g.fillStyle=C.sellF;g.fillRect(12+(W-24)*u+1,29+HS,Math.max(0,(W-24)*(1-u)-1),7);if(Z){f('Bolle',Z/2,55+HS,'center',C.ink,600,12);f('2 minuti',Z/2,71+HS,'center',C.mute,500,11.5)}
  for(const[i,a,b]of[[0,'Vendute','in '+finD()],[1,'Acquisti','in attesa'],[2,'Prezzo',''],[3,'Vendite','in attesa'],[4,'Comprate','in '+finD()]]){const x=(c[i]+c[i+1])/2,al=LW>=330||i<3?'center':i===4?'right':'left',z=al==='right'?W-4:al==='left'?c[3]+4:x;f(a,z,(b?55:62)+HS,al,C.ink,600,12);if(b)f(b,z,71+HS,al,C.mute,500,11.5)}
  g.fillStyle=C.line;g.fillRect(0,top-10,W,1);
  for(let i=0;i<n;i++){const k=kt-i,y=top+i*rh,m=y+rh/2+.5,b=O.b.get(k)?.[0]||0,a=O.a.get(k)?.[0]||0,s=R.get(k),d=D.get(k)||0,qui=k===k1;
    if(k===DM.q){g.fillStyle=ia(.12);g.fillRect(0,y,W,rh)}else if(Math.abs(k*st/(st<.5?1:5)%1)<1e-6){g.fillStyle=ia(.05);g.fillRect(0,y,W,rh)}
    if(b){const w=(c[2]-c[1]-4)*b/mx;g.fillStyle=`rgba(${C.buyFA},${chiaro?.32:.75})`;g.fillRect(c[2]-w,y+1.5,w,rh-3);f(vol(b),c[2]-6,m,'right',C.ink)}
    if(a){const w=(c[4]-c[3]-4)*a/mx;g.fillStyle=`rgba(${C.sellFA},${chiaro?.32:.8})`;g.fillRect(c[3],y+1.5,w,rh-3);f(vol(a),c[3]+6,m,'left',C.ink)}
    if(Math.abs(d)>=Math.max(8,(b+a)*.12)){const t=`${d>0?'+':'−'}${vol(Math.abs(d))}`;b>a?f(t,c[1]+4,m,'left',C.ink,500,11.5):f(t,c[4]-4,m,'right',C.ink,500,11.5)}
    if(s){const s3=dI('co')?FF.R.get(k):null,L=c[1]-c[0]-6,Q=W-c[4]-6;g.fillStyle=ia(.13);if(s[0]>=.5){const w=L*s[0]/ms;g.fillRect(c[1]-4-w,y+3,w,rh-6)}if(s[1]>=.5){const w=Q*s[1]/ms;g.fillRect(c[4]+4,y+3,w,rh-6)}
      if(s3){const a=Math.min(1,s3[0]/ms)*L,b=Math.min(1,s3[1]/ms)*Q;if(s3[0]>=.5){g.fillStyle=C.sellF;g.fillRect(c[1]-4-Math.max(2,a),y+3,Math.max(2,a),rh-6)}if(s3[1]>=.5){g.fillStyle=C.buyF;g.fillRect(c[4]+4,y+3,Math.max(2,b),rh-6)}}
      // sul colore pieno il numero è bianco anche nel tema chiaro
      const nu=(q,q3,x,al,l)=>{const t=vol(q);g.font=`${q3>=.5?700:500} 12.5px ${F}`;f(t,x,m,al,q3>=.5&&Math.min(1,q3/ms)*l>g.measureText(t).width+6?'#fff':C.ink,q3>=.5?700:500)};if(s[0]>=.5)nu(s[0],s3?.[0]||0,c[1]-8,'right',L);if(s[1]>=.5)nu(s[1],s3?.[1]||0,c[4]+8,'left',Q)}
    if(qui){g.fillStyle=C.ink;g.fillRect(c[2],y,c[3]-c[2],rh);f(px(last),(c[2]+c[3])/2,m,'center',C.bg,700,13.5)}else f(px(k*st,1),(c[2]+c[3])/2,m,'center',C.ink,500,13);
    LV.filter(l=>kD(l.p)===k).slice(0,2).forEach((l,j)=>{g.fillStyle=l.c===C.ink&&qui?C.bg:l.c;g.fillRect(j?c[3]-5:c[2]+2,y+3,3,rh-6)});
    const w=W1.find(w=>kD(w.p)===k);if(w){const L=w.s==='b';g.strokeStyle=C.ink;g.lineWidth=1.5;g.strokeRect((L?c[1]:c[3])+1.5,y+1.5,(L?c[2]-c[1]:c[4]-c[3])-3,rh-3)}}
  if(Z)striscia(g,f,{Z,HH,top,rh,kt,n,st});leggiD(O,R,LV,W1)}
// accanto alla scala: il tempo va verso destra, l'altezza è la riga del DOM
function striscia(g,f,{Z,HH,top,rh,kt,n,st}){const t=now(),X=q=>4+(q-t+BOT*1000)/(BOT*1000)*(Z-20),Y=p=>top+(kt+1-p/st)*rh,bot=top+n*rh;g.fillStyle=C.line;g.fillRect(Z-5,top-9,1,HH);g.save();g.beginPath();g.rect(0,top-9,Z-6,HH);g.clip();g.fillStyle=ia(.10);g.fillRect(Math.round(X(t-60000)),top-9,1,HH);
  g.beginPath();let pt=0;for(let i=Core.lowerO(H,t-BOT*1000-4000);i<H.length;i++){const c=H[i];c.t-pt<9000?g.lineTo(X(c.t),Y(c.p)):g.moveTo(X(c.t),Y(c.p));pt=c.t}if(pt)g.lineTo(X(t),Y(last));g.lineWidth=1.5;g.strokeStyle=ia(.5);g.lineJoin='round';g.stroke();
  const L=bolleDm(st).filter(e=>Y(e.p)>top-12&&Y(e.p)<bot+12),mx=Math.max(25,L[0]?.q||0),r=Math.min(15,Z*.085),M=[];
  for(const e of L){const x=X(e.t),y=Y(e.p),z=1.6+r*Math.sqrt(e.q/mx),k=M.find(m=>Math.hypot(m.x-x,m.y-y)<Math.max(m.z,z)*1.15);if(k){k.s+=e.s;k.b+=e.b;k.q+=e.q;continue}if(M.length>=70)break;M.push({x,y,z,...e})}
  for(const e of M.reverse()){g.beginPath();g.arc(e.x,e.y,e.z,0,7);g.fillStyle=`rgba(${e.s>e.b?C.sellFA:C.buyFA},.88)`;g.fill();g.lineWidth=1;g.strokeStyle='rgba(255,255,255,.8)';g.stroke();if(e.z>=9.5)f(vol(e.q),e.x,e.y+.5,'center','#fff',600,10.5)}
  if(dI('sz'))for(const e of SW){if(e.t<t-BOT*1000)continue;const x=X(e.t),su=!e.sell,a=Y(e.hi),b=Y(e.lo);g.fillStyle='#fff';g.fillRect(x-3.75,a,7.5,b-a);g.fillStyle=su?C.buyF:C.sellF;g.fillRect(x-2.5,a,5,b-a);g.beginPath();if(su){g.moveTo(x-7,a+3);g.lineTo(x+7,a+3);g.lineTo(x,a-7);g.closePath()}else{g.moveTo(x-7,b-3);g.lineTo(x+7,b-3);g.lineTo(x,b+7);g.closePath()}g.fill();g.lineWidth=1.25;g.strokeStyle='#fff';g.stroke()}
  if(!L.length){f('Ancora',Z/2-3,top+30,'center',C.mute,500,12.5);f('nessuno scambio',Z/2-3,top+46,'center',C.mute,500,12.5)}g.restore()}
const spazzataD=()=>{const e=SW.filter(e=>e.t>now()-18e5).at(-1);return e?`<b>Ultima spazzata, ${hm(e.t)}:</b> ${vol(e.q)} once ${e.sell?'vendute':'comprate'} in un colpo da ${px(e.sell?e.hi:e.lo,1)} a ${px(e.sell?e.lo:e.hi,1)} su ${exn(e.id)}.`:''};
// sotto la scala: cosa c'è nella riga toccata, exchange per exchange
function leggiD(O,R,LV,W1){let h='Tocca una riga per vedere di chi sono gli ordini.';const k=DM.q,st=S.dmS;if(k===null){const z=dI('sz')?spazzataD():'';if(z)h=z;else if(cover<now()&&cover>now()-S.dmT*MIN+6e4)h+=` Scambi completi dalle ${hm(cover)}.`}
  else{const s=R.get(k),chi=e=>BK.map((b,i)=>[b.n,e[i+1]]).filter(x=>x[1]>=.5).sort((x,y)=>y[1]-x[1]).map(x=>`${x[0]} ${vol(x[1])}`).join(', '),P=[`<b>${px(k*st,1)} – ${px((k+1)*st,1)}</b>`];for(const[q,t]of[['b','In acquisto'],['a','In vendita']]){const e=O[q].get(k);if(e&&e[0]>=.5)P.push(`${t} <b>${vol(e[0])}</b> once: ${chi(e)}`)}
    if(P.length<2)P.push('nessun ordine in attesa');for(const w of W1.filter(w=>kD(w.p)===k).slice(0,2))P.push(`muro di ${vol(w.q)} su ${w.n}, fermo da ${dur(now()-w.t0)}`);if(s)P.push(`in ${finD()} vendute ${vol(s[0])} e comprate ${vol(s[1])}`);for(const l of LV)if(kD(l.p)===k)P.push(esc(l.n));h=P.join(' · ')}put3($('dmr'),h)}

for(const i of['dmb','dmp'])$(i).onclick=()=>{S.dm=!S.dm;save();domV();sveglia();if(!wide.matches)scrollTo(0,0)};
$('dmst').onclick=e=>{const v=+e.target.dataset?.v;if(!v)return;const p=DM.m===null?null:DM.m*S.dmS;S.dmS=v;DM.k0=DM.q=null;DM.m=p===null?null:kD(p);save();domV()};
$('dmi').onclick=e=>{const k=e.target.dataset?.v;if(!k)return;S.dmI=DIN.filter(q=>q===k?!dI(q):dI(q)).join(' ');save();domV();size();sporcaR();dirty=true};
$('dmt').onclick=e=>{const v=+e.target.dataset?.v;if(v){S.dmT=v;save();domV()}};
$('dmn').onclick=()=>{DM.m=DM.k0=null;dom()};
// rotella o trascinamento per guardare più in alto o più in basso, tocco per leggere una riga
let dP=null;const dcv=$('dm'),scorriD=r=>{if(DM.k0===null)return;DM.m=(DM.m??DM.k0)+r;dom()};let dW=0;
dcv.addEventListener('wheel',e=>{e.preventDefault();dW-=e.deltaY/(e.deltaMode?1:40);const r=Math.trunc(dW);if(r){dW-=r;scorriD(r)}},{passive:false});
dcv.onpointerdown=e=>{dP={y:e.clientY,k:DM.m??DM.k0,n:0};try{dcv.setPointerCapture(e.pointerId)}catch{}};
dcv.onpointermove=e=>{if(!dP||!DM.g)return;const d=e.clientY-dP.y;dP.n=Math.max(dP.n,Math.abs(d));if(dP.n>6){DM.m=dP.k+Math.round(d/DM.g.rh);dom()}};
dcv.onpointerup=e=>{const q=dP;dP=null;if(!q||q.n>6||!DM.g)return;const i=Math.floor((e.clientY-dcv.getBoundingClientRect().top-DM.g.top)/DM.g.rh);if(i<0||i>=DM.g.n){DM.q=null;return dom()}const k=DM.g.kt-i;DM.q=k===DM.q?null:k;dom()};
dcv.onpointercancel=()=>dP=null;
dcv.onkeydown=e=>{const k=e.key;if(k==='ArrowUp'||k==='ArrowDown'){e.preventDefault();scorriD(k==='ArrowUp'?1:-1)}else if(k==='End'||k==='Escape'){DM.m=DM.k0=DM.q=null;dom()}};
setInterval(()=>{if(!document.hidden&&domOn())dom()},250);wide.addEventListener('change',domV);
