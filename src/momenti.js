/* ---- setup in corso, trade aperto, piano e diario ---- */
const DIK='footprint-oro-diario',APK='footprint-oro-aperto',PGK='footprint-oro-piano';
S.lim={tr:3,per:2,news:30,...(S.lim||{})};
let TRD=readL(DIK,[]),AP=readL(APK,null),PG=readL(PGK,{});if(!Array.isArray(TRD))TRD=[];if(AP&&!(AP.e>0&&AP.s>0&&AP.g>0))AP=null;
const FS={form:null,sel:null},salvaAP=()=>writeL(APK,AP),salvaT=()=>writeL(DIK,TRD.slice(-3000)),salvaPG=()=>writeL(PGK,PG);
const attivi=()=>SU.filter(s=>s.on),ultimaUscita=()=>Math.max(...attivi().map(s=>regola(s).ex),cfg().lE+30);
const pianoOggi=()=>{const d=oggiG();if(PG.d!==d)PG={d,t:0,via:{},ck:{}};return PG};
const NLIV={asia:['massimo asiatico','minimo asiatico'],ieri:['massimo di ieri','minimo di ieri'],sett:['massimo della settimana scorsa','minimo della settimana scorsa'],ora1:['massimo della prima ora','minimo della prima ora']},Mai=t=>t[0].toUpperCase()+t.slice(1),dirN=sd=>sd>0?'long':'short';
const ilL=(s,x)=>NLIV[s.liv][x>0?0:1],trOggi=()=>TRD.filter(t=>t.d===oggiG()),sommaR=L=>L.reduce((a,t)=>a+t.r,0);

/* limiti: quando fermarsi */
function limiti(){const L=trOggi(),R=sommaR(L),z=now(),g=groups(z-5*MIN,z+S.lim.news*MIN).find(g=>g.k===2);let ok=true,t='Puoi operare';
  if(Core.mercato(z).chiuso){ok=false;t='Mercato chiuso'}else if(R<=-S.lim.per+1e-9){ok=false;t='Basta per oggi'}else if(L.length>=S.lim.tr){ok=false;t='Trade finiti'}else if(g){ok=false;t=g.t>z?`Aspetta: ${g.L[0].s} alle ${hm(g.t)}`:`Aspetta: è uscito ${g.L[0].s}`}
  const u=L.slice(-2),due=ok&&u.length===2&&u.every(x=>x.r<0);return{ok,t:due?'Due stop di fila':t,due,n:L.length,R}}
const limH=()=>{const l=limiti();return`<div class="ls" data-s="${l.due?'forse':l.ok?'si':'no'}"><i></i>${l.t}</div><div class="lr"><span>Trade</span><b>${l.n} su ${S.lim.tr}</b></div><div class="lb"><i style="width:${Math.min(100,l.n/S.lim.tr*100)}%"></i></div><div class="lr"><span>Oggi</span><b>${erre1(l.R)}</b></div><div class="lr"><span>Stop a</span><b>−${S.lim.per} R</b></div>`};

/* cosa stanno facendo adesso i setup attivi */
let SV=[],svT=0;
function guarda(){if(!A5.vivo)return SV=[];annoCoda();const d=oggiG(),c=cfg(),z=now()-1200,p=pianoOggi();if(Core.weekend(now()))return SV=[];
  SV=attivi().map(s=>{const r=regola(s),x=Core.evento(D5,r,d,c,z,KG()),y=x.st==='scattato'?Core.dopo5(D5,x,r):null;return{s,r,x,y,via:!!p.via[s.id],finito:y&&(y.st||y.tO!==null||now()>=Core.at(d,r.ex))}});return SV}
// il setup di cui parlare: prima quello scattato, poi quello a metà, poi il livello più vicino
const distL=v=>{const L=[];if(v.r.lato>=0)L.push([Math.abs(last-v.x.A.h),1]);if(v.r.lato<=0)L.push([Math.abs(last-v.x.A.l),-1]);return L.sort((a,b)=>a[0]-b[0])[0]};
function fuoco(){const q=SV.filter(v=>v.x.st==='scattato'&&!v.finito&&!v.via).sort((a,b)=>b.x.fine-a.x.fine)[0];if(q)return q;const a=SV.filter(v=>v.x.st==='aperto')[0];if(a)return a;if(last===null)return null;return SV.filter(v=>v.x.st==='attesa').sort((a,b)=>distL(a)[0]-distL(b)[0])[0]||SV.filter(v=>v.x.st==='presto').sort((a,b)=>a.x.da-b.x.da)[0]||null}
function racconta(v){if(Core.weekend(now()))return chiusoT();if(!v)return SV.length?['Nessun setup in corso','Le finestre dei tuoi setup di oggi sono chiuse.']:attivi().length?['Carico le candele',annoT()||'Un momento.']:['Nessun setup attivo','Scrivine uno nella sezione Setup, oppure riattivane uno.'];
  const{s,x}=v,tf=TFN[s.tf],N=x.s?ilL(s,x.s):'';
  if(x.st==='scattato')return[s.mod==='falsa'?`${Mai(N)} respinto`:s.mod==='rottura'?`${Mai(N)} rotto`:`${Mai(N)} rotto e ritestato`,s.mod==='falsa'?`Arriva a ${px(x.ext)}, poi la candela delle ${hm(x.t)} richiude dentro, a ${px(x.e)}.`:`La candela delle ${hm(x.t)} chiude a ${px(x.e)}.`];
  if(x.st==='aperto')return s.mod==='falsa'?[`${x.s>0?'Sopra il':'Sotto il'} ${N}`,`Se una candela ${tf} richiude ${x.s>0?'sotto':'sopra'} ${px(x.lev)} entro le ${hm(x.scade)}, scatta lo ${x.s>0?'short':'long'}.`.replace('lo long','il long')]:[`${Mai(N)} rotto, aspetto il ritorno`,`Se torna a ${px(x.lev)} e tiene entro le ${hm(x.scade)}, scatta ${x.s>0?'il long':'lo short'}.`];
  if(x.st==='presto')return[`${esc(s.n)} parte alle ${hm(x.da)}`,`Manca${x.da-now()<72e5&&x.da-now()>36e5?'':'no'} ${lunga(x.da-now())}.`];
  const[q,l]=distL(v),n=ilL(s,l),lv=l>0?x.A.h:x.A.l,oltre=(last-lv)*l>0,ch=Core.slot(now(),s.tf)+s.tf*MIN;
  if(oltre)return[`${l>0?'Sopra il':'Sotto il'} ${n}`,`La candela ${tf} si decide alle ${hm(ch)}: ${s.mod==='falsa'?`se richiude ${l>0?'sotto':'sopra'} ${px(lv)} scatta ${l>0?'lo short':'il long'}`:`se chiude ${l>0?'sopra':'sotto'} ${px(lv)} ${s.mod==='rottura'?`scatta ${l>0?'il long':'lo short'}`:'è rotto'}`}.`];
  return[`A ${q.toFixed(1)} $ dal ${n}`,`${esc(s.n)}: aspetto ${s.mod==='falsa'?'che lo superi e richiuda dentro':'una chiusura oltre'}, fino alle ${hm(x.a)}.`]}

/* a favore e contro */
let giaK='',giaV=null;const giaOra=()=>{const k=Math.floor(now()/60000)+'|'+A5.v;if(k!==giaK&&A5.ok){giaK=k;giaV=Core.gia(D5,oggiG(),Math.floor(now()/P5)*P5)}return giaV};
function pesi(v){const P=[],N=[],{s,x}=v,sd=x.sd,q=casiDi(s),f=Core.fattori(D5,x,v.r,cfg(),KG(),S.thr/100),add=(b,t,d,m)=>(b?P:N).push({t,d,m});
  if(q)for(const k of Core.FATT){if(f[k]===null||f[k]===undefined)continue;const A=q.X.filter(y=>y.f[k]===f[k]),B=q.X.filter(y=>y.f[k]===1-f[k]);if(A.length<20||B.length<20)continue;const a=A.filter(y=>y.mx>=1).length,b=B.filter(y=>y.mx>=1).length/B.length,dd=a/A.length-b;if(Math.abs(dd)<.08)continue;
    add(dd>0,FN[k](s.mod)[f[k]?0:1],`${k==='spinta'?`${sgn(x.once)} once. `:''}${a} casi su ${A.length} arrivano a 1R, negli altri il ${perc(b)}.`,1)}
  const g=giaOra();if(g&&g.n>=30){const w=sd<0?g.l:g.h,n=sd<0?'minimo':'massimo';if(w>=.6)add(false,`Il ${n} di oggi di solito c'è già`,`Con il prezzo in questo punto è già fatto nel ${perc(w)} dei casi.`,1);else if(w<=.35)add(true,`Il ${n} di oggi di solito deve ancora venire`,`Con il prezzo in questo punto è già fatto nel ${perc(w)} dei casi.`,1)}
  // la prova dei dieci anni, il verso delle 11 e lo stop vicino a un numero tondo
  const gz=giudizio(s),vs=versoG();if(gz?.k==='su')add(true,'Regge anche nei dieci anni',`Media ${erre(gz.m)} su ${num0(gz.n)} casi, costi compresi.`,1);else if(gz&&gz.k!=='poco')add(false,gz.k==='giu'?'Nei dieci anni questo setup perde':'Nei dieci anni questo setup non guadagna',`Media ${erre(gz.m)} su ${num0(gz.n)} casi, costi compresi.`,1);
  if(vs?.u&&!vs.chiuso)add(vs.u===sd,`Il verso delle 11 è ${vs.u>0?'su':'giù'}`,'Fino alle 17:30 tende a continuare, di poco.',1);
  const tn=tondoDi(x.stop,sd);if(tn!==null)add(false,`Lo stop è appena oltre ${tn}`,'Sui numeri tondi si ammassano gli stop: spostalo.');
  const c=SE.conti?.a.at(-1)?.[1];if(c>=.6||c<=.4)add((c>=.6)===(sd<0),`La folla è ${c>=.6?'long':'short'}`,`${perc(c>=.6?c:1-c)} dei conti Binance.`);
  if(COT.length){const z=COT.at(-1),w=z.l/(z.l+z.s);if(w>=.7||w<=.3)add((w>=.7)===(sd>0),`I fondi sono ${w>=.7?'long':'short'}`,`${perc(w>=.7?w:1-w)} al COMEX.`)}
  const e=groups(now(),now()+6*36e5).find(g=>g.k===2);if(e)add(false,`${e.L.map(y=>y.s).join(' e ')} alle ${hm(e.t)}`,`Tra ${lunga(e.t-now())}.`);
  const O=[];if(LEV?.poc)O.push([LEV.poc,'POC della notte']);if(LEV?.y)O.push([LEV.y.hi,'massimo di ieri'],[LEV.y.lo,'minimo di ieri']);const o0=open0();if(o0!==null)O.push([o0,'prezzo delle 23:00']);if(SES?.hi)O.push([SES.hi,'massimo asiatico'],[SES.lo,'minimo asiatico']);
  const m=O.filter(([p])=>(p-x.e)*sd>x.risk*.3&&(x.ob-p)*sd>0).sort((a,b)=>Math.abs(a[0]-x.e)-Math.abs(b[0]-x.e))[0];if(m)add(false,`Prima dell'obiettivo c'è il ${m[1]}`,`A ${px(m[0])}, dopo ${(Math.abs(m[0]-x.e)/x.risk).toFixed(1)} R.`);
  return{P,N,f}}
const pesoH=L=>L.slice(0,3).map(p=>`<li data-m="${p.m?1:0}"><b>${p.t}</b><span title="${p.d}">${p.d}</span></li>`).join('')||'<li class="solo">Niente di rilevante.</li>';
function condizioni(v,f){const{s}=v,L=s.mod==='rottura'?[['Chiude oltre il livello',1]]:[['Supera il livello',1],[s.mod==='falsa'?'Richiude dentro':'Ritorna e tiene',1]];for(const c of CC1(s))L.push([c.n,f[c.k]===(c.v>0?1:0)?1:0]);const ck=pianoOggi().ck[s.id]||{};s.mano.forEach((t,i)=>L.push([t,ck[i]?1:0,i]));return L}
const lotti=(e,s)=>{const r=Math.abs(e-s);return r>0?Math.floor(S.rk/(r*100)*100)/100:0};
const numeriH=(L,su)=>`<div class="nu${su?' su':''}">${L.map(([a,b])=>`<div><span>${a}</span><b>${b}</b></div>`).join('')}</div>`;

/* la fascia sotto la frase: compare solo quando c'è qualcosa da decidere */
function schedaSetup(v){const w=pesi(v),K=condizioni(v,w.f),n=K.filter(k=>k[1]).length,man=K.find(k=>!k[1]),{x,s}=v,l=limiti(),M=K.filter(k=>k[2]!==undefined);
  return`<div class="cima mio"><h2>${Mai(dirN(x.sd))}, ${esc(s.n)}</h2><div class="tk" aria-hidden="true">${K.map(k=>`<i data-s="${k[1]}"></i>`).join('')}</div><p>${n} condizion${n===1?'e':'i'} su ${K.length}.${man?` Manca: ${esc(man[0])}.`:''}</p>${M.length?`<div class="ckm">${M.map(k=>`<label class="chk"><input type="checkbox" data-ck="${k[2]}" data-id="${s.id}"${k[1]?' checked':''}>${esc(k[0])}</label>`).join('')}</div>`:''}</div>
    <div class="sotto tre"><div><div class="tit"><h3>A favore</h3><small><i></i>misurato</small></div><ul class="pe">${pesoH(w.P)}</ul></div><div><div class="tit"><h3>Contro</h3></div><ul class="pe">${pesoH(w.N)}</ul></div>
    <div class="fa">${numeriH([['Stop',px(x.stop,1)],['Obiettivo',px(x.ob,1)],['Rischio',S.rk+' $'],['Lotti',lotti(x.e,x.stop).toFixed(2)]])}${l.ok&&!l.due?'':`<p class="ferma">${l.t}.</p>`}
      <div class="az"><button type="button" class="btn grande ${l.ok?'mio':''}" data-a="segna">Segna ${x.sd>0?'il long':'lo short'}</button><button type="button" class="btn grande fl" data-a="lascio">Lascio</button></div></div></div>`}
// lo stato di un setup in poche parole
const statoS=v=>{const{x,y,s}=v,q=x.st;if(q==='scattato'){const r=y.st?'stop':y.tO!==null?`${s.rr}R alle ${hm(y.tO)}`:v.finito?`chiuso a ${erre1(y.fin)}`:`${erre1(y.fin)} adesso`;return`${dirN(x.sd)} alle ${hm(x.fine)}, ${r}`}return q==='aperto'?`superato alle ${hm(x.t1)}, aspetto`:q==='attesa'?`in attesa fino alle ${hm(x.a)}`:q==='presto'?`parte alle ${hm(x.da)}`:q==='scaduto'?`superato alle ${hm(x.t1)}, ${s.mod==='falsa'?'non è rientrato':'non ha tenuto'}`:q==='senza'?'mancano i dati':'oggi non è scattato'};
const formH=f=>`<div class="cima mio"><h2>${Mai(dirN(f.sd))}${f.n?`, ${esc(f.n)}`:''}</h2><p>Metti i prezzi veri del tuo broker, se sono diversi.</p>${f.man?`<div class="seg" role="group" aria-label="Direzione"><button type="button" data-a="long" aria-pressed="${f.sd>0}">Long</button><button type="button" data-a="short" aria-pressed="${f.sd<0}">Short</button></div>`:''}</div><form class="sotto" id="trf"><label>Entrata<input name="e" inputmode="decimal" autocomplete="off" value="${px(f.e)}"></label><label>Stop<input name="s" inputmode="decimal" autocomplete="off" value="${px(f.s)}"></label><label>Obiettivo<input name="g" inputmode="decimal" autocomplete="off" value="${px(f.g)}"></label><label>Rischio, $<input name="rk" inputmode="decimal" autocomplete="off" value="${S.rk}"></label><p id="trfm" role="status"></p><div class="az"><button class="btn grande mio">Conferma</button><button type="button" class="btn grande fl" data-a="annulla">Annulla</button></div></form>`;
function leggiForm(){const F=$('trf')?.elements;if(!F)return null;const s0=shift(),v={};for(const k of['e','s','g'])v[k]=num(F[k].value)===null?null:num(F[k].value)-s0;v.rk=num(F.rk.value);const sd=FS.form.sd;let m='';if(v.e===null||v.s===null||v.g===null||!(v.rk>0))m='Scrivi tutti e quattro i numeri.';else if((v.e-v.s)*sd<=0)m=`Lo stop di un ${dirN(sd)} sta ${sd>0?'sotto':'sopra'} l'entrata.`;else if((v.g-v.e)*sd<=0)m=`L'obiettivo di un ${dirN(sd)} sta ${sd>0?'sopra':'sotto'} l'entrata.`;else if(last&&Math.abs(v.e-last)>last*.02)m='L\'entrata è troppo lontana dal prezzo di adesso.';
  return{...v,m,ok:!m}}
function scriviForm(){const v=leggiForm(),p=$('trfm');if(!v||!p)return;const r=v.ok?Math.abs(v.e-v.s):0;p.textContent=v.m||`Lotti ${(Math.floor(v.rk/(r*100)*100)/100).toFixed(2)}, rischio ${r.toFixed(1)} $ l'oncia, obiettivo ${(Math.abs(v.g-v.e)/r).toFixed(1)} R. ${tondoT(v.s,FS.form.sd)}`}
let ceT=0;const Rora=(p=last)=>AP&&p!==null?(p-AP.e)*AP.sd/Math.abs(AP.e-AP.s0):0;
function schedaTrade(){
  const r=Rora(),s=SU.find(s=>s.id===AP.set),q=s&&casiDi(s),W=q?q.Y.filter(x=>x.mx>=s.rr).map(x=>{return x.mae}):[],pari=(AP.s-AP.e)*AP.sd>=-1e-9,giu=Math.floor(AP.mx*2)/2,oltre=q?q.Y.filter(x=>x.mx>=giu):[];
  return`<div class="cima ${r>=0?'mio':'rosso'}"><h2>${erre(r,2)}</h2><p>${Mai(dirN(AP.sd))} da ${px(AP.e,1)}, aperto da ${lunga(Math.max(MIN,now()-AP.f))}.</p></div><div class="sotto due"><div>${numeriH([['Stop',px(AP.s,1)],['Obiettivo',px(AP.g,1)],['Contro',erre(-AP.mae,1)],['A favore',erre(AP.mx,1)]],1)}<p>Il conto segue il prezzo di Binance: sul broker lo spread può cambiare di poco.</p></div><div class="fa">
    ${W.length>=15?`<p>Dei casi arrivati a ${s.rr}R, metà non è mai andata contro più di ${Core.median(W).toFixed(1)} R. ${AP.mae>Core.median(W)?'Questo è già andato oltre.':''}</p>`:''}${oltre.length>=15&&AP.mx>=.5?`<p>Dei ${oltre.length} casi arrivati a ${erre1(giu)}, il ${perc(oltre.filter(x=>x.mx>=s.rr).length/oltre.length)} è poi arrivato a ${s.rr}R.</p>`:''}
    <div class="az"><button type="button" class="btn grande pieno" data-a="esco">Esco adesso</button><button type="button" class="btn grande fl" data-a="pari"${pari||r<=0?' disabled':''}>Stop a pareggio</button></div><div class="az"><button type="button" class="btn fl" data-a="modifica">Cambia stop e obiettivo</button><button type="button" class="btn fl" data-a="cestina">${now()-ceT<4000?'Confermi?':'Era un errore'}</button></div></div></div>`}
function schedaPiano(){const p=pianoOggi(),z=now(),d0=Core.localDay(z),G=groups(z-36e5,Core.at(oggiG(),1380)).slice(0,4);
  return`<div class="cima ${p.t?'mio':''}"><h2>${p.t?'Piano pronto':'Il piano di oggi'}</h2><p>${p.t?`Scritto alle ${hm(p.t)}.`:'Due minuti prima di Londra.'}</p></div><div class="sotto"><div class="tit"><h3>Cosa cerchi</h3></div>${SU.map(s=>`<label class="chk"><input type="checkbox" data-su="${s.id}"${s.on?' checked':''}><span>${esc(s.n)}<small>${s.da} – ${s.a}</small></span></label>`).join('')}
    <label class="pt">Cosa aspetti<textarea id="pit" rows="3" placeholder="Es. short solo se respinge ieri massimo">${esc(readL('footprint-oro-appunti',''))}</textarea></label>
    <div class="g4"><label>Rischio, $<input data-l="rk" inputmode="decimal" value="${S.rk}"></label><label>Trade al massimo<input data-l="tr" inputmode="numeric" value="${S.lim.tr}"></label><label>Mi fermo a −R<input data-l="per" inputmode="decimal" value="${S.lim.per}"></label><label>Minuti dai dati USA<input data-l="news" inputmode="numeric" value="${S.lim.news}"></label></div>
    <ul class="pe">${G.map(g=>`<li data-m="${g.k===2?1:0}"><b>${g.L.map(e=>e.s).join(' e ')} alle ${hm(g.t)}</b></li>`).join('')||'<li class="solo">Oggi nessun dato USA importante.</li>'}</ul>
    <div class="az"><button type="button" class="btn grande mio" data-a="pronto">${p.t?'Aggiorna il piano':'Piano pronto'}</button></div></div>`}
function regoleOggi(){const L=trOggi(),p=pianoOggi(),R=sommaR(L),near=L.filter(t=>EV.some(e=>e.k===2&&t.f>e.t-S.lim.news*MIN&&t.f<e.t+5*MIN));return[[`Piano scritto prima di Londra`,p.t>0&&p.t<Core.at(p.d,cfg().aE)],['Stop mai allargato',!L.some(t=>t.largo)],[`${L.length} trade su ${S.lim.tr}`,L.length<=S.lim.tr],[`Perdita entro ${S.lim.per} R`,R>=-S.lim.per-.05],['Lontano dai dati USA',!near.length]]}
function schedaSera(){const L=trOggi(),K=regoleOggi(),ok=K.every(k=>k[1]),sett=TRD.filter(t=>t.d>=oggiG()-((new Date(oggiG()).getUTCDay()+6)%7)*864e5),M=TRD.slice(-200),G=new Map();for(const t of M){const n=t.n||'Senza setup';(G.get(n)||G.set(n,[]).get(n)).push(t.r)}
  const O=[['9 – 11',540,660],['11 – 14:30',660,870],['Dopo le 14:30',870,1440],['Prima delle 9',0,540]].map(([n,a,z])=>[n,M.filter(t=>{const m=Math.floor((t.f+Core.off(t.f))/MIN)%1440;return m>=a&&m<z}).map(t=>t.r)]).filter(x=>x[1].length);
  const riga=([n,R])=>{const m=R.reduce((a,b)=>a+b,0)/R.length,w=Math.min(34,Math.abs(m)*26);return`<div class="do"><span>${esc(n)} <small>${R.length} trade</small></span><i><u style="${m>=0?'left':'right'}:50%;width:${w}px;background:var(--${m>=0?'mio':'sell'})"></u></i><b>${erre1(m)}</b></div>`};
  return`<div class="cima ${L.length&&ok?'mio':''}"><h2>${!L.length?'Le tue regole':ok?'Hai seguito il piano':'Qualcosa è saltato'}</h2><ul class="re">${K.filter(k=>L.length||k[0].startsWith('Piano')).map(k=>`<li data-s="${k[1]?1:0}">${k[0]}</li>`).join('')}</ul></div><div class="sotto">${M.length?`<div class="tit"><h3>Dove guadagni</h3><small>${sett.length?`settimana ${erre1(sommaR(sett))}`:''}</small></div>${[...G].sort((a,b)=>b[1].length-a[1].length).slice(0,4).map(riga).join('')}<div class="tit"><h3>Quando</h3></div>${O.map(riga).join('')}${M.length<30?`<p>Con ${M.length} trade sono ancora numeri ballerini.</p>`:''}`:'<p>Dove e quando guadagni compare qui, appena segni i primi trade.</p>'}
    <label class="pt">Nota di oggi<textarea id="noT" rows="3" placeholder="Cosa hai visto, cosa rifaresti">${esc(readL('footprint-oro-note',{})[oggiG()]||'')}</textarea></label></div>`}

/* nel diario: altri modi di uscire dai trade di oggi */
function uscite(){const L=trOggi(),t=L.find(x=>x.id===FS.sel)||L.at(-1);if(!t||!A5.vivo)return'';const r0=Math.abs(t.e-t.s),ex=Core.at(t.d,ultimaUscita()),x={d:t.d,fine:Math.ceil(t.f/P5)*P5,e:t.e,sd:t.sd,risk:r0},rr=Math.abs(t.g-t.e)/r0,y=Core.dopo5(D5,x,{rr,ex:ultimaUscita()});if(!y.n)return'';
  const O=[['Come hai fatto',t.r,1],[`All'obiettivo, ${rr.toFixed(1).replace('.0','')}R`,y.tO!==null?rr:y.fin],['Metà all\'obiettivo, metà con stop a pareggio',y.tO!==null?(rr+Core.resto(D5,x,y.tO+P5,Math.min(ex,now())))/2:y.fin],[now()<ex?'Tenendo fino ad adesso':`Tutto alle ${hm(ex)}`,y.fin]],mx=Math.max(1,...O.map(o=>Math.abs(o[1])));
  return`<h3>E se uscivi in un altro modo?</h3>${L.length>1?`<div class="seg">${L.map((q,i)=>`<button type="button" data-t="${q.id}" aria-pressed="${q===t}">${i+1}. ${Mai(dirN(q.sd))} ${hm(q.f)}</button>`).join('')}</div>`:''}${O.map(([n,v,m])=>`<div class="us"><span>${n}</span><i><u style="width:${Math.max(1,Math.abs(v)/mx*100)}%;background:var(--${v<0?'sell':m?'mio':'mid'})"></u></i><b>${erre1(v)}</b></div>`).join('')}<div class="az"><button type="button" class="btn" data-a="replay" data-t="${t.f}">Rivedilo nel replay</button></div>`}
function setupSera(){if(!SV.length)return'';return`<h3>I tuoi setup oggi</h3>${SV.map(v=>{const{x,y,s}=v;return`<div class="us tre"><span>${esc(s.n)}</span><span class="m">${x.st==='scattato'?`${dirN(x.sd)} alle ${hm(x.fine)}`:x.st==='scaduto'?`${s.mod==='falsa'?'ha rotto senza rientrare':'non ha tenuto'}`:x.st==='aperto'?'superato, si decide a breve':x.st==='attesa'||x.st==='presto'?`in attesa fino alle ${hm(x.a)}`:'non è scattato'}</span><b>${x.st==='scattato'?erre1(y.tO!==null?s.rr:y.fin):'–'}</b></div>`}).join('')}`}

/* aggiorna i setup e i loro giudizi */
function aggiornaS(){guarda();if(A5.ok&&!H10.D&&attivi().some(s=>s.tf>=15&&!giudizio(s)))dieci();if(H10.D)attivi().forEach(giudizio)}
// chi sta scrivendo dentro un riquadro non perde il cursore
const scrive=D=>D.contains(document.activeElement)&&/INPUT|TEXTAREA/.test(document.activeElement.tagName)&&document.activeElement.type!=='checkbox',metti=(D,H)=>{if(scrive(D)&&D._h)return false;if(D._h===H)return false;put3(D,H);return true};
let bnF='';
function banda(v){const D=$('mod'),viva=v&&v.x.st==='scattato'&&!v.finito&&!v.via,f=FS.form?'f'+FS.form.sd+(FS.form.set||''):AP?'t':viva?'s':'';if(f!==bnF){bnF=f;if(scrive(D))document.activeElement.blur()}
  const H=FS.form?formH(FS.form):AP?schedaTrade():viva?schedaSetup(v):'';D.hidden=!H;if(metti(D,H)&&$('trf'))scriviForm();
  if(FS.vai&&H){FS.vai=0;const q=D.getBoundingClientRect(),z=wide.matches?$('dash').getBoundingClientRect():{top:0,bottom:innerHeight-70};if(q.top<z.top||q.bottom>z.bottom)D.scrollIntoView({block:'start',behavior:calmo.matches?'auto':'smooth'})}}
function titoloD(){if(Core.weekend(now()))return chiusoT();if(AP)return[`${Mai(dirN(AP.sd))} aperto, ${erre1(Rora())}`,'Lo segui dalla sezione Oggi: qui resta quello che hai già chiuso.'];const L=trOggi(),R=sommaR(L);
  if(L.length)return[`${erre1(R)} con ${L.length===1?'un trade':L.length+' trade'}`,L.length===1?`${Mai(dirN(L[0].sd))} chiuso ${L[0].st==='stop'?'in stop':L[0].st==='target'?'all\'obiettivo':'a mano'} in ${lunga(Math.max(MIN,L[0].t-L[0].f))}. Contro è arrivato a ${L[0].mae.toFixed(1)} R, a favore a ${L[0].mx.toFixed(1)} R.`:`${L.filter(t=>t.r>0).length} in guadagno, ${L.filter(t=>t.r<0).length} in perdita.`];
  const n=SV.filter(v=>v.x.st==='scattato').length;return['Oggi nessun trade',SV.length?n?`${n===1?'Un tuo setup è scattato':n+' tuoi setup sono scattati'}: qui sotto com'è andata.`:'Nessuno dei tuoi setup è scattato, per ora.':annoT()]}
const TIPO={stop:'stop',target:'obiettivo',mano:'a mano'};
function listaT(){const L=TRD.slice(-12).reverse();if(!L.length)return'';return`<h3>I tuoi ultimi trade</h3>${L.map(t=>`<div class="us tre"><span>${new Date(t.d).toLocaleDateString('it-IT',{timeZone:'UTC',weekday:'short',day:'numeric',month:'short'})}, ${dirN(t.sd)} alle ${hm(t.f)}</span><span class="m">${esc(t.n||'senza setup')}, ${TIPO[t.st]||''}</span><b data-v="${t.r>=0?'su':'giu'}">${erre1(t.r)}</b></div>`).join('')}`}
function diarioV(t){if(t-lento<1000)return;lento=t;SES=Core.session(mins,cfg(),now());LEV=levels(SES);aggiornaS();const[h,p]=titoloD(),fe=festaT(),L=trOggi();put3($('dih'),h);put3($('dip'),p+(fe&&!Core.weekend(now())?` <b>${fe}</b>`:''));
  $('ditw').hidden=Core.weekend(now());if(!$('ditw').hidden)giornoO($('dic'),{diario:true});put3($('dix'),uscite()+setupSera());put3($('dil'),listaT());$('dil').hidden=!TRD.length;metti($('dis'),schedaSera());metti($('dpi'),schedaPiano());giraR('di',true)}
const nuovoTrade=(sd,o)=>{const e=last,d=Math.max(1,Math.round((Core.median(D5&&A5.vivo?[...Array(16)].map((_,i)=>{const b=Core.fascia(D5,slot5()-(i+1)*9e5,slot5()-i*9e5);return b?b.h-b.l:null}).filter(x=>x!==null):[4])||4)*10)/10);FS.form={sd,e,s:rnd(e-sd*d),g:rnd(e+sd*d*2),...o};lento=0;dirty=true};
const clicM=e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,v=fuoco();
  if(a==='segna'&&v?.x.st==='scattato'){if(last===null)return;const x=v.x;FS.form={sd:x.sd,set:v.s.id,n:v.s.n,rr:v.s.rr,e:last,s:rnd(x.stop),g:rnd(last+x.sd*v.s.rr*Math.abs(last-x.stop))};if((FS.form.e-FS.form.s)*x.sd<=0)FS.form.e=x.e;lento=0}
  else if(a==='lascio'&&v){pianoOggi().via[v.s.id]=now();salvaPG();lento=0}
  else if(a==='long'||a==='short'){if(last!==null){nuovoTrade(a==='long'?1:-1,{man:1});FS.vai=1}if(S.view!=='db')show('db')}
  else if(a==='annulla'){FS.form=null;lento=0}
  else if(a==='vedi'){CS.id=b.dataset.id;show('st')}
  else if(a==='pronto'){const p=pianoOggi();p.t=p.t||now();salvaPG();lento=0;avviso('Piano salvato.')}
  else if(a==='esco'&&AP)chiudiAP(last,'mano',now());
  else if(a==='pari'&&AP&&Rora()>0){AP.s=AP.e;AP.vis=now();salvaAP();lento=0}
  else if(a==='modifica'&&AP){FS.form={sd:AP.sd,e:AP.e,s:AP.s,g:AP.g,n:AP.n,mod:1};lento=0}
  else if(a==='cestina'){if(now()-ceT>4000){ceT=now();lento=0;dirty=true;return}ceT=0;AP=null;salvaAP();lento=0}
  dirty=true};
for(const i of['mod','dis','dpi','c2'])$(i).addEventListener('click',clicM);
$('mod').addEventListener('submit',e=>{e.preventDefault();const v=leggiForm();if(!v||!v.ok)return scriviForm();const f=FS.form;
  if(f.mod){const l=Math.abs(v.s-AP.e)>Math.abs(AP.s0-AP.e)+.05&&(v.s-AP.e)*AP.sd<0;Object.assign(AP,{e:v.e,s:v.s,g:v.g,vis:now(),largo:AP.largo||l?1:0});if(now()-AP.f<12e4){AP.s0=v.s;AP.largo=0}}
  else{AP={id:sid(),sd:f.sd,set:f.set||null,n:f.n||'',e:rnd(v.e),s:rnd(v.s),s0:rnd(v.s),g:rnd(v.g),f:now(),vis:now(),rk:v.rk,mx:0,mae:0,d:oggiG()};if(f.set)pianoOggi().via[f.set]=now();S.rk=v.rk;$('rk').value=S.rk;save();salvaPG();if('Notification'in window&&Notification.permission==='default')Notification.requestPermission().catch(()=>{});suono(0)}
  salvaAP();FS.form=null;document.activeElement?.blur();lento=0;dirty=true});
for(const i of['mod','dis','dpi'])$(i).addEventListener('input',e=>{const t=e.target;if(t.closest('#trf'))return scriviForm();if(t.id==='pit')return writeL('footprint-oro-appunti',t.value);if(t.id==='noT'){const N=readL('footprint-oro-note',{});N[oggiG()]=t.value;writeL('footprint-oro-note',N)}});
for(const i of['mod','dis','dpi'])$(i).addEventListener('change',e=>{const t=e.target,D=t.dataset;if(D.su){const s=SU.find(s=>s.id===D.su);if(s){s.on=t.checked?1:0;salvaS();lento=0}}else if(D.ck!==undefined){const c=pianoOggi().ck;(c[D.id]??={})[D.ck]=t.checked?1:0;salvaPG();lento=0}
  else if(D.l){const v=num(t.value),k=D.l;if(k==='rk')S.rk=v===null?S.rk:Math.max(1,Math.min(1e6,v));else S.lim[k]=v===null?S.lim[k]:k==='per'?Math.max(.5,Math.min(20,Math.abs(v))):k==='tr'?Math.max(1,Math.min(50,Math.round(v))):Math.max(0,Math.min(240,Math.round(v)));t.value=k==='rk'?S.rk:S.lim[k];$('rk').value=S.rk;save();lento=0}});
$('dix').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.a==='replay')nelReplay(Core.slot(+b.dataset.t,15));else if(b.dataset.t){FS.sel=b.dataset.t;lento=0;dirty=true}};

/* trade aperto: seguito minuto per minuto, anche dopo aver chiuso e riaperto la pagina */
function chiudiAP(p,st,t){if(!AP||p===null)return;const r0=Math.abs(AP.e-AP.s0),r=(p-AP.e)*AP.sd/r0;TRD.push({id:AP.id,sd:AP.sd,set:AP.set,n:AP.n,e:AP.e,s:AP.s0,g:AP.g,p:rnd(p),st,r:Math.round(r*1000)/1000,f:AP.f,t,mx:Math.max(AP.mx,r,0),mae:Math.min(1,Math.max(AP.mae,-r,0)),rk:AP.rk,largo:AP.largo||0,d:AP.d});salvaT();AP=null;salvaAP();FS.form=null;lento=0;dirty=true;segnala(`Trade chiuso ${st==='stop'?'in stop':st==='target'?'all\'obiettivo':'a mano'}: ${erre1(r)}`,st!=='mano')}
function segnala(t,s=true){avviso(t);if(!s)return;suono(1);if('Notification'in window&&Notification.permission==='granted'&&document.hidden)try{new Notification('Oro',{body:t})}catch{}}
function seguiAP(){if(!AP||last===null)return;const sd=AP.sd,r0=Math.abs(AP.e-AP.s0),z=Math.floor(now()/MIN)*MIN,vede=(h,l,t)=>{const s=sd>0?l<=AP.s:h>=AP.s,g=sd>0?h>=AP.g:l<=AP.g,c=(sd>0?AP.e-l:h-AP.e)/r0,f=(sd>0?h-AP.e:AP.e-l)/r0;AP.mae=Math.max(AP.mae,Math.min(c,Math.abs(AP.s-AP.e)/r0+.001));if(!s)AP.mx=Math.max(AP.mx,f);if(s||g){chiudiAP(s?AP.s:AP.g,s?'stop':'target',t);return true}return false};
  // minuti interi passati dall'ultimo controllo, poi il prezzo di adesso
  let m=Math.floor(AP.vis/MIN)*MIN+MIN;const old=Math.min(...mins.keys());if(m<old&&A5.vivo){for(let t=Math.ceil(m/P5)*P5;t<Math.min(old,z);t+=P5){const b=Core.fascia(D5,t,t+P5);if(b&&vede(b.h,b.l,t))return}m=Math.max(m,old)}
  for(;m<z;m+=MIN){const k=mins.get(m);if(k?.h===undefined)continue;if(vede(k.h,k.l,m))return;AP.vis=m}
  const mx=AP.mx,ma=AP.mae;if(vede(last,last,now()))return;if(mx!==AP.mx||ma!==AP.mae)salvaAP()}
/* sentinella: gira in ogni sezione, avvisa quando scatta un setup */
let visti1=null;
setInterval(()=>{if(hist!=='ok'||last===null)return;seguiAP();put3($('lim'),limH());if(!A5.vivo)return;if(S.view!=='db'&&S.view!=='di'||document.hidden)guarda();const T=new Set(SV.filter(v=>v.x.st==='scattato'&&!v.finito).map(v=>v.s.id+v.x.fine));
  if(visti1)for(const v of SV)if(v.x.st==='scattato'&&!v.finito&&now()-v.x.fine<4*MIN&&!visti1.has(v.s.id+v.x.fine))segnala(`${v.s.n}: ${dirN(v.x.sd)} a ${px(v.x.e,1)}`);visti1=visti1?new Set([...visti1,...T]):T},1000);
