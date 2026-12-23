/* ---- i tuoi setup: scritti qui, cercati dal vivo e nel passato ---- */
const SUK='footprint-oro-setup',OK='footprint-oro-occhio';
const LIVN={asia:['asiatico','Asia'],ieri:['di ieri','ieri'],sett:['della settimana scorsa','settimana scorsa'],ora1:['della prima ora di Londra','prima ora']};
const MODN={falsa:'Falsa rottura',rottura:'Rottura',ritest:'Rottura e ritorno'};
const FN={spinta:m=>m==='falsa'?['Chi spingeva è respinto','Rottura senza spinta']:['Il delta spinge la rottura','Delta debole'],notte:()=>['Notte stretta','Notte larga'],media:()=>['Va verso la media di oggi','Si allontana dalla media'],
  ieri:()=>['Nel verso di ieri','Contro il verso di ieri'],spazio:()=>['Giornata ancora corta','Giornata già lunga'],presto:()=>['Scatta nella prima ora','Scatta più tardi'],long:()=>['Long','Short']};
const sid=()=>now().toString(36)+Math.random().toString(36).slice(2,5);
const nuovoS=o=>({id:sid(),n:'Nuovo setup',liv:'asia',mod:'falsa',lato:0,da:'09:00',a:'13:00',tf:15,en:4,rr:2,ex:'17:30',mg:0,sl:0,cond:{},mano:[],on:1,...o});
const autoN=s=>`${MODN[s.mod]} ${{asia:'dell\'Asia',ieri:'di ieri',sett:'della settimana',ora1:'della prima ora'}[s.liv]}${s.lato?s.lato>0?', massimo':', minimo':''}`;
const okS=s=>s&&typeof s.n==='string'&&LIVN[s.liv]&&MODN[s.mod]&&/^\d\d:\d\d$/.test(s.da+'')&&/^\d\d:\d\d$/.test(s.a+'');
let SU=readL(SUK,null);SU=Array.isArray(SU)?SU.filter(okS).map(s=>nuovoS(s)):[];
const es4=()=>nuovoS({id:'es4',mod:'ritest',sl:.5,en:8,n:'Ritest dell\'Asia, stop largo'});
if(!SU.length){S.sv=1;SU=[es4(),nuovoS({id:'es1',auto:1}),nuovoS({id:'es2',auto:1,mod:'rottura'}),nuovoS({id:'es3',auto:1,liv:'ieri',a:'17:00',ex:'21:00'})].map(s=>s.id==='es4'?s:{...s,n:autoN(s)})}
// chi aveva già i suoi setup trova il ritest in cima, una volta sola
if(!S.sv){S.sv=1;save();if(SU.length<12&&!SU.some(s=>s.id==='es4')){SU.unshift(es4());writeL(SUK,SU)}}
const salvaS=()=>writeL(SUK,SU),regola=s=>({liv:s.liv,mod:s.mod,lato:s.lato,tf:s.tf,en:s.en,rr:s.rr,mg:s.mg||0,sl:s.sl||0,da:Core.toMin(s.da),a:Core.toMin(s.a),ex:Math.max(Core.toMin(s.ex),Core.toMin(s.a)+s.tf)});
const firma=(s,c=1)=>[s.mod,s.liv,s.lato,s.da,s.a,s.tf,s.en,s.rr,s.ex,s.mg||0,S.aS,S.aE,S.thr,...(s.sl?['sl'+s.sl]:[]),...(c?Object.entries(s.cond).filter(x=>x[1]).map(x=>x.join('')).sort():[])].join('|');
const perc=v=>Math.round(v*100)+'%',erre=(v,d=2)=>(v>0?'+':v<0?'−':'')+Math.abs(v).toFixed(d)+' R',erre1=v=>erre(Math.round(v*10)/10,Math.abs(v*10%10)<.5?0:1);
// casi dell'ultimo anno, calcolati una volta per ogni versione del setup; le medie contano il costo
const CC=new Map();
function casiDi(s){if(!A5.ok)return null;const k=firma(s,0)+'|'+oggiG()+'|'+A5.v;let q=CC.get(k);if(!q){if(CC.size>30)CC.clear();q={D:D5,X:Core.cerca(D5,regola(s),cfg(),oggiG(),KG(),S.thr/100)};CC.set(k,q)}
  const f=firma(s)+'|'+S.cost;if(q.f!==f){q.f=f;q.Y=Core.conCond(q.X,s.cond);q.T=Core.conto(q.X,s.rr,costoA);q.C=Core.conto(q.Y,s.rr,costoA);q.giorni=Core.feriali(D5,0,oggiG()-864e5).length}return q}

/* ---- vista Setup ---- */
const CS={id:null,f:'',L:[],i:0,visto:false,q:0,t:0};let OCC=readL(OK,{});
const corrente=()=>SU.find(s=>s.id===CS.id)||SU[0];
const caso1=f=>{let h=2166136261;for(const c of f)h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h=Math.imul(h^h>>>15,2246822507);h^=h>>>13;return(h>>>0)/4294967296}};
// ordine mescolato ma sempre uguale per lo stesso setup, così si riprende da dove eri
const casiS=s=>S.sto?casi10(s):casiDi(s),attesaT=s=>S.sto?s.tf<15?'Lo storico del 2012-2022 ha candele da 15 minuti: con M5 non posso provarlo.':dieciT()||annoT():annoT();
function giro(s){const q=casiS(s),f=firma(s)+(S.sto?'|10':'');if(!q)return null;if(CS.f!==f||CS.v!==q){CS.f=f;CS.v=q;CS.visto=false;const r=caso1(f),L=[...q.Y];for(let i=L.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[L[i],L[j]]=[L[j],L[i]]}CS.L=L;const O=OCC[f]||{};CS.i=L.findIndex(x=>O[x.d]===undefined);if(CS.i<0)CS.i=L.length}return q}
function scegli(v){const s=corrente(),x=CS.L[CS.i];if(!x||CS.visto)return;const f=CS.f,O=OCC[f]||(OCC[f]={});O[x.d]=v;O.u=now();const K=Object.keys(OCC);if(K.length>40)delete OCC[K.sort((a,b)=>(OCC[a].u||0)-(OCC[b].u||0))[0]];writeL(OK,OCC);CS.visto=true;CS.q=calmo.matches?1:0;casiV();$('sud').querySelector('button')?.focus({preventScroll:true})}
function dopoCaso(){CS.visto=false;CS.i++;const O=OCC[CS.f]||{};while(CS.i<CS.L.length&&O[CS.L[CS.i].d]!==undefined)CS.i++;casiV();$('sud').querySelector('button')?.focus({preventScroll:true})}
const opz=(L,v)=>L.map(([k,n])=>`<option value="${k}"${String(k)===String(v)?' selected':''}>${n}</option>`).join('');
const sel1=(k,L,v,a)=>`<select class="tok" data-c="${k}" aria-label="${a}">${opz(L,v)}</select>`,ora1=(k,v,a)=>sel1(k,[...new Set([...Array(96)].map((_,i)=>`${String(i>>2).padStart(2,'0')}:${String(i%4*15).padStart(2,'0')}`).concat(v))].sort().map(t=>[t,t]),v,a);
function fraseH(s){const lato=sel1('lato',[[0,'il massimo o il minimo'],[1,'il massimo'],[-1,'il minimo']],s.lato,'Quale estremo'),liv=sel1('liv',Object.entries(LIVN).map(([k,v])=>[k,v[0]]),s.liv,'Quale livello'),tf=sel1('tf',[[5,'M5'],[15,'M15'],[30,'M30'],[60,'H1']],s.tf,'Durata della candela'),en=sel1('en',[1,2,3,4,6,8,12,16].map(v=>[v,v===1?'una candela':v+' candele']),s.en,'Entro quante candele'),q=`tra le ${ora1('da',s.da,'Dalle')} e le ${ora1('a',s.a,'Alle')}`;
  return(s.mod==='falsa'?`Il prezzo supera ${lato} ${liv} ${q}, poi una candela ${tf} richiude dentro entro ${en}.`:s.mod==='rottura'?`Una candela ${tf} chiude oltre ${lato} ${liv} ${q}.`:`Una candela ${tf} chiude oltre ${lato} ${liv} ${q}, poi entro ${en} il prezzo torna a toccarlo e tiene.`)
    +` Stop ${sel1('sl',[[0,s.mod==='falsa'?'sull\'estremo raggiunto':s.mod==='rottura'?'dall\'altra parte della candela':'sull\'estremo del ritorno'],[.35,'a un terzo del range tipico di giornata'],[.5,'a metà del range tipico di giornata'],[.75,'a tre quarti del range tipico di giornata'],[1,'a un range tipico intero']],s.sl||0,'Dove sta lo stop')}, obiettivo ${sel1('rr',[1,1.5,2,3,4].map(v=>[v,v+' R']),s.rr,'Obiettivo')}, fuori entro le ${ora1('ex',s.ex,'Uscita')}.`}
const CC1=(s)=>Object.entries(s.cond).filter(x=>x[1]).map(([k,v])=>({k,v,n:FN[k](s.mod)[v>0?0:1]}));
// disegna i comandi; il grafico è a parte, a ogni fotogramma
let suK='';
function casiV(){const s=corrente();if(!s)return;CS.id=s.id;dieci();const q=giro(s),O=OCC[CS.f]||{};for(const b of $('sto').children)b.setAttribute('aria-pressed',+b.dataset.v===S.sto);put3($('suv'),provaH(s));
  put3($('sul'),SU.map(x=>`<button type="button" data-id="${x.id}" aria-pressed="${x===s}">${esc(x.n)}</button>`).join('')+(SU.length<12?'<button type="button" class="piu" data-id="+" aria-label="Nuovo setup">+</button>':''));
  const k=JSON.stringify(s);if(k!==suK){const a=document.activeElement?.dataset?.c;suK=k;if(document.activeElement!==$('sun'))$('sun').value=s.n;$('suon').checked=!!s.on;
    $('sum').innerHTML=Object.entries(MODN).map(([v,n])=>`<button type="button" data-m="${v}" aria-pressed="${v===s.mod}">${n}</button>`).join('');$('suf').innerHTML=fraseH(s);if(a)$('suf').querySelector(`[data-c="${a}"]`)?.focus({preventScroll:true})}
  const x=CS.L[CS.i],D=$('sud');let h='';
  if(!q)h=`<div><h2>${(S.sto?H10.err&&!H10.busy||s.tf<15:A5.err&&!A5.busy)?'Storico non disponibile':'Un momento'}</h2><p>${attesaT(s)}</p></div>`;
  else if(!CS.L.length)h='<div><h2>Nessun caso</h2><p>Allarga gli orari o togli una condizione.</p></div>';
  else if(!x)h=`<div><h2>Li hai visti tutti</h2><p>${CS.L.length} casi. Puoi ricominciare da capo o cambiare una condizione.</p></div><button type="button" class="btn grande" data-a="capo">Ricomincia</button>`;
  else if(CS.visto){const r=Core.reso(x,s.rr),v=O[x.d];h=`<div><h2 data-r="${r>0?'su':'giu'}">${x.mx>=s.rr?`Arriva a ${s.rr}R`:x.stop1?'Finisce in stop':`Chiude a ${erre1(r)}`}</h2><p>${new Date(x.d).toLocaleDateString('it-IT',{timeZone:'UTC',weekday:'long',day:'numeric',month:'long',year:'numeric'})}. ${v?`Lo hai preso: ${erre1(r)}.`:`Lo hai lasciato, valeva ${erre1(r)}.`}</p></div>${S.sto?'':'<button type="button" class="btn grande fl" data-a="replay">Aprilo nel replay</button>'}<button type="button" class="btn grande pieno" data-a="dopo">Prossimo caso</button>`}
  else h=`<div><h2>${x.sd>0?'Long':'Short'}: lo prendi?</h2><p>${S.sto?`Rischio ${x.risk.toFixed(1)} $, ${sgnP(x.risk/(H10.K.get(x.d)?.mg||x.risk)).slice(1)} di una giornata tipica di allora.`:`${s.mod==='falsa'?(x.q>=S.thr/100?'Chi spingeva la rottura è stato respinto':x.q<=-S.thr/100?'La rottura è arrivata contro il delta':'Delta quasi alla pari sulla rottura'):x.q>=S.thr/100?'Il delta spinge con la rottura':'Il delta non spinge la rottura'}: ${sgnP(x.q*x.s)} del volume. Rischio ${x.risk.toFixed(1)} $.`}</p></div><button type="button" class="btn grande mio" data-a="si">Lo prendo</button><button type="button" class="btn grande" data-a="no">Lo lascio</button>`;
  put3(D,h);
  const vis=q?CS.L.filter(y=>O[y.d]!==undefined):[],P=vis.filter(y=>O[y.d]).map(y=>netto(y,s.rr)),N=vis.filter(y=>!O[y.d]).map(y=>netto(y,s.rr)),sp=Core.stats(P),sn=Core.stats(N),cf=P.length>19&&N.length>19?Core.versus(sp,sn):null;
  put3($('suo'),`<h2>Il tuo occhio</h2><div class="due"><div><b>${P.length?erre(sp.avg):'–'}</b><span>a trade, scelti da te</span></div><div><b>${q&&q.C.n?erre(q.C.media):'–'}</b><span>a trade, prendendoli tutti</span></div></div><p>${!q||!vis.length?'Decidi senza vedere la data: la scopri dopo.':cf?cf.lo>0?`Quelli che prendi rendono ${erre(cf.d)} più di quelli che lasci: scegli bene.`:cf.hi<0?'Quelli che lasci rendono più di quelli che prendi.':`Tra presi e lasciati ci sono ${erre(cf.d)}: per ora può essere caso.`:`${vis.length} vist${vis.length===1?'o':'i'} su ${CS.L.length}, ${P.length} pres${P.length===1?'o':'i'}. Per fidarti te ne servono almeno 50.`}</p>`);
  put3($('sup'),q?`<h3>${num0(q.C.n)} casi in ${num0(q.giorni)} giorni</h3>${striscia(q.Y,s.rr)}<p><b>${perc(q.C.rr)}</b> arriva a ${s.rr}R, <b>${perc(q.C.r1)}</b> a 1R.</p>`:`<h3>Casi passati</h3><p>${attesaT(s)}</p>`);
  // cosa cambia il risultato: ogni condizione si tocca per usarla
  if(q){let caso=true;const R=Core.FATT.map(k=>{const A=q.X.filter(y=>y.f[k]===1),B=q.X.filter(y=>y.f[k]===0),a=Core.conto(A,s.rr,costo()),b=Core.conto(B,s.rr,costo());if(A.length>9&&B.length>9){const v=Core.versus(a,b);if(v.lo>0||v.hi<0)caso=false}return[k,a,b]}).filter(([k,a,b])=>a.n>=5&&b.n>=5||s.cond[k]&&!(S.sto&&k==='spinta')),n=FN;
    put3($('suq'),`<h3>Cosa cambia il risultato</h3><p>Tocca una riga per aggiungerla al setup.</p><div class="ftt"><span></span><span>casi</span><span>a 1R</span><span>media</span></div>${R.map(([k,a,b])=>[[a,1],[b,-1]].map(([z,v])=>`<button type="button" class="ftt" data-f="${k}" data-v="${v}" aria-pressed="${(s.cond[k]||0)===v}"><span>${n[k](s.mod)[v>0?0:1]}</span><span>${z.n}</span><span>${z.n?perc(z.r1):'–'}</span><b>${z.n?erre(z.media):'–'}</b></button>`).join('')).join('')}<p>${caso?'Nessuna di queste differenze supera il margine di errore: sono indizi, non prove.':'Almeno una differenza supera il margine di errore. Con tante prove insieme può capitare anche per caso.'}</p>`)}
  else put3($('suq'),'');
  put3($('suman'),s.mano.map((t,i)=>`<li><span>${esc(t)}</span><button type="button" data-x="${i}" aria-label="Togli ${esc(t)}">×</button></li>`).join(''));$('sux').disabled=SU.length<2;dirty=true}
const sgnP=v=>(v>0?'+':v<0?'−':'')+Math.abs(v*100).toFixed(0)+'%';
// i casi dal peggiore al migliore, alti quanto sono andati a favore prima dello stop
function striscia(Y,rr){if(!Y.length)return'';let V=Y.map(x=>Math.min(9,x.mx)).sort((a,b)=>a-b);const tot=V.length,ok=V.filter(v=>v>=rr).length,W=320,H=78;if(tot>320)V=[...Array(320)].map((_,i)=>V[Math.floor((i+.5)/320*tot)]);const y=v=>H-v/9*(H-4),w=W/V.length;return`<svg class="casi" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${ok} casi su ${tot} arrivano a ${rr}R">${V.map((v,i)=>`<rect x="${(i*w).toFixed(2)}" y="${y(Math.max(v,.15)).toFixed(1)}" width="${Math.max(.6,w*.72).toFixed(2)}" height="${(H-y(Math.max(v,.15))).toFixed(1)}" fill="var(--${v>=rr?'ink':'edge'})"/>`).join('')}<line x1="0" x2="${W}" y1="${y(rr)}" y2="${y(rr)}" stroke="var(--mute)" stroke-dasharray="2 4" vector-effect="non-scaling-stroke"/></svg>`}
const cambiaS=o=>{const s=corrente();Object.assign(s,o);if(s.auto)s.n=autoN(s);salvaS();lento=0;casiV()};
$('sul').onclick=e=>{const v=e.target.dataset?.id;if(!v)return;if(v==='+'){const s=nuovoS({auto:1});s.n=autoN(s);SU.push(s);CS.id=s.id;salvaS();casiV();$('sued').open=true;$('sun').focus();$('sun').select()}else{CS.id=v;casiV()}};
$('sum').onclick=e=>{const v=e.target.dataset?.m;if(v)cambiaS({mod:v})};
$('sun').oninput=e=>{const s=corrente();s.n=e.target.value.trim()||autoN(s);s.auto=e.target.value.trim()?0:1;salvaS();$('sul')._h='';casiV()};
$('suon').onchange=e=>cambiaS({on:e.target.checked?1:0});
$('suf').onchange=e=>{const k=e.target.dataset.c;let v=e.target.value;if(!k)return;const s=corrente();if(['lato','tf','en','rr','sl'].includes(k))v=+v;else if(k!=='liv'){const n={...s,[k]:v};if(Core.toMin(n.da)>=Core.toMin(n.a)){suK='';avviso('L\'orario di inizio deve venire prima della fine.');return casiV()}if(Core.toMin(n.ex)<=Core.toMin(n.a))n.ex=Core.toMin(n.a)<1290?`${String(Math.floor(Core.toMin(n.a)/60)+1).padStart(2,'0')}:${n.a.slice(3)}`:'22:55';return cambiaS({da:n.da,a:n.a,ex:n.ex})}cambiaS({[k]:v})};
$('suq').onclick=e=>{const b=e.target.closest('[data-f]');if(!b)return;const s=corrente(),k=b.dataset.f,v=+b.dataset.v,c={...s.cond};c[k]===v?delete c[k]:c[k]=v;cambiaS({cond:c})};
$('sunew').onsubmit=e=>{e.preventDefault();const i=e.target.elements[0],t=i.value.trim();if(!t)return;i.value='';cambiaS({mano:[...corrente().mano,t].slice(0,8)})};
$('suman').onclick=e=>{const i=e.target.dataset?.x;if(i!==undefined)cambiaS({mano:corrente().mano.filter((_,j)=>j!==+i)})};
let sxT=0;$('sux').onclick=()=>{const b=$('sux');if(now()-sxT>4000){sxT=now();b.textContent='Confermi?';setTimeout(()=>b.textContent='Elimina',4000);return}sxT=0;b.textContent='Elimina';if(SU.length<2)return;SU=SU.filter(s=>s!==corrente());CS.id=SU[0].id;salvaS();casiV()};
$('sud').onclick=e=>{const a=e.target.closest('button')?.dataset.a;if(a==='si'||a==='no')scegli(a==='si'?1:0);else if(a==='dopo')dopoCaso();else if(a==='capo'){delete OCC[CS.f];writeL(OK,OCC);CS.f='';casiV()}else if(a==='replay'){const x=CS.L[CS.i];if(x)nelReplay(x.fine,corrente().tf)}};
const nelReplay=(t,tf=15)=>{S.gtf=TFN[tf]?tf:15;mark();show('gr');if(RP.on)esci();inizia(t)};

/* grafico del caso: prezzi in dollari dall'ingresso, così non si riconosce il periodo */
function casiG(t){const c=$('suc'),s=corrente(),T=telaF(c);if(!T)return;const{g,W,H}=T,x=CS.L[CS.i],r=s&&regola(s);if(!s||!x||!CS.v)return vuoto(g,W,H,CS.v?'':attesaT(s));
  const w=s.tf*MIN,a=x.da-(s.tf<=15?4:s.tf===30?8:16)*36e5,z=Core.at(x.d,r.ex),N=Math.round((z-a)/w),V=[];for(let q=a;q<z;q+=w)V.push(Core.fascia(CS.v.D,q,q+w));const n0=Math.round((x.fine-a)/w);
  if(CS.visto&&CS.q<1){CS.q=Math.min(1,CS.q+Math.min(60,t-CS.t)/1100);dirty=true}CS.t=t;const n=CS.visto?Math.round(n0+(N-n0)*CS.q):n0;
  const ax=58,pw=W-ax,top=18,bot=H-24,cw=pw/N,X=i=>i*cw,B=CS.visto?V:V.slice(0,n0);let hi=Math.max(x.stop,x.ob),lo=Math.min(x.stop,x.ob);for(const b of B)if(b){hi=Math.max(hi,b.h);lo=Math.min(lo,b.l)}const pd=(hi-lo)*.05;hi+=pd;lo-=pd;const Y=p=>top+(bot-top)*(1-(p-lo)/(hi-lo));
  const st=[1,2,5,10,20,50,100].find(k=>k/(hi-lo)*(bot-top)>=44)||200;g.font=`12.5px ${F}`;g.textAlign='left';for(let k=Math.ceil((lo-x.e)/st)*st;x.e+k<hi;k+=st){const y=Y(x.e+k);if(k&&(Math.abs(y-Y(x.e))<18||y<top||y>bot-4))continue;if(k){g.fillStyle=C.mute;g.fillText(`${k>0?'+':'−'}${Math.abs(k)} $`,pw+8,y+.5)}}
  livelliG(g,Y,pw,top,bot,[[x.A.h,`${LIVN[s.liv][1]} max`],[x.A.l,`${LIVN[s.liv][1]} min`]]);
  boxG(g,X(n0),X(Math.min(N,n0+Math.max(6,Math.round(N*.3)))),Y,x.e,x.stop,x.ob,`${s.rr}R`);candeleG(g,V.slice(0,n),X,Y,cw);
  g.strokeStyle=C.ink;g.setLineDash([2,5]);g.lineWidth=1;g.beginPath();g.moveTo(X(n0)+.5,top);g.lineTo(X(n0)+.5,bot);g.stroke();g.setLineDash([]);
  g.fillStyle=C.ink;g.beginPath();g.roundRect(pw+2,Y(x.e)-11,ax-6,22,4);g.fill();g.fillStyle=C.bg;g.font=`700 12.5px ${F}`;g.fillText('ingresso',pw+6,Y(x.e)+.5);
  g.fillStyle=C.mute;g.font=`12.5px ${F}`;g.textAlign='center';const oh=N*w/36e5>14?3:W<500?3:2;for(let q=Math.ceil(a/36e5)*36e5;q<z;q+=36e5){const h=Math.floor((q+Core.off(q))/36e5)%24;if(h%oh)continue;const u=(q-a)/w*cw;if(u>18&&u<pw-14)g.fillText(String(h).padStart(2,'0')+':00',u,H-9)}}
$('sto').onclick=e=>{const v=e.target.dataset?.v;if(v===undefined||+v===S.sto)return;S.sto=+v;save();casiV()};
const apreE=()=>{if(wide.matches)$('sued').open=true};apreE();wide.addEventListener('change',apreE);
let suT=0;function setupV(t){if(t-suT>1000||!CS.v){suT=t;casiV()}casiG(t)}
