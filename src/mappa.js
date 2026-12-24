/* ---- mappa delle probabilità: solo sul grafico a candele, si mette e si toglie con il suo tasto ---- */
// PB: Z studio dei giorni passati, M pesi imparati alla vigilia di un giorno, q quello che vale adesso (o nel momento del replay)
const PB={Z:null,k:'',busy:false,M:new Map(),T:new Map(),q:null,g:null,gk:'',casa:0,pr:{}};
const pcP=v=>v<.01?'<1%':v>.99?'>99%':Math.round(v*100)+'%';
const liviP=(D,d)=>{const c=cfg(),L=[],s=Math.ceil((c.aE+60)/15),p=Core.giornata(D,Core.prima(d)),a=Core.fascia(D,Core.at(d,c.aS),Core.at(d,c.aE)),w=Core.livello(D,'sett',d,c);if(p)L.push([p.h,0],[p.l,0]);if(a)L.push([a.h,s],[a.l,s]);if(w)L.push([w.A.h,0],[w.A.l,0]);return L};
// lo studio dura un attimo e si rifà una volta al giorno
function studioM(){if(!A5.ok)return PB.Z;const k=[oggiG(),A5.v,S.aS,S.aE].join();if(k!==PB.k&&!PB.busy){PB.busy=true;setTimeout(()=>{try{PB.Z=Core.studioP(D5,oggiG(),liviP);PB.M.clear();PB.T.clear();PB.pr={};PB.gk=''}finally{PB.k=k;PB.busy=false;dirty=true}},40)}return PB.Z}
function mappa(){const t=ora(),p=pz(),no=x=>PB.q={no:x};if(p===null)return no('Aspetto il prezzo.');const mk=Core.mercato(t);if(mk.chiuso)return no('Mercato chiuso.');annoCoda();
  const Z=studioM();if(!Z)return no(annoT()||'Calcolo le probabilità…');const d=Core.trade(t),k=[PB.k,d,Math.floor(t/MIN)].join();
  if(k!==PB.gk){PB.gk=k;const G=Z.G,j=G.findIndex(g=>g.d>=d),i=j<0?G.length:j,u=j<0?i:i-i%5;   // nel replay si impara solo da quello che c'era prima
    if(!PB.M.has(u))PB.M.set(u,Core.imparaP(Z,u));if(!PB.T.has(i))PB.T.set(i,j<0?Core.tipicoP(G,i):G[i].T);const y=G[i-1],T=PB.T.get(i),M=PB.M.get(u),g=Core.giornoP(D5,d,t);
    PB.g={M,g,y,T,no:!M||!T||!y?.T?'La mappa parte da fine febbraio 2026: prima c\'è troppa poca storia per imparare.':!y.ok?'Mancano dei dati di ieri: oggi niente probabilità.':g.s<8||g.s>=94?'Le probabilità ripartono all\'1:00.':''}}
  const b=PB.g;if(b.no)return no(b.no);const st=Core.statoP(b.M,b.g,b.y,b.T,b.y.T,t);if(!st)return no('Le probabilità ripartono all\'1:00.');
  const z17=Core.at(d,1050),fine=mk.presto?Math.min(mk.chiude,Core.at(d,1380)):Core.at(d,1380),z=S.gPh&&t<z17-15*MIN?z17:fine;if(t>z-15*MIN)return no('Il mercato sta per chiudere.');return PB.q={t,p,d,z,st,L:livelliM(d,t,p)}}
// livelli noti a quell'ora; quelli allo stesso prezzo diventano uno solo
function livelliM(d,t,p){const c=cfg(),o=Core.fascia(D5,Core.at(d,-60),RP.on?Math.floor(t/P5)*P5:t),y=Core.giornata(D5,Core.prima(d)),a=t>=Core.at(d,c.aE)?Core.fascia(D5,Core.at(d,c.aS),Core.at(d,c.aE)):null,w=Core.livello(D5,'sett',d,c)?.A,L=[];
  const add=(v,n,e)=>{const x=L.find(q=>q.e===e&&Math.abs(q.p-v)<.05);x?x.N.push(n):L.push({p:v,N:[n],e})};
  for(const[k,n]of[[o&&{h:Math.max(o.h,p),l:Math.min(o.l,p)},'Oggi'],[a,'Asia'],[y,'Ieri'],[w,'Sett. scorsa']])if(k){add(k.h,n,'max');add(k.l,n,'min')}
  return L.map(x=>({p:x.p,n:(x.N.length>1?x.N.slice(0,-1).join(', ')+' e '+x.N.at(-1).toLowerCase().replace('asia','Asia'):x.N[0])+' '+x.e,s:(x.N[0]==='Sett. scorsa'?'Sett.':x.N[0])+' '+x.e}))}
// linee e rettangoli tuoi: del rettangolo conta il bordo più vicino
const bordo=(d,p)=>{if(d.k==='h')return d.p;if(d.k!=='r')return null;const h=Math.max(d.a.p,d.b.p),l=Math.min(d.a.p,d.b.p);return p>=h?h:p<=l?l:null};
const mieiM=p=>S.dh?[]:(work?[...DR,work]:DR).map(d=>({p:bordo(d,p),n:d.n||(d.k==='h'?'La tua linea':'Il tuo rettangolo'),s:d.n||(d.k==='h'?'Linea':'Rettangolo'),c:colD(d)})).filter(o=>o.p!==null);
const tuttiM=()=>{const q=PB.q;return q?.st?[...q.L,...mieiM(q.p)].filter(o=>Math.abs(o.p-q.p)>=.05).map(o=>({...o,q:q.st.tocca(o.p-q.p,q.z)})):[]};
// stop o obiettivo: chi viene toccato prima. Prima dell'entrata si conta dal prezzo di entrata
function duelloM(d){const q=PB.q;if(!gr()||!S.gP||!q?.st||d.out)return null;const z=sd(d),s=d===work?'attesa':esito(d).st,e=s==='attesa'?d.e:s==='aperta'?q.p:null;if(e===null)return null;const a=(d.g-e)*z,b=(e-d.s)*z;return a>0&&b>0?{...q.st.duello(a,b,q.z),att:s==='attesa',en:q.st.tocca(d.e-q.p,q.z)}:null}
const oraZ=()=>'le '+hm(PB.q.z);
function probT(d){const q=PB.q;if(!gr()||!S.gP||!q?.st)return'';if(!isP(d)){const o=bordo(d,q.p);return o===null?'':`. Probabilità di arrivarci entro ${oraZ()}: <b>${pcP(q.st.tocca(o-q.p,q.z))}</b>`}
  const v=duelloM(d);return v?`. ${v.att?`Entrata <b>${pcP(v.en)}</b>. Se entra, `:''}${v.att?'o':'O'}biettivo per primo <b>${pcP(v.ob)}</b>, stop <b>${pcP(v.st)}</b>${v.att?`. Per andare in pari serve il ${pcP(1/(1+rrOf(d)))}`:''}`:''}

/* disegno: il ventaglio sotto le candele, le targhe sopra */
// spazio a destra dell'ultima candela, quando il grafico è fermo sull'adesso
function spazioM(pw,cw,tfm){const q=PB.q;return q?.st?Math.max(116/cw,Math.min((q.z-q.t)/tfm+8/cw,pw*.43/cw)):0}
function ventaglio(g,Y,pw,tf){const q=PB.q;if(!q?.st||tf>=240)return;const{t,p,z,st}=q,x0=Xt(t);if(x0>=pw)return;const zz=Math.min(z,Tx(pw)+view.tfm),P=[];for(let i=0;i<=36;i++){const s=t+(zz-t)*(i/36)**2;P.push([Xt(s),st.amp(s)])}
  const via=k=>{g.beginPath();P.forEach(([x,a],i)=>i?g.lineTo(x,Y(p+a*k)):g.moveTo(x,Y(p)));for(let i=P.length-1;i>=0;i--)g.lineTo(P[i][0],Y(p-P[i][1]*k));g.closePath()};
  // sotto un long o uno short il ventaglio non si disegna: i colori si mescolerebbero
  g.save();if(!S.dh)for(const d of DR){if(!isP(d)||d.out&&d.rp)continue;const a=Xt(d.t0),b=Math.max(a+3,Xt(d.t1)),u=Math.min(Y(d.s0??d.s),Y(d.g)),v=Math.max(Y(d.s0??d.s),Y(d.g));g.beginPath();g.rect(-9,-9,pw+18,view.H+18);g.rect(a,u,b-a,v-u);g.clip('evenodd')}
  g.lineJoin='round';for(const[k,a]of[[st.k[1],.1],[st.k[0],.13]]){via(k);g.fillStyle=`rgba(${C.mioA},${a})`;g.fill()}via(st.k[1]);g.strokeStyle=`rgba(${C.mioA},.45)`;g.lineWidth=1;g.stroke();g.restore()}
function targhe(g){const q=PB.q,{pw,ph}=view,bot=TOP+ph;if(!q)return;const x0=Xt(q.st?q.t:ora());if(x0>=pw)return;
  if(q.no){if(q.no!=='Mercato chiuso.')scritta(g,q.no,pw-10,bot-14,C.mute,'right');return}
  let L=tuttiM().map(o=>({...o,y:view.Y(o.p)})).filter(o=>o.y>TOP+2&&o.y<bot-2);if(!L.length)return;const H=20,max=Math.floor(ph/H/1.4);if(L.length>max){const y=view.Y(q.p);L=L.sort((a,b)=>Math.abs(a.y-y)-Math.abs(b.y-y)).slice(0,max)}
  // le targhe vicine si spostano quanto basta per leggerle tutte
  L.sort((a,b)=>a.y-b.y);const Q=L.map(o=>o.y);for(let i=0;i<Q.length;i++)Q[i]=Math.max(Q[i],TOP+H/2+2,i?Q[i-1]+H:-1/0);for(let i=Q.length-1;i>=0;i--)Q[i]=Math.min(Q[i],i<Q.length-1?Q[i+1]-H:bot-H/2-2);
  g.font=`600 12.5px ${F}`;const corto=s=>{if(g.measureText(s).width<=pw*.3)return s;while(s.length>3&&g.measureText(s+'…').width>pw*.3)s=s.slice(0,-1);return s.trim()+'…'};for(const o of L)o.s=corto(o.s);
  const w=Math.max(...L.map(o=>g.measureText(o.s).width))+52,x=pw-w-5;
  L.forEach((o,i)=>{const y=Q[i],c=o.c||C.linea,a=Math.max(0,x0);if(a<x-8){g.strokeStyle=o.c||ia(.45);g.lineWidth=1;g.setLineDash([2,4]);g.beginPath();g.moveTo(a,o.y);g.lineTo(x-8,o.y);g.lineTo(x,y);g.stroke();g.setLineDash([])}
    g.fillStyle=C.chip;g.beginPath();g.roundRect(x,y-H/2+1,w,H-2,4);g.fill();g.save();g.clip();g.fillStyle=`rgba(${C.mioA},.3)`;g.fillRect(x,y-H/2,w*o.q,H);g.fillStyle=c;g.fillRect(x,y-H/2,3,H);g.restore();
    g.fillStyle=C.ink;g.textBaseline='middle';g.textAlign='left';g.font=`600 12.5px ${F}`;g.fillText(o.s,x+9,y+.5);g.textAlign='right';g.font=`700 13px ${F}`;g.fillText(pcP(o.q),x+w-7,y+.5)})}

/* tasto sul grafico ed elenco nella colonna */
$('pm').onclick=()=>{S.gP=!S.gP;save();segnaP();if(off<0)off=0;PB.casa=0;clampOff();bar2()};
$('ph').onclick=()=>{S.gPh=S.gPh?0:1;save();mappa();segnaP();overlay();dirty=true};
function segnaP(){const q=PB.q,b=$('ph');$('pm').setAttribute('aria-pressed',!!S.gP);$('cGP').checked=!!S.gP;$('pbs').hidden=!S.gP;b.hidden=!S.gP||!q?.st||q.t>=Core.at(q.d,1050)-15*MIN;if(!b.hidden)put3(b,`entro le ${hm(q.z)}`)}
function elencoP(){segnaP();if(!S.gP)return;const q=PB.q;put3($('pbh'),q?.st?`Probabilità entro ${oraZ()}`:'Probabilità');
  if(!q?.st){put3($('pbl'),'');put3($('pbp'),q?.no||'Un momento.');return}
  const R=[...tuttiM(),{ora:1,p:q.p}].sort((a,b)=>b.p-a.p);
  put3($('pbl'),R.map(o=>o.ora?`<li class="ora"><span>Adesso</span><span>${px(o.p)}</span><b></b></li>`:`<li><i style="width:${(o.q*100).toFixed(0)}%"></i><span>${o.c?`<u style="background:${o.c}"></u>`:''}${esc(o.n)}</span><span>${px(o.p)}</span><b>${pcP(o.q)}</b></li>`).join(''));
  const a=q.st.amp(q.z),e=RP.on?null:groups(now(),q.z).find(x=>x.k===2),[k5,k8]=q.st.k;
  put3($('pbp'),`Alle ${hm(q.z)} il prezzo sarà tra <b>${px(q.p-a*k8,0)}</b> e <b>${px(q.p+a*k8,0)}</b> in 8 casi su 10, tra ${px(q.p-a*k5,0)} e ${px(q.p+a*k5,0)} in 5 su 10.${e?` Alle ${hm(e.t)} ${e.L.length>1?'escono':'esce'} ${esc(e.L.map(x=>x.s).join(' e '))}: il modello non lo sa, può muoversi di più.`:''}`);
  if($('pbr').open)provaM();const d=byId(dsel);if(d&&!tool&&d.k!=='m')pannello(d)}
$('pbr').ontoggle=()=>{if($('pbr').open)provaM()};
// quanto ci ha preso, ricalcolato qui sui giorni passati: ogni previsione usa solo i giorni prima
function provaM(){const o=PB.q?.st&&hm(PB.q.z)==='17:30'?1:0,e=$('pbt');if(!PB.Z)return put3(e,'<p>Servono le candele di un anno.</p>');const r=PB.pr[o];
  if(!r){put3(e,'<p>Un momento, rifaccio i conti.</p>');if(!PB.pb){PB.pb=true;setTimeout(()=>{PB.pr[o]=Core.provaP(PB.Z,o);PB.pb=false;provaM()},60)}return}
  put3(e,`<table><thead><tr><th>Diceva</th><th>È successo</th><th>Previsioni</th></tr></thead><tbody>${r.S.map(f=>f?`<tr><td>${pcP(f.p)}</td><td><b>${pcP(f.y)}</b> ±${Math.max(1,Math.round(f.e*100))}</td><td>${f.n.toLocaleString('it-IT')}</td></tr>`:'').join('')}</tbody></table><p>${r.giorni} giorni, una previsione all'ora per ogni livello. Ogni giorno impara solo da quelli prima.${r.ult?` Ultimi ${r.ult.n} giorni: diceva ${pcP(r.ult.p)} in media, è successo ${pcP(r.ult.y)}.`:''}</p>`)}
