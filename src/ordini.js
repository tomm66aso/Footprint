/* ---- grafico degli ordini ---- */
const RAMP=[[23,27,30],[14,52,62],[10,92,102],[20,136,120],[86,180,86],[205,212,66],[255,250,205]];   // parte dal colore del pannello scuro: questo grafico resta scuro anche nel tema chiaro
const LUT=(()=>{const c=RAMP,L=new Uint8ClampedArray(1024);
  for(let i=0;i<256;i++){const f=i/255*(c.length-1),k=Math.min(c.length-2,Math.floor(f)),u=f-k;for(let j=0;j<3;j++)L[i*4+j]=c[k][j]+(c[k+1][j]-c[k][j])*u;L[i*4+3]=255}return L})();
$('ramp').style.background=`linear-gradient(90deg,${RAMP.map(c=>`rgb(${c})`).join(',')})`;
const off2=document.createElement('canvas');let hfast=false,hoff=0,hman=false,hC=null,hsel=null,hsc=null,zk='',ZN=[],hg={},goneV=[],dotV=[];
const lower=(L,t)=>{let a=0,b=L.length;while(a<b){const m=a+b>>1;L[m].t<t?a=m+1:b=m}return a};
function cols(T0,T1){const a=[],h0=H.length?H[0].t:Infinity;for(let i=lower(Hs,T0-12000);i<Hs.length&&Hs[i].t<=T1&&Hs[i].t<h0;i++)a.push(Hs[i]);for(let i=lower(H,T0-4000);i<H.length&&H[i].t<=T1;i++)a.push(H[i]);return a}
// volumi scambiati: per fetta di tempo (barre in basso) e per fetta di tempo e prezzo (cerchi)
const fetta=ms=>[1e4,3e4,6e4,12e4,3e5,6e5,18e5].find(d=>d>=ms/32)||18e5;
function traded(T0,T1,dt,rs){const bars=new Map(),dots=new Map();
  const bar=(k,s,b)=>{let e=bars.get(k);if(!e)bars.set(k,e=[0,0]);e[0]+=s;e[1]+=b};
  const eat=(t,cells)=>{const k=Math.floor(t/dt);for(const[b,c]of cells){bar(k,c[0],c[1]);const y=Math.floor(b/rs),i=k+'|'+y;let e=dots.get(i);if(!e)dots.set(i,e={k,s:0,b:0,pq:0,tq:0});const q=c[0]+c[1];e.s+=c[0];e.b+=c[1];e.pq+=(b+.5)/10*q;e.tq+=t*q}};
  if(dt<MIN&&T0>now()-FKEEP){for(let k=Math.floor(T0/5000);k*5000<=T1;k++){const c=fine.get(k);if(c)eat(k*5000+2500,c)}}
  else for(let m=Math.floor(T0/MIN)*MIN;m<=T1;m+=MIN){const k=mins.get(m);if(!k)continue;const full=m>=cover&&!gaps.some(q=>q.t0<m+MIN&&q.t1>=m);
    if(full){eat(m+3e4,k.cells);if(k.xc)eat(m+3e4,k.xc)}else if(k.v!==undefined)bar(Math.floor(m/dt),k.v-k.b,k.b)}
  return{bars,dots:[...dots.values()].map(e=>{const q=e.s+e.b;return{t:e.tq/q,p:e.pq/q,q,s:e.s,b:e.b}})}}
const exn=id=>id==='binance'?'Binance':X.find(x=>x.id===id).n;
function heat(){const c=C;C=TH.scuro;try{heat1()}finally{C=c}}
function heat1(){
  const{W,H:HH}=view,g=hx,wide=W>640;g.font=`700 13px ${F}`;const ax=last===null?58:Math.max(58,Math.ceil(g.measureText(px(last)).width)+10),bw=wide?128:62,pw=W-ax-bw,FTH=24,VH=wide?70:52,ph=HH-FTH-VH;
  g.fillStyle=C.bg;g.fillRect(0,0,W,HH);const ses=Core.session(mins,cfg(),now()),ms=S.hw*MIN,T1=now()-hoff,T0=T1-ms;if(!RQS){panel(ses);orders(ses)}
  if(last===null||ph<80)return;if(!RQS)$('msg').hidden=true;
  const CO=cols(T0,T1);
  // al passato si guarda il prezzo di allora
  let ref=last;if(hoff>0)ref=CO.at(-1)?.p??mins.get(Math.floor(T1/MIN)*MIN)?.c??last;
  if(hC===null||!hman&&Math.abs(ref-hC)>S.hr*.4)hC=Math.round(ref);
  const R=S.hr,fr=[1,2,5,10].find(f=>ph*f/(R*20)>=3.2)||10,Xh=t=>(t-T0)/ms*pw,Y=p=>ph/2-(p-hC)/R*ph/2,nr=R*20/fr,r0=Math.round((hC-R)*10);hg={T0,ms,pw,ph,R,xa:W-ax,ya:HH-FTH};
  // colonne: media delle letture che cadono nella stessa fetta di tempo
  const nb=Math.max(2,Math.min(Math.floor(pw),Math.ceil(ms/2000))),bt=ms/nb,sum=new Float32Array(nb*nr),cnt=new Uint16Array(nb),dur1=new Float64Array(nb);
  for(const c of CO){if(c.t<T0)continue;const b=Math.min(nb-1,Math.floor((c.t-T0)/bt)),z=r0-c.c0+HC;cnt[b]++;dur1[b]=Math.max(dur1[b],c.d);
    for(let j=0,k=z;j<nr;j++){let a=0;for(let i=0;i<fr;i++,k++)if(k>=0&&k<HN)a+=c.v[k];sum[b*nr+j]+=a}}
  const vals=[];for(let b=0;b<nb;b++)if(cnt[b])for(let j=0;j<nr;j++){const v=sum[b*nr+j]/=cnt[b];if(v>0&&(b*nr+j)%5===0)vals.push(v)}
  const sc=Core.scale(vals,S.hc);
  if(sc){hsc=hsc?{lo:hsc.lo+(sc.lo-hsc.lo)*.25,hi:hsc.hi+(sc.hi-hsc.hi)*.25,cut:hsc.cut+(sc.cut-hsc.cut)*.25}:sc;const ll=Math.log(hsc.lo),kk=255/(Math.log(hsc.hi)-ll);
    const im=new ImageData(nb,nr);let nx=-1;
    for(let b=nb-1,pv;b>=0;b--){let s=b;if(cnt[b])nx=b;else if(nx>=0&&(nx-b)*bt<=dur1[nx]*1.5+bt)s=nx;else{for(pv=b;pv>=0&&!cnt[pv]&&(b-pv)*bt<5000;)pv--;if(pv<0||!cnt[pv])continue;s=pv}   // una lettura vale per il tempo che copre, oltre resta vuoto
      for(let j=0;j<nr;j++){const v=sum[s*nr+j],q=v>0&&v>=hsc.cut?Math.max(0,Math.min(255,Math.round((Math.log(v)-ll)*kk)))*4:0,o=((nr-1-j)*nb+b)*4;im.data[o]=LUT[q];im.data[o+1]=LUT[q+1];im.data[o+2]=LUT[q+2];im.data[o+3]=255}}
    off2.width=nb;off2.height=nr;off2.getContext('2d').putImageData(im,0,0);g.imageSmoothingEnabled=false;g.drawImage(off2,0,0,pw,ph)}
  // libro alla fine del grafico: barre per prezzo, rosse in vendita e blu in acquisto
  const lc=CO.at(-1),bs=(R<=6?2:R<=13?5:R<=26?10:20)*(ph/(R<=6?50:40)<8?2:1);   // decimi di dollaro per barra
  if(lc&&T1-lc.t<20000){const n=Math.ceil(R*20/bs),B=[];let mx=1;for(let j=0;j<n;j++){let q=0;for(let i=0;i<bs;i++){const k=r0+j*bs+i-lc.c0+HC;if(k>=0&&k<HN)q+=lc.v[k]/10}const p=(r0+(j+.5)*bs)/10;B.push({p,q});mx=Math.max(mx,q)}
    const bh=ph*bs/(R*20);for(const b of B){if(!b.q)continue;g.fillStyle=b.p>lc.p?'#8c3f42':'#2f5f96';g.fillRect(pw+3,Y(b.p)-bh/2+.5,Math.max(1,b.q/mx*(bw-8)),Math.max(1,bh-1))}
    const U=[];g.font=`600 12px ${F}`;g.textBaseline='middle';g.textAlign='left';g.fillStyle=C.ink;
    for(const b of B.filter(b=>b.q>=mx*.3).sort((x,y)=>y.q-x.q)){const y=Y(b.p);if(U.length>=9||y<7||y>ph-7||U.some(u=>Math.abs(u-y)<15))continue;U.push(y);g.fillText(vol(b.q),pw+6,y+.5)}}
  g.fillStyle=C.line;g.fillRect(pw,0,1,ph+VH);g.fillRect(0,ph,W,1);
  // assi
  g.font=`12px ${F}`;g.textBaseline='middle';g.textAlign='left';const st=[1,2,5,10].find(k=>k/R*ph/2>=24)||10;
  for(let p=Math.ceil((hC-R)/st)*st;p<=hC+R;p+=st){const y=Y(p);if(y<8||y>ph-8||Math.abs(y-Y(last))<15)continue;g.fillStyle=ia(.10);g.fillRect(0,Math.round(y),pw,1);g.fillStyle=C.mute;g.fillText(px(p,shift()?1:0),W-ax+7,y)}
  const tk=[1,2,5,10,15,30,60,120,180].find(k=>k*MIN/ms*pw>=62)||180;g.textAlign='center';
  for(let t=Math.ceil(T0/(tk*MIN))*tk*MIN;t<=T1;t+=tk*MIN){const x=Xh(t);if(x<18||x>pw-18)continue;g.fillStyle=C.mute;g.fillText(hm(t),x,HH-FTH/2+1);g.fillStyle=ia(.35);g.fillRect(Math.round(x),ph+VH,1,4)}
  // volumi in basso: comprate sopra, vendute sotto
  const dt=fetta(ms),{bars}=traded(T0,T1,dt,R),my=ph+VH/2;let bm=1,sb=0,ss=0;for(const[k,[s,b]]of bars){if((k+1)*dt<=T0)continue;bm=Math.max(bm,s,b);sb+=b;ss+=s}
  g.save();g.beginPath();g.rect(0,ph+1,pw,VH);g.clip();for(const[k,[s,b]]of bars){const x=Xh(k*dt),w=Math.max(1,dt/ms*pw-1.5),u=(VH/2-4)/bm;g.fillStyle=C.buy;g.fillRect(x,my-b*u,w,b*u);g.fillStyle=C.sell;g.fillRect(x,my+1,w,s*u)}g.restore();
  g.textAlign='left';g.font=`600 13px ${F}`;for(const[y,c,q]of[[my-VH/4,C.buy,sb],[my+VH/4,C.sell,ss]]){g.fillStyle=c;g.fillRect(pw+6,y-4.5,9,9);g.fillStyle=C.ink;g.fillText(vol(q),pw+20,y+.5);g.fillStyle=C.mute;g.font=`12px ${F}`;g.fillText(y<my?'comprate':'vendute',W-ax-(wide?20:4),y+.5);g.font=`600 13px ${F}`}
  g.save();g.beginPath();g.rect(0,0,pw,ph);g.clip();
  // zone di imbalance, ricalcolate una volta al minuto
  if(S.hZ){const zz=Math.floor(now()/MIN)+'|'+(minId??0);if(zz!==zk){zk=zz;ZN=Core.zones(mins,5,5,Math.max(cover,now()-6*36e5),now(),(a,b)=>a>=cover&&!gaps.some(q=>q.t0<b&&q.t1>=a))}
    for(const z of ZN){const x0=Math.max(-2,Xh(z.t)),x1=Math.min(pw+2,Xh(z.end??T1+ms)),y0=Y(z.hi),y1=Y(z.lo);if(x1<=0||x0>=pw||y1<0||y0>ph)continue;
      const c=z.side>0?'51,140,237':'235,98,99';g.fillStyle=`rgba(${c},.12)`;g.fillRect(x0,y0,x1-x0,y1-y0);g.strokeStyle=`rgb(${c})`;g.lineWidth=1.5;g.strokeRect(x0+.5,y0+.5,x1-x0-1,Math.max(1,y1-y0-1))}}
  // range asiatico
  if(ses.hi!==null)for(const[p,n]of[[ses.hi,'Asia max'],[ses.lo,'Asia min']]){const y=Y(p);if(y<0||y>ph)continue;g.fillStyle=C.ink;g.fillRect(0,Math.round(y)-.5,pw,1.5)}
  // prezzo: chiusure al minuto finché non ci sono letture, poi una ogni 2 secondi
  const L=[],h0=H.length?H[0].t:Infinity;for(let m=Math.floor(T0/MIN)*MIN-MIN;m<=T1;m+=MIN){const k=mins.get(m);if(k&&k.c!==undefined&&m+MIN<h0)L.push([m+MIN,k.c])}
  if(S.hw<=60)for(let i=Math.max(0,lower(H,T0)-1);i<H.length&&H[i].t<=T1;i++)L.push([H[i].t,H[i].p]);else for(let m=Math.max(Math.floor(T0/MIN)*MIN,Math.ceil(h0/MIN)*MIN);m+MIN<=T1;m+=MIN){const c=mins.get(m)?.c;if(c!==undefined&&m+MIN>=h0)L.push([m+MIN,c])}
  if(!hoff)L.push([now(),last]);
  for(const[w,c]of[[4.5,ba(.8)],[2,'#ffffff']]){g.beginPath();let pt=0;L.forEach(([t,p],i)=>{i&&t-pt<3*MIN?g.lineTo(Xh(t),Y(p)):g.moveTo(Xh(t),Y(p));pt=t});g.lineWidth=w;g.strokeStyle=c;g.lineJoin='round';g.stroke()}
  // da dove ci sono gli ordini
  const fc=Hs[0]||H[0],f0=fc&&fc.t-fc.d;if(f0&&Xh(f0)>30&&Xh(f0)<pw){const x=Xh(f0);g.fillStyle=C.mute;for(let y=0;y<ph;y+=7)g.fillRect(Math.round(x),y,1,3);const t='ordini da qui';g.font=`12px ${F}`;g.textAlign='left';const w=g.measureText(t).width+10,lx=Math.min(pw-w,x);g.fillStyle=C.line;g.fillRect(lx,2,w,17);g.fillStyle=C.ink;g.fillText(t,lx+5,11)}
  // bolle: i maggiori volumi del periodo, quante lo decide la misura scelta; il colore è di chi ha spinto di più
  // la fetta di tempo è larga almeno quanto un cerchio: così non si accavallano e il prezzo resta visibile
  const dd=[1e4,15e3,3e4,6e4,12e4,3e5,6e5,9e5,18e5,36e5].find(d=>d/ms*pw>=(wide?30:25))||36e5,dots=S.hB?traded(Math.floor(T0/dd)*dd,T1,dd,R).dots:[];
  dotV=S.hB?dots.filter(d=>d.t>=T0&&d.t<=T1&&Math.abs(d.p-hC)<=R).sort((a,b)=>b.q-a.q).slice(0,HBN[S.hbq][wide?0:1]):[];
  const rm=Math.min(wide?20:15,dd/ms*pw*.56)-2;
  {const M=[];for(const d of dotV){const k=Math.floor(d.t/dd),e=M.find(e=>e.k===k&&Math.abs(Y(e.p)-Y(d.p))<rm*1.9);if(e){const q=e.q+d.q;e.p=(e.p*e.q+d.p*d.q)/q;e.t=(e.t*e.q+d.t*d.q)/q;e.s+=d.s;e.b+=d.b;e.q=q}else M.push({...d,k})}dotV=M.sort((a,b)=>b.q-a.q)}   // cerchi uno sull'altro nella stessa fetta: uno solo
  if(dotV.length){const mx=dotV[0].q;g.textAlign='center';g.font=`600 11px ${F}`;for(const d of dotV){const z=2+rm*Math.sqrt(d.q/mx);d.z=z;const x=Xh(d.t),y=Y(d.p);g.beginPath();g.arc(x,y,z,0,7);g.fillStyle=d.b>=d.s?'rgba(27,100,190,.88)':'rgba(176,56,58,.88)';g.fill();g.lineWidth=1;g.strokeStyle='rgba(255,255,255,.85)';g.stroke();
      if(z>=11){g.fillStyle='#fff';g.fillText(vol(d.q),x,y+.5)}}}
  goneV=S.hW?gone.filter(e=>e.t>=T0&&e.t<=T1&&Math.abs(e.p-hC)<=R).sort((a,b)=>b.q-a.q).slice(0,wide?30:14):[];
  for(const e of goneV){const x=Xh(e.t),y=Y(e.p);if(e.eaten){g.fillStyle=C.bg;g.fillRect(x-5.5,y-5.5,11,11);g.fillStyle='#fff';g.fillRect(x-4,y-4,8,8)}
    else for(const[w,c]of[[5,C.bg],[2.25,'#fff']]){g.beginPath();g.moveTo(x-4,y-4);g.lineTo(x+4,y+4);g.moveTo(x+4,y-4);g.lineTo(x-4,y+4);g.lineWidth=w;g.strokeStyle=c;g.stroke()}}
  if(ses.hi!==null)for(const[p,n]of[[ses.hi,'Asia max'],[ses.lo,'Asia min']]){const y=Y(p);if(y<0||y>ph)continue;const t=`${n} ${px(p)}`;g.font=`600 12px ${F}`;g.textAlign='left';g.fillStyle=C.ink;g.fillRect(2,y-8,g.measureText(t).width+10,16);g.fillStyle=C.bg;g.fillText(t,7,y+.5)}
  paint(g,Xh,Y,{pw,top:0,ph,lite:true});
  if(hsel){const x=Xh(hsel.t),y=Y(hsel.p);g.strokeStyle=C.ink;g.lineWidth=1;g.setLineDash([2,3]);g.beginPath();g.moveTo(x,0);g.lineTo(x,ph);g.moveTo(0,y);g.lineTo(pw,y);g.stroke();g.setLineDash([])}
  g.restore();
  const y=Y(last);if(y>0&&y<ph){g.fillStyle=C.ink;g.fillRect(W-ax,y-9,ax,18);g.fillStyle=C.bg;g.font=`700 13px ${F}`;g.textAlign='left';g.fillText(px(last),W-ax+4,y+.5)}
  if(RQS)overlay();else hread()}

const wallsNow=()=>BK.flatMap(b=>b.ok?[...b.W.values()].filter(w=>now()-w.t0>=Core.WALL&&w.low===0).map(w=>({n:b.n,s:w.s,q:w.q,p:(w.px??(w.k+.5)/2)-b.sh,nat:w.px??w.k/2,t0:w.t0})):[]).sort((a,b)=>b.q-a.q);
const dur=x=>x<9e4?Math.round(x/1000)+'\u00a0s':x<54e5?Math.round(x/6e4)+'\u00a0min':(x/36e5).toFixed(1)+'\u00a0h';
const muriH=L=>L.map(w=>`<dt>${px(w.p,1)}</dt><dd class="m">${w.s==='a'?'vendita':'acquisto'}, ${w.n}, da ${dur(now()-w.t0)}</dd><dd class="q">${vol(w.q)} once</dd>`).join('');
const grossiH=n=>{const G=big.filter(b=>b.t>now()-36e5).sort((a,b)=>b.q-a.q).slice(0,n);return G.length?G.map(b=>`<li><span>${hm(b.t)}</span><div><b>${vol(b.q)} once ${b.sell?'vendute':'comprate'}</b><span>a ${px(b.p,1)} su ${exn(b.id)}</span></div></li>`).join(''):'<li class="solo">Ancora nessuno.</li>'};
function orders(ses){
  const L=wallsNow().slice(0,6);put3($('mu'),muriH(L));
  const mt=L.length?'Prezzi sulla scala di Binance: gli altri exchange quotano un po\' diverso, quindi un muro a 3600 può comparire a 3601.':H.length?now()-hFrom<Core.WALL+4000?'Serve un minuto per riconoscere i primi.':'Nessun muro in questo momento.':'Raccolgo i primi ordini…';if($('mup').textContent!==mt)$('mup').textContent=mt;
  put3($('mv'),gone.length?gone.slice(-8).reverse().map(e=>`<li><span>${hm(e.t)}</span><div><b>${px(e.p,1)}, ${e.eaten?'mangiato':'ritirato'}</b><span>${vol(e.q)} once in ${e.s==='a'?'vendita':'acquisto'} su ${e.n}, ${e.eaten?`${vol(e.hit)} scambiate lì`:e.d<.3?'appena il prezzo è arrivato lì':`con il prezzo a ${e.d.toFixed(1)} $`}</span></div></li>`).join(''):'<li class="solo">Ancora nessuno.</li>');
  const c=H.at(-1),near=p=>{let s=0;if(c){const k=r10(p);for(let i=k-10;i<=k+10;i++){const j=i-c.c0+HC;if(j<0||j>=HN)return null;s+=c.v[j]/10}}return c?s:null};
  const A=ses.hi!==null&&ses.phase!=='weekend'?[['Massimo',ses.hi],['Minimo',ses.lo]]:[];
  put3($('ar'),A.map(([n,p],i)=>{const q=near(p);return`<dt>${n}</dt><dd class="m">${px(p)}, ${Math.abs(p-last).toFixed(1)} $ ${p>last?'sopra':'sotto'}</dd><dd class="q">${q===null?'troppo lontano':vol(q)+' once'}</dd>`}).join(''));
  const at=A.length?'Once in attesa entro circa un dollaro dal livello.':'Il range asiatico compare appena arriva lo storico di Binance.';if($('arp').textContent!==at)$('arp').textContent=at;
  put3($('bg'),grossiH(5));
  const f0=(Hs[0]||H[0])?.t,mm=mem==='no'?'Questo browser non mi lascia salvare: chiudendo la pagina gli ordini si perdono.':f0?`In memoria dalle ${hm(f0)}${now()-f0>12*36e5&&new Date(f0).getDate()!==new Date().getDate()?' di ieri':''}. Restano salvati in questo browser per 24 ore.`:'Restano salvati in questo browser per 24 ore.';if($('memo').textContent!==mm)$('memo').textContent=mm;
  put3($('bks'),BK.map(b=>b.n+': '+(b.ok?b.part?'collegato, libro parziale':'collegato':b.try>1?'non raggiungibile da questa rete':'collegamento…')).join('. ')+'.')}
function hread(){
  let h='Tocca il grafico per leggere quante once aspettano a quel prezzo.';
  if(hsel){const L=cols(hsel.t-11000,hsel.t+11000).sort((a,b)=>Math.abs(a.t-hsel.t)-Math.abs(b.t-hsel.t)),c=L[0],k=Math.floor(hsel.p*2+1e-6)*5,d=(t,p)=>Math.hypot((t-hsel.t)/hg.ms*hg.pw,(p-hsel.p)/hg.R*hg.ph/2);
    let q=0;if(c)for(let i=0;i<5;i++){const j=k+i-c.c0+HC;if(j<0||j>=HN)q=NaN;else q+=c.v[j]/10}
    h=`<b>${hm(hsel.t)}</b> · tra ${px(k/10,1)} e ${px(k/10+.5,1)}: ${!c||isNaN(q)?'nessuna lettura degli ordini':`<b>${vol(q)}</b> once in attesa`}`;
    const b=dotV.filter(b=>d(b.t,b.p)<=Math.max(14,b.z)).sort((a,z)=>d(a.t,a.p)-d(z.t,z.p))[0],e=goneV.filter(e=>d(e.t,e.p)<16).sort((a,z)=>d(a.t,a.p)-d(z.t,z.p))[0];
    if(b)h+=`<br>Scambiate lì vicino: <b>${vol(b.b)}</b> comprate, <b>${vol(b.s)}</b> vendute.`;
    if(e)h+=`<br>Muro di <b>${vol(e.q)}</b> once su ${e.n}, ${e.eaten?'mangiato':'ritirato'}.`}
  if($('hread').innerHTML!==h)$('hread').innerHTML=h}

// confronto tra gli scambi ricostruiti e il volume ufficiale della candela
function quality(){let a=0,b=0,n=0;const lim=Math.floor(now()/MIN)*MIN;
  for(const[t,m]of mins)if(m.v!==undefined&&t>=cover&&t<lim&&!gaps.some(g=>g.t0<t+MIN&&g.t1>=t)){n++;b+=m.v;for(const c of m.cells.values())a+=c[0]+c[1]}
  if(n>=3&&b>0){const r=a/b*100;$('qual').textContent=`Controllo in corso: su ${n} minuti completi il footprint ricostruisce il ${r.toFixed(1)}% del volume ufficiale di Binance.${Math.abs(r-100)>2?' Lo scarto è alto: prendi i numeri con cautela.':''}`}}

