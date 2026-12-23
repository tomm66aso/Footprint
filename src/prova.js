/* ---- prova sullo storico ---- */
let m5=null,m5to=0;
async function load5(tick){
  const step=1500*5*MIN,s0=Date.UTC(2026,0,5),to=now(),Q=[];for(let a=s0;a<to;a+=step)Q.push(a);
  const M=new Map(),n=Q.length;let done=0;
  const one=async a=>{for(let k=0;;k++)try{return await get(`klines?symbol=${SYM}&interval=5m&startTime=${a}&limit=1500`)}
    catch(e){if(k>=2)throw e;await new Promise(r=>setTimeout(r,Math.max(1200*(k+1),pausedTill-now())))}};
  const work=async()=>{while(Q.length){const a=Q.shift();for(const k of await one(a))M.set(k[0],{o:+k[1],h:+k[2],l:+k[3],c:+k[4],v:+k[5],b:+k[9]});tick(++done/n)}};
  await Promise.all([work(),work(),work(),work()]);
  return[M,to]}
const fr=v=>(v>=0?'+':'−')+Math.abs(v).toFixed(2)+'R',dm=d=>new Date(d).toLocaleDateString('it-IT',{timeZone:'UTC',day:'numeric',month:'short'}),
  opt=()=>({rr:S.rr,exit:Core.toMin(S.exit),cost:S.cost});
const NAMES={conf:['Confermata','a favore della rottura'],fuori:['Tutte le chiusure fuori','senza guardare il delta'],deb:['Debole, chiusa fuori','a favore della rottura'],ass:['Assorbita','contro la rottura'],rien:['Tutti i rientri','contro, senza guardare il delta']};
let btTxt='';
function btCalc(){
  if(!m5)return;const c=cfg(),o=opt(),{days,bad}=Core.collect(m5,c,Date.UTC(2026,0,5),m5to,o.exit),R={};
  for(const k in NAMES)R[k]=Core.rule(m5,days,k,c.thr,o);
  const f=R.conf,w=R.deb,v=Core.versus(f,w),few=f.n<30;
  const h=few?'Troppo pochi casi per decidere':f.lo>0?'La rottura confermata ha guadagnato':f.hi<0?'La rottura confermata ha perso':'Nessun vantaggio dimostrato';
  const p1=`Su ${days.length} mattine, ${f.n} rotture confermate. Risultato medio ${fr(f.avg)} a trade, con margine di errore da ${fr(f.lo)} a ${fr(f.hi)}.`;
  const p2=f.n<20||w.n<20?'Le rotture deboli o confermate sono troppo poche per dire se il delta aiuta.'
    :v.lo>0?`Il delta aiuta: le confermate rendono ${fr(v.d)} più delle deboli.`
    :v.hi<0?`Il delta peggiora le cose: le confermate rendono ${fr(v.d)} rispetto alle deboli.`
    :`Il delta non aggiunge un vantaggio misurabile: la differenza tra confermate e deboli è ${fr(v.d)}, dentro il margine di errore.`;
  const[a,b,d]=$('btv').children;a.textContent=h;b.textContent=p1;d.textContent=p2;
  // regole, con margine di errore sulla stessa scala
  const m=Math.max(.3,...Object.values(R).filter(r=>r.n>1).map(r=>Math.max(Math.abs(r.lo),Math.abs(r.hi)))),q=x=>50+Math.max(-1,Math.min(1,x/m))*50;
  $('rls').innerHTML='<div class="rl h"><span style="text-align:start">Regola</span><span>Trade</span><span>Vinti</span><span>Media</span></div>'+Object.entries(R).map(([k,r])=>`<div class="rl"><b>${NAMES[k][0]}<br><span style="font-weight:400;color:var(--mute);font-size:14px">${NAMES[k][1]}</span></b><span>${r.n}</span><span>${r.n?Math.round(r.win*100)+'%':'–'}</span><span><b>${r.n?fr(r.avg):'–'}</b></span>${r.n>1?`<div class="w"><u style="left:50%"></u><i style="left:${q(r.lo)}%;width:${q(r.hi)-q(r.lo)}%"></i><b style="left:${q(r.avg)}%"></b></div>`:''}</div>`).join('');
  btDays=days;btR=R;equity();
  // soglie: si scelgono sui primi due terzi, si giudicano sull'ultimo terzo
  const T=Core.thresholds(m5,days,[0,.025,.05,.075,.1,.15],o),B=T.best,pc=t=>+(t*100).toFixed(1)+'%';
  $('thp').textContent=!B?'Servono più casi per scegliere una soglia.':`Sui mesi fino al ${dm(T.split-Core.DAY)} la migliore è ${pc(B.t)} (${fr(B.a.avg)}). Nei mesi dopo, che non ha visto, ha fatto ${B.b.n?fr(B.b.avg)+' su '+B.b.n+' trade':'nessun trade'}. ${B.b.n<15?'Sono pochi per fidarsi.':B.b.avg>0&&B.b.lo>0?'Ha tenuto anche lì.':B.b.avg>0?'È rimasta positiva, ma dentro il margine di errore.':'Non ha tenuto: sceglierla sarebbe adattarsi al passato.'}`;
  $('tht').innerHTML=`<table><tr><th>Delta minimo</th><th>Trade</th><th>Primi mesi</th><th>Trade</th><th>Ultimi mesi</th></tr>${T.rows.map(r=>`<tr class="${r===B?'on':''}"><td>${pc(r.t)}</td><td>${r.a.n}</td><td>${r.a.n?fr(r.a.avg):'–'}</td><td>${r.b.n}</td><td>${r.b.n?fr(r.b.avg):'–'}</td></tr>`).join('')}</table>`;
  const tb=$('thb');tb.hidden=!B||Math.abs(B.t-c.thr)<1e-9||!(B.a.avg>0&&B.b.avg>0);if(B){tb.textContent=`Usa ${pc(B.t)} nella pagina`;tb.onclick=()=>{S.thr=+(B.t*100).toFixed(1);$('thr').value=S.thr;save();dirty=true;btCalc()}}
  $('btn2').textContent=`Periodo: ${days.length?dm(days[0].d)+' – '+dm(days.at(-1).d):'nessuno'}. Esclusi i weekend${bad?` e ${bad} mattine con dati incompleti`:''}. Non esclude festivi e giorni di notizie. Il delta è quello del solo perpetual Binance.`;
  btTxt=['FOOTPRINT ORO, prova sullo storico',`Asia ${S.aS}-${S.aE}, Londra fino ${S.lE}, segnale ${S.sTf}m, delta minimo ${S.thr}%`,`Obiettivo ${S.rr||'nessuno'}, uscita ${S.exit}, costo ${S.cost}$. Mattine ${days.length}, scartate ${bad}`,
    ...Object.entries(R).map(([k,r])=>`${NAMES[k][0]}: n ${r.n}, vinti ${Math.round(r.win*100)}%, media ${fr(r.avg)} [${fr(r.lo)}; ${fr(r.hi)}], somma ${fr(r.sum)}, calo max ${r.dd.toFixed(1)}R`),
    `Confermate meno deboli: ${fr(v.d)} [${fr(v.lo)}; ${fr(v.hi)}]`,...T.rows.map(r=>`Soglia ${pc(r.t)}: primi n ${r.a.n} ${fr(r.a.avg)}, ultimi n ${r.b.n} ${fr(r.b.avg)}`)].join('\n');
  $('btr').hidden=false}
let btDays=[],btR=null;
function equity(){
  const sv=$('eq'),W=sv.clientWidth,H=230;if(!btR||!W||!btDays.length)return;
  const path=k=>{let c=0,i=0;const t=btR[k].tr;return btDays.map(g=>{if(i<t.length&&t[i].d===g.d)c+=t[i++].r;return c})};
  const A=path('conf'),B=path('fuori'),all=[...A,...B,0],hi=Math.max(...all),lo=Math.min(...all),pad=(hi-lo)*.08||1,n=btDays.length;
  const PL=44,PR=8,x=i=>PL+(W-PL-PR)*(n>1?i/(n-1):0),y=v=>12+(H-40)*(1-(v-lo+pad)/(hi-lo+2*pad)),ln=a=>a.map((v,i)=>(i?'L':'M')+x(i).toFixed(1)+' '+y(v).toFixed(1)).join('');
  const raw=(hi-lo)/4||1,mag=10**Math.floor(Math.log10(raw)),st=[1,2,5,10].find(k=>k*mag>=raw)*mag;let g='';
  for(let v=Math.ceil(lo/st)*st;v<=hi+1e-9;v+=st)g+=`<line x1="${PL}" x2="${W-PR}" y1="${y(v)}" y2="${y(v)}" stroke="${Math.abs(v)<1e-9?'#a9adb3':C.line}"/><text x="${PL-7}" y="${y(v)+4}" text-anchor="end">${Math.abs(v)<1e-9?0:(v>0?'+':'−')+ +Math.abs(v).toFixed(1)}R</text>`;
  let pm=-1;btDays.forEach((d,i)=>{const m=new Date(d.d).getUTCMonth();if(m!==pm){if(pm>=0&&(m%(W<520?3:2)===0)&&x(i)<W-24)g+=`<text x="${x(i)}" y="${H-6}" text-anchor="middle">${new Date(d.d).toLocaleDateString('it-IT',{timeZone:'UTC',month:'short'})}</text>`;pm=m}});
  sv.setAttribute('viewBox',`0 0 ${W} ${H}`);
  sv.innerHTML=`<g fill="var(--mute)" font-size="12">${g}</g><path d="${ln(B)}" fill="none" stroke="var(--mute)" stroke-width="2"/><path d="${ln(A)}" fill="none" stroke="var(--ink)" stroke-width="2.5"/><line id="eqx" y1="12" y2="${H-28}" stroke="var(--ink)" stroke-dasharray="2 3" visibility="hidden"/>`;
  const say=i=>{$('eqr').innerHTML=`${i===n-1?'Alla fine':dm(btDays[i].d)}: <b style="color:var(--ink)">confermate ${fr(A[i])}</b> (linea chiara), tutte le chiusure fuori ${fr(B[i])} (linea grigia).`};say(n-1);
  sv.onpointermove=sv.onpointerdown=e=>{const i=Math.max(0,Math.min(n-1,Math.round((e.clientX-sv.getBoundingClientRect().left-PL)/(W-PL-PR)*(n-1)))),l=$('eqx');l.setAttribute('x1',x(i));l.setAttribute('x2',x(i));l.setAttribute('visibility','visible');say(i)};
  sv.onpointerleave=()=>{$('eqx').setAttribute('visibility','hidden');say(n-1)}}
$('bto').onclick=()=>{$('bt').showModal();if(m5)btCalc()};$('btx').onclick=()=>$('bt').close();
$('bt').onclick=e=>{if(e.target===$('bt'))$('bt').close()};
$('btgo').onclick=async()=>{const g=$('btgo'),s=$('bts');g.disabled=true;btBusy=true;
  try{[m5,m5to]=await load5(q=>{s.textContent=`Scarico lo storico: ${Math.round(q*100)}%`});
    s.textContent=`Storico caricato: ${m5.size.toLocaleString('it-IT')} candele da 5 minuti dal ${dm([...m5.keys()].reduce((a,b)=>b<a?b:a,Infinity))}.`;g.textContent='Aggiorna lo storico';btCalc()}
  catch{s.textContent=now()<pausedTill?'Binance chiede di rallentare: riprova tra un minuto.':'Binance non manda lo storico a questa connessione. Prova da un\'altra rete o senza VPN.'}
  g.disabled=false;btBusy=false};
$('oRR').onchange=e=>{S.rr=+e.target.value;save();btCalc()};
$('oX').onchange=e=>{if(!e.target.value||Core.toMin(e.target.value)<=Core.toMin(S.lE))return e.target.value=S.exit;S.exit=e.target.value;save();btCalc()};
$('oC').onchange=e=>{const v=num(e.target.value);S.cost=v===null?S.cost:Math.max(0,Math.min(20,v));e.target.value=S.cost;save();btCalc()};
$('btc').onclick=async()=>{const b=$('btc');try{await navigator.clipboard.writeText(btTxt);b.textContent='Copiati'}catch{b.textContent='Copia non riuscita'}setTimeout(()=>b.textContent='Copia i risultati',2000)};

