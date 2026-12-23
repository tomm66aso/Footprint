/* ---- testi ---- */
const verso=d=>d>0?'al rialzo':'al ribasso';
let lvK='',lvV={poc:null,y:null};
function levels(s){                          // ricalcolati una volta al minuto
  const k=[Math.floor(now()/MIN),h1.size,mins.size,s.aS,s.aE].join();if(k!==lvK){lvK=k;const wk=s.phase==='weekend'||s.phase==='pre';
    lvV={poc:wk||s.hi===null?null:Core.pocOf(mins,s.aS,Math.min(s.aE,now()),5),y:Core.prevDay(h1,now())}}
  return lvV}
let typK=0,typV=null;const typ=()=>{const w=S.sTf*MIN,k=w+Math.floor(now()/6e5);if(k!==typK||typV===null){typK=k;typV=Core.typical(OI.binance,w)}return typV};
const NOMI={compratori:'compratori nuovi',venditori:'venditori nuovi',short:'short che chiudono',long:'long che chiudono',ferme:'posizioni quasi ferme'};
const p2=x=>{const v=Math.abs(x*100);return v<.005?'0%':(x>0?'+':'−')+v.toFixed(2)+'%'};
const once=v=>v>0&&v<.05?'meno di 0.1':vol(v)+' once';
const visto=(a,b)=>lqFrom&&lqFrom<=a+2000;     // la pagina era aperta per tutta la candela
const retro=e=>{const mv=Core.oiMove(OI,e.t,Math.min(e.end,now())),k=Core.behind(e.dir,mv,typ());let t=k?` Dietro: ${NOMI[k]} (posizioni aperte ${p2(mv.pct)}).`:'';
  if(visto(e.t)){const q=Core.liqSum(mins,e.t,e.end);if(q.sh>=1||q.lg>=1)t+=` Liquidate ${[q.sh>=1?vol(q.sh)+' once di short':'',q.lg>=1?vol(q.lg)+' once di long':''].filter(Boolean).join(' e ')}.`}
  return t};
const acc=e=>{const a=accord(e.t,e.end,e.dir);return a.tot>1?` Accordo: ${a.ok} exchange su ${a.tot} spingono nella stessa direzione.`:''};
const riga=e=>({confermata:`Chiude a ${px(e.c)}, fuori dal range, con delta ${sgn(e.d)} once (${pct(e.d/e.v)} del volume).`,
  assorbita:`Tocca ${px(e.ext)} con delta ${sgn(e.d)} once (${pct(e.d/e.v)}), poi richiude dentro a ${px(e.c)}.`,
  debole:`${e.out?'Chiude fuori a':'Tocca '+px(e.ext)+' e chiude a'} ${px(e.c)}, ma il delta è solo ${pct(e.d/e.v)} del volume.`})[e.kind];
let pk='',ek='',SIG={k:'wait',h:'In attesa dei dati',p:'Il range asiatico compare appena arriva lo storico.'},EVH='';
function panel(s){
  let k='wait',h='',p='',b='';const R=s.hi!==null?`${px(s.lo)} – ${px(s.hi)}`:'';
  const e=s.events.at(-1);
  if(s.phase==='weekend'){h='Mercato dell\'oro chiuso';p='Nel weekend il perpetual scambia lo stesso, ma senza il COMEX aperto non leggo rotture.'}
  else if(s.phase==='pre'){h='Prima dell\'Asia';p=`Il range asiatico parte alle ${S.aS}.`}
  else if(s.phase==='nodata'){h='Range asiatico non disponibile';p=hist==='err'?'Binance non manda lo storico a questa connessione. Prova da un\'altra rete o senza VPN.':'Aspetto lo storico di Binance.'}
  else if(s.phase==='asia'){h='Range asiatico in formazione';p=`Per ora ${R}. Si chiude alle ${S.aE}.`}
  else if(s.live){h=`Rottura ${verso(s.live.dir)} in corso`;b=`Candela delle ${hm(s.live.t)}, si decide alle ${hm(s.live.end)}. Delta per ora ${pct(s.live.v?s.live.d/s.live.v:0)} del volume.`;p=b+acc(s.live)+retro(s.live)}
  else if(e){k=e.kind+e.dir;h=`Rottura ${verso(e.dir)} ${e.kind}`;b=`Candela delle ${hm(e.t)}. ${riga(e)}`;p=b+acc(e)+retro(e)}
  else{h=s.phase==='after'?'Nessuna rottura stamattina':'Prezzo dentro il range';
    p=s.phase==='after'?`Range asiatico ${R}. Finestra di Londra chiusa alle ${S.lE}.`
      :last!==null?`Range ${R}. Mancano ${Math.max(0,s.hi-last).toFixed(1)} $ al massimo e ${Math.max(0,last-s.lo).toFixed(1)} $ al minimo.`:`Range ${R}.`}
  {const n=groups(now(),now()+36e5).find(g=>g.k===2);if(n)p+=` Alle ${hm(n.t)} dati USA: ${n.L.map(e=>e.s).join(', ')}.`}
  if(s.cover!==undefined&&s.cover<.97&&s.phase!=='asia'&&s.hi!==null)p+=' Attenzione: mancano alcuni minuti della notte.';
  SIG={k,h,p:b||p};const key=k+h+p;if(key!==pk){pk=key;const g=$('sig');g.dataset.s=k;g.firstElementChild.textContent=h;g.lastElementChild.textContent=p}
  const li=s.events.length?s.events.map(e=>`<li><span>${hm(e.t)}</span><div><b>${e.dir>0?'▲ Rialzo':'▼ Ribasso'}, ${e.kind}</b><span>${riga(e)}${acc(e)}${retro(e)}</span></div></li>`).reverse().join(''):'<li class="solo">Ancora nessuna.</li>';
  EVH=li;if(li!==ek){ek=li;$('ev').innerHTML=li}}

// pannello: quota di delta per exchange nella candela del segnale in corso
const who=()=>{const d=whoD();$('whoh').textContent=d.t;put3($('who'),d.h);put3($('whop'),d.p)};
function whoD(){
  const w=S.sTf*MIN,a0=Math.floor(now()/w)*w,st=Math.ceil(Math.max(0,...X.map(x=>x.start||0))/MIN)*MIN,a=st>a0&&st<now()?st:a0,z=a0+w,R=[{n:'Binance',on:live,...Core.share(mins,'binance',a,z)}];
  for(const x of X)R.push({n:x.n,on:x.ok,no:!x.start&&(x.try||0)>1,...Core.share(mins,x.id,a,z)});
  const V=R.filter(e=>e.on&&e.v>0),up=V.filter(e=>e.s>=.02).length,dn=V.filter(e=>e.s<=-.02).length;
  const t=V.length<2?'Chi spinge adesso':up>dn?`Comprano in ${up} su ${V.length}`:dn>up?`Vendono in ${dn} su ${V.length}`:'Nessuno prevale';
  const h=R.map(e=>e.on&&e.v>0?`<li><span>${e.n}</span><div class="t"><i style="${e.d>=0?'left:50%':'right:50%'};width:${Math.min(50,Math.abs(e.s)/.4*50).toFixed(1)}%;background:var(--${e.d>=0?'buy':'sell'})"></i></div><b>${pct(e.s)}</b><s>${vol(e.v)}</s></li>`
    :`<li><span>${e.n}</span><em>${e.on?'Collegato, nessuno scambio ancora':e.no?'Non raggiungibile da questa rete':'Collegamento…'}</em></li>`).join('');
  const p=`Delta in percentuale del volume e once scambiate, ${a>a0?`dalle ${hm(a)}: prima di allora la pagina non era aperta`:`candela delle ${hm(a)}`}.`;
  return{t,h,p}}

// pannello: chi c'è dietro la candela del segnale in corso
function dietro(){const d=dietroD(($('oi').clientWidth||312));if(!d)return;$('dieh').textContent=d.t;put3($('dl'),d.h);put3($('diep'),d.p+(d.g?` La linea è l'andamento su Binance dalle ${S.aS}.`:''));
  const sv=$('oi');sv.toggleAttribute('hidden',!d.g);if(d.g){sv.setAttribute('viewBox',`0 0 ${sv.clientWidth||312} 58`);put3(sv,d.g)}}
function dietroD(W,H=58){
  const w=S.sTf*MIN,a=Math.floor(now()/w)*w,b=Core.bar(mins,a,S.sTf);if(!b)return;
  const dir=b.c>=b.o?1:-1,mv=Core.oiMove(OI,a,now()),ty=typ(),k=Core.behind(dir,mv,ty),q=Core.liqSum(mins,a,a+w),v=visto(a);
  const t=k?NOMI[k][0].toUpperCase()+NOMI[k].slice(1):'Chi c\'è dietro';
  const h=`<dt>Posizioni aperte</dt><dd>${mv.n?`${p2(mv.pct)}`:'in arrivo'}</dd><dt>Short liquidati</dt><dd>${v||q.sh?once(q.sh):'–'}</dd><dt>Long liquidati</dt><dd>${v||q.lg?once(q.lg):'–'}</dd>`;
  const p=`Candela delle ${hm(a)}, prezzo ${dir>0?'in salita':'in discesa'}.${mv.n?` Posizioni di ${mv.n===1?'un exchange':mv.n+' exchange'}${ty?`; di solito in ${S.sTf} minuti si muovono dello ${(ty*100).toFixed(2)}%`:''}.`:''}${v?'':' Le liquidazioni si contano da quando hai aperto la pagina.'}`;
  // andamento su Binance dall'inizio della notte
  const s0=Core.at(Core.localDay(now()),cfg().aS),A=(OI.binance||[]).filter(d=>d[0]>=s0);let g='';
  if(A.length>5){const lo=Math.min(...A.map(d=>d[1])),hi=Math.max(...A.map(d=>d[1])),X1=t=>(W-62)*(t-A[0][0])/(A.at(-1)[0]-A[0][0]),Y1=v=>6+(H-12)*(1-(v-lo)/(hi-lo||1)),z=A.at(-1);
    g=`<path d="${A.map((d,i)=>(i?'L':'M')+X1(d[0]).toFixed(1)+' '+Y1(d[1]).toFixed(1)).join('')}" fill="none" stroke="var(--mute)" stroke-width="2"/><circle cx="${X1(z[0])}" cy="${Y1(z[1])}" r="4" fill="var(--ink)"/><text x="${W}" y="${Math.max(12,Math.min(H-4,Y1(z[1])+4))}" text-anchor="end" fill="var(--ink)" font-size="13" font-weight="600">${p2(z[1]/A[0][1]-1)}</text>`}
  return{t,h,p,g,k}}

// scala dei livelli, dal più alto al più basso, con il prezzo al suo posto
function ladder(s,l){const h=ladD(s,l);put3($('lad'),h);$('ladp').hidden=!!h}
// max: quante righe ci stanno; si tengono le più vicine al prezzo
function ladD(s,l,max){
  const L=[];if(l.y)L.push([(l.y.fri?'Venerdì':'Ieri')+', massimo',l.y.hi],[(l.y.fri?'Venerdì':'Ieri')+', minimo',l.y.lo]);
  if(s.hi!==null&&s.phase!=='weekend')L.push(['Asia, massimo',s.hi],['Asia, minimo',s.lo]);if(l.poc!==null)L.push(['POC della notte',l.poc,1]);
  {const V=area();if(V)L.push(['Area di valore, alto',V.hi,1],['POC di oggi',V.poc,1],['Area di valore, basso',V.lo,1])}
  const any=L.length;if(max&&last!==null&&L.length>=max){L.sort((a,b)=>Math.abs(a[1]-last)-Math.abs(b[1]-last));L.length=Math.max(1,max-1)}if(any&&last!==null)L.push(['Prezzo adesso',last,2,1]);
  const h=L.sort((a,b)=>b[1]-a[1]).map(([n,p,d,now])=>`<dt${now?' class="now"':''}>${n}</dt><dd${now?' class="now"':''}>${px(p,d||2)}</dd><dd class="q${now?' now':''}">${now?'':(p>=last?'+':'−')+Math.abs(p-last).toFixed(1)+' $'}</dd>`).join('');
  return h}

let selRow=null;
function reading(){
  const el=$('read');let h;
  if(sel!==null){const b=Core.bar(mins,sel,S.tf,false,0,S.all);
    if(b){h=`<b>${hm(b.t)}–${hm(b.t+S.tf*MIN)}</b> · Delta <b>${sgn(b.d)}</b> (${pct(b.v?b.d/b.v:0)}) · Volume <b>${vol(b.v)}</b>${(q=>q===null?'':` (${fmtX(q)} il solito)`)(rel(b.t,S.all?Core.bar(mins,b.t,S.tf):b))} · Max <b>${px(b.h)}</b> · Min <b>${px(b.l)}</b>`;
      if(S.colW>=26&&complete(b)){const f=Core.bar(mins,sel,S.tf,true,step,S.all).rows,P=Core.poc(f),st=step/10;
        if(P!==null)h+=` · POC <b>${px(P*st,1)}</b>`;
        const c=selRow!==null&&f.get(Math.floor(selRow/st+1e-6));
        if(c)h+=`<br>Tra ${px(Math.floor(selRow/st+1e-6)*st,1)} e ${px((Math.floor(selRow/st+1e-6)+1)*st,1)}: vendite <b>${vol(c[0])}</b>, acquisti <b>${vol(c[1])}</b>`}}}
  if(h&&S.ab&&S.colW>=26&&sel+S.tf*MIN<=now()&&complete({t:sel})){const A=abs(sel);if(A)h+=`<br>Spinta assorbita: ${A>0?'molti acquisti sui massimi, ma il prezzo ha chiuso in basso':'molte vendite sui minimi, ma il prezzo ha chiuso in alto'}.`}
  if(h&&S.all){const k=X.filter(x=>xFull(x,sel,Math.min(now(),sel+S.tf*MIN))).length;h+=k===X.length?'':k?`<br>Candela con Binance e ${k} altri exchange su ${X.length}.`:'<br>Candela con i soli dati di Binance.'}
  if(h){const q=Core.liqSum(mins,sel,sel+S.tf*MIN);if(q.sh||q.lg)h+=`<br>Liquidati: ${q.sh?`<b>${vol(q.sh)}</b> once di short`:''}${q.sh&&q.lg?', ':''}${q.lg?`<b>${vol(q.lg)}</b> once di long`:''}`}
  if(!h){h='Tocca una candela per leggere i suoi numeri.'}
  if(hist==='err'&&live&&minId!==null)h+=`<br>Binance non manda lo storico a questa connessione: il footprint parte dalle ${hm(cover)}.`;
  else if(live&&minId!==null&&(gaps.length||(cover>wantFrom()&&!exhausted)))h+=`<br>Carico il dettaglio dei prezzi, per ora dalle ${hm(gaps.length?gaps[0].t1:cover)}.`;
  else if(exhausted&&cover>wantFrom())h+=`<br>Dettaglio dei prezzi disponibile dalle ${hm(cover)}.`;
  if(el.innerHTML!==h)el.innerHTML=h}

// vista di controllo, solo aprendo la pagina con #controllo: posizioni aperte per exchange, ultimi valori diversi ricevuti
function control(){if(location.hash!=='#controllo')return;
  if(hmOn){$('ctl2').hidden=false;$('ctl2').textContent=BK.map(b=>{const B=[...b.bid.keys()].sort((x,y)=>y-x),A=[...b.ask.keys()].sort((x,y)=>x-y);return`${b.id} ok:${b.ok} livelli ${B.length}/${A.length} ${B[0]} | ${A[0]} scarto ${b.sh} fino a ${B.at(-1)} / ${A.at(-1)}\n`+[...b.W.values()].sort((x,y)=>y.q-x.q).slice(0,5).map(w=>`  ${w.s==='a'?'vende':'compra'} ${w.k/2} ${w.q.toFixed(1)} colpito ${w.H.reduce((a,h)=>a+h[1],0).toFixed(1)} da ${dur(now()-w.t0)}`).join('\n')}).join('\n')+`\nsoglia scambi grossi ${bigThr.toFixed(1)} su ${sizes.length}, letture ${H.length} e ${Hs.length}, memoria ${mem} ${memT?Math.round((now()-memT)/1000)+' s fa':''}`}
const e=$('ctl');e.hidden=false;
  e.textContent=Object.keys(OI).map(id=>id+' '+OI[id].at(-1)[1].toFixed(2)+'\n'+(raw[id]||[]).slice(-14).map(d=>'  '+new Date(d[0]).toISOString().slice(14,23)+' '+d[1].toFixed(2)).join('\n')).join('\n')}
