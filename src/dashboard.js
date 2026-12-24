/* ---- riquadri fissi: ognuno sta nella sezione a cui serve ---- */
const GR={num:[['ver',3,6,4],['fat',3,6,4],['sim',3,6,4],['ore',3,6,4],['not',3,3,2],['vol',3,3,2],['ora',3,3,2],['att',3,3,2]],ma:[['sen',4,4],['cot',4,4],['tas',4,4],['opz',4,4]]};
const EL=new Map(),visti=new IntersectionObserver(L=>{for(const e of L)e.target._v=e.isIntersecting;dirty=true},{rootMargin:'120px'});
function nodo(k){let e=EL.get(k);if(e)return e;const q=RQ[k];e=document.createElement('section');e.className='w'+(q.tela?' tela':'');e.dataset.k=k;e.innerHTML=q.html();q.init?.(e);visti.observe(e);EL.set(k,e);return e}
const misura=(e,w,h)=>{const c=wide.matches?w:w<=3?1:2;e.style.setProperty('--w',c);e.style.setProperty('--h',h);e.classList.toggle('str',wide.matches?w<=2:c===1)};
function monta(){for(const g in GR)for(const[k,w,h,t]of GR[g]){const e=nodo(k);misura(e,w,wide.matches?h:t||h);if(!e.isConnected)$('g-'+g).append(e)}lento=0;dirty=true}
const accendiR=g=>{for(const[k]of GR[g])RQ[k].on?.()};
let lento=0;
function giraR(g,tutti){for(const[k]of GR[g]){const e=EL.get(k);if(!e||!e._v||!tutti)continue;try{RQ[k].run(e)}catch(x){if(!e._x){e._x=1;console.error('riquadro '+k,x)}}}}
wide.addEventListener('change',()=>{monta();styK='';bar2();size()});new ResizeObserver(()=>{dirty=true;lento=0}).observe($('dash'));

/* ---- Oggi: la frase, la giornata, tre riquadri ---- */
const uscitaO=()=>datiOggi(now(),now()+12*864e5).find(e=>USA[e.s]&&(e.k===2||e.am>giornoT()*.24))||null,quandoU=t=>{const g=Core.localDay(t),o=Core.localDay(now());return g===o?`alle ${hm(t)}`:g===o+864e5?`domani alle ${hm(t)}`:`${GSETT[new Date(g).getUTCDay()]} ${new Date(g).toLocaleDateString('it-IT',{timeZone:'UTC',day:'numeric',month:'long'})} alle ${hm(t)}`};
// una riga: se esce sopra o sotto le attese, da che parte è andato l'oro
const rigaU=(s,su)=>{const v=versoU(s,su);if(!v)return'';return`<div class="ru"><span>${su?'Sopra':'Sotto'} le attese</span>${v.chiaro?`<span>oro ${v.u>0?'su':'giù'}</span><b data-v="${v.u>0?'su':'giu'}">${v.p}%</b>`:'<span>nessun verso chiaro</span><b>–</b>'}</div>`};
// appena esce un dato il riquadro lo segue, finché non ne arriva un altro
function carta3v(){const e=vivoU(),q=uscitaO();if(!e||now()-e.t>4*36e5||q&&q.t-now()<30*MIN)return null;const P=dopoU(e.t),x=e.L.find(x=>x.s===e.s)||e.L[0],sc=S.usc?.[e.t],l=UC.D?.[e.s]?.tutti?'tutti':sc===undefined?null:sc?'su':'giu',Q=l?UC.D?.[e.s]?.[l]:insiemeU(e.s);casiU();
  let r=null;if(P&&Q&&P.at(-1)[0]>=1){const[a,v]=P.at(-1),k=giornoT()/100;r=[Q.c.filter(c=>casoA(c,a)*k<v).length,Q.c.length]}
  return{e,P,Q,h:`<div class="ce"><b>${esc(nomeU(e.L[0]))}</b> alle ${hm(e.t)}${x.a?`, previsione ${esc(x.a)}`:''}${(r=>r&&`<br>${r}`)(numeroU(e.s,e.t,x))}</div><div class="ru"><span>${P?`In ${dopoT(P.at(-1)[0])}`:'Appena uscito'}</span>${P?moss(P.at(-1)[1]):'<b>–</b>'}</div><canvas class="vm" role="img" aria-label="Il movimento di oggi sopra i casi passati"></canvas><p class="pie">${r?`Più su di ${r[0]} casi su ${r[1]}, dal 2012 al 2025.`:'Il confronto parte dopo 15 minuti.'}</p>`,s:e.s}}
function carta3(){const e=uscitaO();if(!e)return['',`<p class="att">${EV.length?'Nei prossimi giorni non esce niente di pesante.':oggiErr?'Il calendario non risponde adesso.':'Carico il calendario…'}</p>`,null];const x=e.L.find(x=>x.s===e.s)||e.L[0],q=USA[e.s];
  return[`Nei 15 minuti dopo, dal 2012 al 2025`,`<div class="ce"><b>${esc(nomeU(e.L[0]))}</b> ${quandoU(e.t)}</div>${q[3]?rigaU(e.s,1)+rigaU(e.s,0):`<div class="ru"><span>Movimento tipico</span><b>${e.am.toFixed(0)} $</b></div><div class="ru"><span>Contro una candela normale</span><b>${volteU(e.s).toFixed(1).replace('.0','')} volte</b></div>`}<p class="pie">${x.a?`Previsione ${esc(x.a)}${x.p?`, prima era ${esc(x.p)}`:''}${x.m?` (${esc(x.m)})`:''}.`:`Muove l'oro di circa ${e.am.toFixed(0)} $.`}</p>`,e.s]}
// la situazione di adesso, cercata nel passato. Se con tutte le condizioni i casi sono pochi, se ne toglie una alla volta
const AV={k:'',t:null,x:null};function altreV(){const t=comeOggi(),a=G10(),b=G5(),k=[t,!!a,!!b].join('|');if(k===AV.k)return AV;AV.k=k;AV.t=t;AV.x=null;if(!t||!a||!b)return AV;const P=t.split(', '),tip=giornoT();
  for(let n=P.length;n;n--){const q=Do.leggi(P.slice(0,n).join(', '));if(q.vuota)continue;const L=[...Do.cerca(q.q,a,null,tip),...Do.cerca(q.q,b,null,tip)];if(L.length<60&&n>1)continue;AV.t=P.slice(0,n).join(', ');AV.x=L.length?{q:q.q,c:Do.conto(L,q.q)}:null;break}return AV}
function carta2(){if(Core.weekend(now())||Core.mercato(now()).chiuso)return['',`<p class="att">${chiusoT()[1]}</p>`];if(A5.ok&&!H10.D)dieci();const{t,x}=altreV();if(!t)return['',`<p class="att">${annoT()||'Riparte dopo le 23:00.'}</p>`];if(!x)return[Mai(t),`<p class="att">${annoT()||dieciT()||'Cerco i casi.'}</p>`];
  const T=x.c.T,su=pc100(T.su)>=50,k=giornoT()/100;return[Mai(t),`<div class="ru"><span>Fino alle 22:00 ${su?'sale':'scende'}</span><b>${pc100(su?T.su:1-T.su)} su 100</b></div><div class="ru"><span>In media</span>${moss(T.m*k)}</div><p class="pie">${num0(T.n)} casi dal 2012. ${{pochi:'Sono pochi per fidarsi.',caso:'Non si distingue dal caso.',indizio:'È un indizio debole.',chiaro:'La differenza c\'è, ed è rara.'}[x.c.k]}</p>`]}
let flL=[];
function cruscotto(t){SES=Core.session(mins,cfg(),now());LEV=levels(SES);const tutti=t-lento>1000;if(tutti){lento=t;mappa();flL=filo(wide.matches?5:4,wide.matches?4:3)}
  const[h,p]=situazione();put3($('moh'),h);put3($('mop'),p);if(tutti){put3($('filo'),filoH(flL));const[a,b]=percheH();put3($('c1p'),a);put3($('c1b'),b);{const[a,b]=carta2();put3($('c2p'),a);put3($('c2b'),b)}const w=carta3v();put3($('c3h'),w?'Il dato di oggi':'Il prossimo dato');const[c,d,s]=w?['',w.h,w.s]:carta3();put3($('c3p'),c);put3($('c3b'),d);$('c3').dataset.u=s||'';
    if(w?.Q){const n=w.Q.q[0].length,k=giornoT()/100;ventCasi($('c3b').querySelector('canvas'),{q:w.Q.q,casi:[],k,mx:Math.max(8,Math.max(...w.Q.q.flat().map(Math.abs))*k*1.3),col:C.bar,tic:ticU(n,w.e.t),linea:w.P})}}
  giornoO($('moc'),flL)}
$('dash').addEventListener('click',e=>{const u=e.target.closest('[data-u]');if(e.target.closest('a'))return;if(e.target.closest('#filo')&&u){MA.s=u.dataset.u;return show('ma')}
  const c=e.target.closest('.apre');if(!c)return;const k=c.dataset.vai;if(k==='ma'&&$('c3').contains(c)&&$('c3').dataset.u)MA.s=$('c3').dataset.u;show(k);if(k==='st'&&AV.t)chiediA(AV.t)});
