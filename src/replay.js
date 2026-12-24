/* ---- replay: il tempo è un cursore, le candele si formano minuto per minuto ---- */
const RP={on:false,pick:false,t:0,play:false,sp:1,acc:0,wait:false,pos:null,tr:[],da:0};
const GRANO=tf=>tf<=15?1:tf<=60?5:tf===240?60:tf===1440?120:1440;     // minuti a ogni scatto dentro la candela
const primo=()=>S0+864e5,granoR=tf=>minutiS(RP.t)?GRANO(tf):Math.max(15,GRANO(tf));
// carica quello che serve attorno al cursore; false finché manca
function pronto(tf){if(inS()){kneed(KB[60]);return prontoS()}const B=KB[baseOf(tf)],M=KB[1];kneed(KB[60]);let ok=KB[60].L.length>0;
  if(B!==KB[60]){const L=B.L;if(!L.length||RP.t<L[0][0]||!B.live&&RP.t>L.at(-1)[0]+B.w){if(!B.busy)kjump(B,RP.t);ok=false}else if(!B.live&&RP.t>L.at(-1)[0]-400*B.w)knewer(B)}
  if(RP.t%36e5){const a=Math.floor(RP.t/36e5)*36e5,L=M.L;if(!L.length||a<L[0][0]||!M.live&&RP.t>L.at(-1)[0]+MIN){if(!M.busy)kjump(M,RP.t,300);ok=false}else if(!M.live&&RP.t>L.at(-1)[0]-500*MIN)knewer(M)}
  for(const b of[B,M])if(b.live)ktail(b);return ok}
let RA={k:'',n:0};
function replayA(tf){if(inS()){kneed(KB[60]);return replayS(tf)}pronto(tf);const A=serie(tf);if(!A.length)return[];const s=Core.slot(RP.t,tf);
  // candele chiuse prima del cursore; se il cursore è a metà, l'ultima si ricostruisce dai pezzi più fini
  let n=Core.lowerT(A,s);const V=A.slice(Math.max(0,n-20000),n);if(RP.t>s){const h=Math.floor(RP.t/36e5)*36e5,P=[],H=KB[60].L,M=KB[1].L;if(tf>60)for(let i=Core.lowerT(H,s);i<H.length&&H[i][0]<h;i++)P.push(H[i]);
      for(let i=Core.lowerT(M,tf>60?Math.max(s,h):s);i<M.length&&M[i][0]<RP.t;i++)P.push(M[i]);const Z=P.length?Core.group(P.filter(k=>S.gW||!Core.weekend(k[0])),tf):[];if(Z.length)V.push(Z[0])}
  return V}
const feriale=t=>{if(S.gW||!Core.weekend(t))return t;return Core.riaperto(t)};
function vai(t){t=Math.max(primo(),Math.min(Math.floor(now()/MIN)*MIN,t));if(RP.pos&&t<byId(RP.pos)?.f)t=byId(RP.pos).f;if(!minutiS(t))t=Math.floor(t/9e5)*9e5;RP.t=feriale(t);RP.acc=0;dirty=true}
function avanti(){const e=Core.next(RP.t,S.gtf);vai(e)}
function indietro(){let t=RP.t-1;if(!S.gW&&Core.weekend(t))t=Core.chiusoDa(t)-1;vai(Core.slot(t,S.gtf))}
function inizia(t){VAI=null;if(!minutiS(t)&&S.gtf<15){avviso(`Su ${TFN[S.gtf]} lo storico parte da gennaio 2021: sono passato a M15.`);S.gtf=15;mark();segnaV()}suS();RP.on=true;RP.pick=false;RP.play=false;RP.da=t;riAzzera();off=0;man=null;sel=null;cv.classList.remove('pick');vai(t);clampOff();replayBar()}
function esci(){if(RP.pos)chiudi();RP.on=RP.pick=RP.play=false;for(const b of[1,5,15])if(!KB[b].live){KB[b].gen++;KB[b].busy=0;KB[b].L=[];KB[b].v++;KB[b].end=false}cv.classList.remove('pick');riAzzera();off=0;man=null;sel=null;clampOff();replayBar()}
// scatto del tempo: una candela ogni 2,4 secondi a velocità 1
function scorri(dt){if(!RP.play||!RP.on)return;const tf=S.gtf,gm=granoR(tf);if(!pronto(tf)){RP.wait=true;return}RP.wait=false;
  if(RP.t>=Math.floor(now()/MIN)*MIN){RP.play=false;replayBar();return}
  RP.acc+=dt*RP.sp;const c=2400/(tf/gm);let k=0;while(RP.acc>=c&&k++<400){RP.acc-=c;const e=Core.next(RP.t,tf),p=RP.t;vai1(Math.min(e,RP.t+gm*MIN));if(RP.t===p)break}
  if(k){dirty=true;giudica()}}
const vai1=t=>{RP.t=feriale(Math.min(Math.floor(now()/MIN)*MIN,t))};

/* trade di prova */
const tipica=()=>{const A=view.A||[],R=A.slice(-15,-1).map(k=>k[2]-k[3]);return R.length?Math.max(.5,Math.round(Core.median(R)*2)/2):5};
function apri(k){if(RP.pos||!view.A)return;const e=view.A.at(-1)[4],z=k==='L'?1:-1,d=tipica(),n=Math.max(6,Math.round(view.pw/view.cw*.22)),t0=RP.t;
  const o=mk(k,{t0:view.L,t1:dopo(view.L,n),e:rnd(e),s:rnd(e-z*d),g:rnd(e+z*d*(S.rr||2)),f:t0,s0:rnd(e-z*d),rp:1,nt:S.nt?1:0});DR.push(o);RP.pos=o.id;dsel=o.id;
  if(off>-n){off=-n;clampOff()}saveD();bar2();replayBar();dirty=true}
function risultato(d){const p=pz();return p===null?0:(p-d.e)*sd(d)/(Math.abs(d.e-d.s0)||1e-9)}
function chiudi(o){const d=byId(RP.pos);RP.pos=null;if(!d)return replayBar();const p=o?o.st==='stop'?d.s:d.g:pz(),r=o?o.r:risultato(d),t=o?o.t:RP.t;
  d.out={st:o?o.st:'chiusa',f:d.f,t,r};d.t1=Math.max(dopo(slotAt(d.f)),t);{const Z=DR.filter(x=>x.rp&&x.out);if(Z.length>40)DR=DR.filter(x=>x!==Z[0])}if(dsel===d.id)dsel=null;saveD();const x={k:d.k,e:d.e,s:d.s0,p,f:d.f,t,r,tf:S.gtf};RP.tr.push(x);
  const T=readL('footprint-oro-trade',[]);T.push({...x,rp:1,q:now()});writeL('footprint-oro-trade',T.slice(-1000));bar2();replayBar();dirty=true}
// lo stop si può sistemare finché il tempo è fermo all'entrata: il rischio è quello
function giudica(){const d=byId(RP.pos);if(!d){if(RP.pos){RP.pos=null;replayBar()}return}if(RP.t<=d.f){d.s0=d.s;return}
  // se i minuti non ci sono ancora si guardano solo candele già chiuse: niente sbirciate nel futuro
  if(d.f<cuci()){const Q=daS(d.f,RP.t);if(!Q)return;const o=Core.trackL(Q.L,{side:sd(d),...d},Core.slot(RP.t,Q.b));if(o.st==='stop'||o.st==='target')chiudi(o);return}
  const M=KB[1].L,B=KB[baseOf(S.gtf)],m1=M.length&&M[0][0]<=d.f&&(KB[1].live||M.at(-1)[0]>=RP.t-MIN),o=Core.trackL(m1?M:B.L,{side:sd(d),...d},m1?RP.t:Core.slot(RP.t,B.b));if(o.st==='stop'||o.st==='target')chiudi(o)}

/* barra dei comandi */
const R1=v=>(v>=0?'+':'−')+Math.abs(v).toFixed(1)+'R',ICO={ind:'<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M3 3h2.200v12H3zM15 3v12L6 9z"/></svg>',av:'<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M12.800 3H15v12h-2.200zM3 3v12l9-6z"/></svg>',play:'<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M4 2.500v13L15.500 9z"/></svg>',pausa:'<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M4 3h3.500v12H4zM10.500 3H14v12h-3.500z"/></svg>'};
const locale=t=>new Date(t+Core.off(t)).toISOString().slice(0,16),daLocale=s=>{const m=/^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)/.exec(s);return m?Core.at(Date.UTC(m[1],m[2]-1,m[3]),+m[4]*60+ +m[5]):null};
let rbK='';
function replayBar(){if(RQS)return;if(document.body.classList.contains('rp')!==RP.on){document.body.classList.toggle('rp',RP.on);domV()}document.body.classList.toggle('pk',RP.pick);BD.classList.toggle('usa',RP.on||RP.pick||!!RP.gg||!!VAI);const e=$('rb'),d=RP.pos&&byId(RP.pos),sum=RP.tr.reduce((a,x)=>a+x.r,0),k=RP.on?`on|${RP.play}|${RP.sp}|${!!d}|${RP.wait}|${RP.tr.length}`:RP.pick?'pick':VAI?'vai'+VAI.t:RP.gg?'gg':'off';
  if(k!==rbK){rbK=k;e.innerHTML=RP.on?`<button class="btn" data-a="ind" aria-label="Candela indietro">${ICO.ind}</button><button class="btn pieno play" data-a="play" aria-label="${RP.play?'Pausa':'Avvia'}">${RP.play?ICO.pausa:ICO.play}</button><button class="btn" data-a="av" aria-label="Candela avanti">${ICO.av}</button>
      <div class="seg" role="group" aria-label="Velocità">${[1,5,20].map(v=>`<button data-sp="${v}" aria-pressed="${v===RP.sp}">×${v}</button>`).join('')}</div>
      <input type="range" min="0" max="1000" aria-label="Momento del replay">
      ${d?'<button class="btn" data-a="chiudi">Chiudi trade</button>':'<button class="btn buy" data-a="L">Long</button><button class="btn sell" data-a="S">Short</button>'}
      <output></output><button class="btn" data-a="esci">Esci</button>`
    :RP.pick?`<p>Tocca la candela da cui ripartire, oppure scegli tu.</p><input type="datetime-local" aria-label="Giorno e ora" min="${locale(primo())}" max="${locale(now())}" value="${locale(Core.at(giornoPrima(),cfg().aE))}"><button class="btn pieno" data-a="data">Parti da qui</button><button class="btn fl" data-a="caso">Giorno a caso</button><button class="btn fl" data-a="no">Annulla</button>`
    :VAI?`<p>Cerco il ${new Date(VAI.t).toLocaleDateString('it-IT',{timeZone:'Europe/Rome',day:'numeric',month:'long',year:'numeric'})}…</p><button class="btn fl" data-a="no">Annulla</button>`:RP.gg?`<p>Che giorno vuoi vedere?</p><input type="date" aria-label="Giorno" min="${locale(primo()).slice(0,10)}" max="${locale(now()).slice(0,10)}" value="${locale(Core.at(giornoPrima(),720)).slice(0,10)}"><button class="btn pieno" data-a="vaig">Vai</button><button class="btn fl" data-a="no">Annulla</button>`:`<button class="btn" data-a="pick">${ICO.play}Replay</button><button class="btn" data-a="gg">Vai a un giorno</button><button class="btn due1" data-a="due">Due grafici</button><p>Storico da maggio 2012, su M1, M3 e M5 da gennaio 2021.</p>`}
  if(RP.on){const o=e.querySelector('output'),r=e.querySelector('[type=range]'),a=Math.max(primo(),RP.da-5*864e5),z=Math.min(now(),RP.da+10*864e5);put3(o,`${d?R1(risultato(d)):RP.tr.length?R1(sum):RP.wait?'Carico…':'–'}<small>${d?`${NOME[d.k].toLowerCase()} aperto`:RP.tr.length?`${RP.tr.length} trade`:'nessun trade'}</small>`);
    if(document.activeElement!==r){r.dataset.a=a;r.dataset.z=z;r.value=(RP.t-a)/(z-a)*1000}}
  const s=$('rts');s.hidden=!RP.tr.length;if(RP.tr.length){const w=RP.tr.filter(x=>x.r>0).length;put3($('rtl'),RP.tr.slice().reverse().map(x=>`<li><span>${R1(x.r)}</span><div><b>${NOME[x.k]} ${px(x.e,1)} → ${px(x.p,1)}</b><span>${dT(x.f)}, ${TFN[x.tf]}</span></div></li>`).join(''));put3($('rtp'),`In tutto <b>${R1(sum)}</b>, ${w} vinti su ${RP.tr.length}. Li scarichi dalle Opzioni.`)}}
const giornoPrima=()=>{let d=Core.localDay(now())-864e5;while(!Core.aperta(d))d-=864e5;return d};
const mostraB=()=>{$('rb').scrollIntoView({block:wide.matches?'nearest':'center'})};
$('rb').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.sp){RP.sp=+b.dataset.sp;return replayBar()}azioneR(b.dataset.a)};
function azioneR(a){
  if(a==='pick'){RP.pick=true;RP.gg=false;VAI=null;cv.classList.add('pick');kneed(KB[60]);if(tool)pick(null)}else if(a==='no'){RP.pick=RP.gg=false;VAI=null;cv.classList.remove('pick')}
  else if(a==='gg'){RP.gg=true;kneed(KB[60]);replayBar();return mostraB()}
  else if(a==='vaig'){const v=$('rb').querySelector('input').value,m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(v);if(!m)return avviso('Scegli un giorno.');let g=Date.UTC(m[1],m[2]-1,m[3]);while(!Core.aperta(g)&&g<now())g+=864e5;RP.gg=false;const t=S.gtf>=1440?Core.at(g,-60):Core.at(g,cfg().aE);vaiS(t);return vaiAltri(t)}
  else if(a==='data'){const t=daLocale($('rb').querySelector('input').value);if(t)return inizia(t)}
  else if(a==='caso'){const n=Math.floor((giornoPrima()-Core.localDay(primo()+2*864e5))/864e5);let d;do d=Core.localDay(primo()+2*864e5)+Math.floor(Math.random()*n)*864e5;while(!Core.aperta(d));return inizia(Core.at(d,cfg().aE))}
  else if(a==='play'){RP.play=!RP.play;RP.acc=0}else if(a==='av'){RP.play=false;avanti();giudica()}else if(a==='ind'){RP.play=false;indietro()}
  else if(a==='L'||a==='S')return apri(a);else if(a==='chiudi')chiudi();else if(a==='esci')esci();else if(a==='due')return disponi(2);replayBar();dirty=true;if(a==='pick')mostraB()}
$('rb').oninput=e=>{const r=e.target;if(r.type==='range'){RP.play=false;vai(Core.slot(+r.dataset.a+r.value/1000*(r.dataset.z-r.dataset.a),Math.max(15,Math.min(240,S.gtf))));giudica()}};
