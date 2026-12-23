/* ---- dieci anni di candele M15 (2012-2022): la prova del nove per i setup. Si scaricano solo quando servono ---- */
const H10={D:null,K:null,kk:'',busy:false,err:0,wait:0},VDK='footprint-oro-verdetti',ANNI='2012 – 2022';let VD=readL(VDK,{});if(!VD||typeof VD!=='object')VD={};
async function dieci(){if(H10.D||H10.busy||now()<H10.wait)return;H10.busy=true;try{if(!window.DecompressionStream)throw new Error('vecchio');const r=await fetch('oro-m15.bin');if(!r.ok)throw new Error(r.status);H10.D=Core.leggiStoria(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());H10.err=0;CS.v=null;lento=0}catch(e){H10.vecchio=e.message==='vecchio';H10.err++;H10.wait=now()+20000*H10.err}H10.busy=false;dirty=true;if(S.view==='st')casiV()}
const K10=()=>{const k=[S.aS,S.aE].join();if(H10.D&&H10.kk!==k){H10.K=Core.contesto(H10.D,cfg(),Core.trade(H10.D.fino)+864e5);H10.kk=k;H10.g=[...H10.K.values()].filter(k=>k.g!==null).length}return H10.K};
const dieciT=()=>H10.D?'':H10.vecchio?'Questo browser è troppo vecchio per aprire lo storico.':H10.err&&!H10.busy?'Lo storico dei dieci anni non si scarica: riprovo tra poco.':'Scarico dieci anni di candele, meno di 1 MB.';
// il costo di un trade: quello di oggi, riportato alla grandezza delle giornate di allora
const mgOra=()=>{const L=[...KG().values()];for(let i=L.length-1;i>=0;i--)if(L[i].mg)return L[i].mg;return null};
const costoA=()=>S.cost,costoD=x=>{const m=mgOra(),g=H10.K?.get(x.d)?.mg;return m&&g?S.cost*g/m:0};
const costo=()=>S.sto?costoD:costoA,netto=(x,rr,c=costo())=>Core.reso(x,rr)-c(x)/x.risk;
const senzaDelta=c=>{const{spinta,...r}=c||{};return r};
const C10=new Map();
function casi10(s){if(!H10.D||!A5.ok||s.tf<15)return null;const k=firma(s,0)+'|'+S.cost;let q=C10.get(k);if(!q){if(C10.size>20)C10.clear();q={D:H10.D,X:Core.cerca(H10.D,regola(s),cfg(),Core.trade(H10.D.fino)+864e5,K10(),S.thr/100),giorni:H10.g};C10.set(k,q)}
  const f=firma(s)+'|'+mgOra();if(q.f!==f){q.f=f;q.Y=Core.conCond(q.X,senzaDelta(s.cond));q.T=Core.conto(q.X,s.rr,costoD);q.C=Core.conto(q.Y,s.rr,costoD)}return q}
/* il giudizio: su regge, giu perde, zero né l'uno né l'altro. Si tiene da parte, così la dashboard non riscarica niente */
function giudizio(s){const f=firma(s)+'|'+S.cost,q=casi10(s);if(q){const c=q.C,o=VD[f];if(!o||o.n!==c.n||Math.abs(o.m-c.media)>1e-4){VD[f]={n:c.n,m:c.media,lo:c.lo,hi:c.hi,rr:c.rr,u:now()};const K=Object.keys(VD);if(K.length>40)delete VD[K.sort((a,b)=>VD[a].u-VD[b].u)[0]];writeL(VDK,VD)}}
  const v=VD[f];if(!v)return null;return{...v,k:v.n<60?'poco':v.lo>0?'su':v.hi<0?'giu':'zero'}}
const num0=n=>n.toLocaleString('it-IT'),marg=c=>`${erre(c.media)} <small>±${((c.hi-c.lo)/2).toFixed(2)}</small>`;
// un anno per colonna: alto se ha guadagnato, basso se ha perso
function anniH(q,s,a){const M=new Map();for(const x of q.Y){const y=new Date(x.d).getUTCFullYear();(M.get(y)||M.set(y,[]).get(y)).push(netto(x,s.rr,costoD))}const L=[...M].sort((x,y)=>x[0]-y[0]).map(([y,R])=>[String(y).slice(2),R.reduce((u,v)=>u+v,0)/R.length,R.length]);if(a?.C.n)L.push(['ora',a.C.media,a.C.n]);
  const mx=Math.max(.1,...L.map(l=>Math.abs(l[1]))),W=320,H=84,w=W/L.length,z=34;return`<svg class="anni" viewBox="0 0 ${W} ${H}" role="img" aria-label="Media per anno: ${L.map(l=>`${l[0]} ${erre(l[1])}`).join(', ')}">${L.map(([n,v],i)=>{const h=Math.max(1.5,Math.abs(v)/mx*30);return`<rect x="${(i*w+3).toFixed(1)}" y="${(v>=0?z-h:z).toFixed(1)}" width="${(w-6).toFixed(1)}" height="${h.toFixed(1)}" rx="1.5" fill="var(--${v>=0?'ink':'sell'})"${n==='ora'?'':' fill-opacity=".8"'}/><text x="${(i*w+w/2).toFixed(1)}" y="${H-4}" text-anchor="middle" font-size="12" fill="var(--mute)">${n}</text>`}).join('')}<line x1="0" x2="${W}" y1="${z}" y2="${z}" stroke="var(--edge)"/></svg>`}
function provaH(s){if(s.tf<15)return'<h3>Alla prova dei dieci anni</h3><p>Lo storico del 2012-2022 ha candele da 15 minuti: con M5 non posso provarlo.</p>';const q=casi10(s),a=casiDi(s);if(!q)return`<h3>Alla prova dei dieci anni</h3><p>${dieciT()||annoT()||'Un momento.'}</p>`;
  const g=giudizio(s),bello=a&&a.C.n>=30&&a.C.media>.08,T=g.k==='poco'?['Troppo pochi casi','Allarga gli orari o togli una condizione.']:g.k==='su'?['Regge anche nei dieci anni',a&&a.C.n>=30&&a.C.media<0?'Nell\'ultimo anno però ha perso.':'Guadagna più del margine di errore.']:g.k==='giu'?['Nei dieci anni perde','E non per caso: la perdita supera il margine di errore.']:['Nei dieci anni non guadagna',bello?'Quello dell\'ultimo anno può essere caso.':'Il risultato non si distingue da zero.'];
  return`<h2 data-k="${g.k}">${T[0]}</h2><p>${T[1]}</p>${q.Y.length?anniH(q,s,a):''}<div class="ftt nob"><span></span><span>casi</span><span>a ${s.rr}R</span><span>media</span></div>${[[ANNI,q.C],['Ultimo anno',a?.C]].map(([n,c])=>`<div class="ftt nob"><span>${n}</span><span>${c?num0(c.n):'–'}</span><span>${c?.n?perc(c.rr):'–'}</span><b>${c?.n?marg(c):'–'}</b></div>`).join('')}<p>Con ${S.cost} $ di costo a trade, a misura delle giornate di allora.${s.cond?.spinta?' Senza la condizione sul delta: in quegli anni non c\'è.':''}</p>`}

/* verso della giornata: alle 11:00 il prezzo nel terzo alto o basso del range, fino alle 17:30 */
const VERSO10={n:1725,g:.514,m:.053};let vsK='',vsV=null;
const versoG=()=>A5.vivo&&!Core.weekend(now())?Core.verso(D5,oggiG(),now(),KG()):null;
function versiA(){if(!A5.ok)return null;const k=oggiG()+'|'+A5.v;if(k!==vsK){vsK=k;vsV=Core.versi(D5,oggiG(),KG())}return vsV}
const VN={su:'Su',giu:'Giù',neutro:'Neutro'},terzoT=p=>p>2/3?'nel terzo alto':p<1/3?'nel terzo basso':'a metà';
function versoRun(e){const q=x=>e.querySelector(x),v=versoG(),V=versiA(),w=Core.weekend(now());put3(q('.n'),w||!v?'–':v.st==='presto'?'Alle 11:00':`<span data-v="${v.st}">${VN[v.st]}</span>`);
  put3(q('.m'),w?'Mercato chiuso.':!v?annoT()||'Aspetto le prime candele.':v.st==='presto'?`Per ora il prezzo è ${terzoT(v.p)} del range.`:v.st==='neutro'?'Alle 11:00 il prezzo era a metà del range.':`Alle 11:00 era ${terzoT(v.p)}. ${v.chiuso?'Fino alle 17:30':'Da allora'} ${v.m>0?'+':v.m<0?'−':''}${Math.abs(v.m).toFixed(1)} $.`);
  put3(q('.corsia'),v?`<i style="left:${v.p*100}%"></i>`:'');q('.corsia').hidden=!v;if(v)put3(q('.est'),`<span>${px(v.b.l,0)}</span><span>${px(v.b.h,0)}</span>`);else put3(q('.est'),'');
  if(V){const L=V.slice(-20),mx=Math.max(.2,...L.map(x=>Math.abs(x.r))),W=200,H=44,b=W/20;put3(q('svg'),L.map((x,i)=>{const h=Math.max(1.5,Math.abs(x.r)/mx*21);return`<rect x="${i*b+1}" y="${(x.r>0?22-h:22).toFixed(1)}" width="${b-2}" height="${h.toFixed(1)}" rx="1" fill="var(--${x.r>0?'ink':'edge'})"/>`}).join(''));
    const m=V.reduce((a,x)=>a+x.r,0)/V.length,pc=v=>(v>0?'+':v<0?'−':'')+Math.round(Math.abs(v)*100)+'%';put3(q('p'),`Ultimi 20: ${L.filter(x=>x.r>0).length} giusti. In media rende ${pc(m)} del range in un anno, ${pc(VERSO10.m)} dal 2012 al 2022: un indizio, non un ingresso.`)}else{put3(q('svg'),'');put3(q('p'),'')}}

/* lo stop appena oltre un numero tondo */
const tondoDi=(s,sd)=>Core.tondo(s+shift(),sd);
function tondoT(s,sd){const n=tondoDi(s,sd);return n===null?'':`Lo stop è appena oltre ${n}: sui numeri tondi si ammassano gli stop. Meglio prima del numero, o qualche dollaro più lontano.`}
