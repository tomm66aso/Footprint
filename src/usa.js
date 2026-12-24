/* ---- come ha reagito l'oro ai dati USA dal 2012 al 2022: numeri di storia/usa.py ---- */
// sigla: [uscite, ampiezza della prima candela M15, candela normale a quell'ora, sopra le attese, sotto, quando la prima candela è grande quante volte continua]
// sopra e sotto: [casi, % su nei primi 15 minuti, media, % su alle 22:00, media]. Misure in centesimi di una giornata tipica
const USA={"NFP":[114,65.2,17.6,[59,27,-23.2,42,-20.6],[54,72,37.8,74,54.5],[86,52]],"CPI":[114,30.7,17.6,[41,61,-0.8,56,18.8],[52,71,13.3,62,6.2],[49,49]],"PCE":[116,21.3,17.6,[16,56,9.4,56,0.3],[29,48,3.3,45,-10.9],0],"Vendite":[115,29.6,17.6,[54,39,-4.6,41,-0.7],[59,69,12.3,46,-5.8],[49,45]],"PIL":[115,25.0,17.6,[49,31,-7.3,49,-4.1],[44,59,6.4,55,6.4],[40,48]],"PPI":[116,21.9,17.6,[59,51,-1.8,58,0.4],[50,74,8.6,60,-4.1],[33,61]],"ISM":[115,25.5,17.5,[60,33,-9.0,48,-0.4],[53,66,10.7,58,6.8],[44,57]],"ISM servizi":[117,23.2,17.5,[66,35,-8.1,42,-8.8],[48,69,7.7,60,7.6],[43,49]],"ADP":[118,27.0,16.0,[66,27,-8.8,35,-19.1],[51,65,9.9,37,-8.2],[46,46]],"Sussidi":[497,22.6,17.6,[216,62,5.7,56,5.4],[270,40,-4.7,42,-6.6],[136,56]],"Fiducia":[115,19.3,17.5,[61,41,-5.7,43,-6.6],[54,61,4.3,56,1.1],[27,52]],"Michigan":[230,19.5,17.5,[82,39,-4.1,37,-10.0],[84,57,3.5,56,5.2],[49,55]],"JOLTS":[115,17.0,17.5,[62,48,0.1,48,2.9],[50,52,-1.9,44,-6.1],[24,50]],"Durevoli":[115,20.6,17.6,[41,39,-3.7,34,-5.3],[63,57,2.5,52,-0.5],[21,57]],"ECI":[39,26.6,17.6,[12,33,-9.5,25,-30.6],[14,71,12.1,57,4.3],0],"Fed":[78,55.6,7.5,0,0,0],"Verbali":[77,37.1,7.5,0,0,0]};
const USAN={NFP:'Occupazione USA',CPI:'Inflazione USA',PCE:'Inflazione PCE',Vendite:'Vendite al dettaglio',PIL:'PIL USA',PPI:'Prezzi alla produzione',ISM:'ISM manifattura','ISM servizi':'ISM servizi',ADP:'Occupati ADP',Sussidi:'Sussidi',Fiducia:'Fiducia dei consumatori',Michigan:'Fiducia Michigan',JOLTS:'Posti vacanti (JOLTS)',Durevoli:'Beni durevoli',ECI:'Costo del lavoro',Fed:'Decisione della Fed',Verbali:'Verbali della Fed'};
const nomeU=e=>USAN[e.s]||e.n;
// una giornata tipica di adesso, in dollari: serve a riportare le misure ai prezzi di oggi
const giornoT=()=>{const m=mgOra();if(m)return m;const D=(PAST?.day||[]).slice(-22).map(d=>d.r);return D.length>5?Core.median(D):last?last*.022:90};
const ampU=s=>USA[s]?USA[s][1]/100*giornoT():null,volteU=s=>USA[s]?USA[s][1]/USA[s][2]:0;
// il verso più frequente dopo un'uscita sopra o sotto le attese; sotto il 56% o con pochi casi non c'è un verso
function versoU(s,su){const q=USA[s]?.[su?3:4];if(!q)return null;const p=Math.max(q[1],100-q[1]),u=q[1]>=50?1:-1;return{n:q[0],p,u,m:q[2]/100*giornoT(),chiaro:p>=56&&q[0]>=25&&q[2]*u>0,sera:u>0?q[3]:100-q[3],ms:q[4]/100*giornoT()}}
// i percorsi caso per caso si scaricano solo quando servono
const UC={D:null,busy:false,wait:0};async function casiU(){if(UC.D||UC.busy||now()<UC.wait)return;UC.busy=true;try{const r=await fetch('usa.json');if(!r.ok)throw 0;UC.D=await r.json()}catch{UC.wait=now()+20000}UC.busy=false;dirty=true}

/* ---- il dato in diretta: quanto si è mosso l'oro dopo un'uscita, minuto per minuto, da mettere sopra i casi passati ---- */
let UP={};                                                    // uscite dell'ultimo anno: sigla -> secondi
const serataU=t=>Core.at(Core.localDay(t),1320);              // i casi passati arrivano alle 22:00
const ultimaU=s=>{const L=(UP[s]||[]).filter(t=>t*1e3<now()-6e4);return L.length?L.at(-1)*1e3:null};
// [quarti d'ora dall'uscita, dollari dal prezzo di prima]
function dopoU(t0){const a=Math.floor(t0/MIN)*MIN,z=Math.min(now(),serataU(t0)),P=[[0,0]],k=mins.get(a);if(z-a<2e4)return null;
  if(k?.o!==undefined){const r=mins.get(a-MIN)?.c??k.o;for(let m=a;m<z;m+=MIN){const c=mins.get(m)?.c;if(c!==undefined)P.push([(Math.min(z,m+MIN)-a)/9e5,c-r])}if(z===now()||now()-z<2e3)if(last!==null)P.push([(z-a)/9e5,last-r])}
  else if(A5.vivo){const b=Core.fascia(D5,a-P5,a)||Core.fascia(D5,a,a+P5);if(!b)return null;const r=b.t<a?b.c:b.o;for(let t=a;t<z;t+=P5){const c=Core.fascia(D5,t,t+P5);if(c)P.push([(Math.min(z,t+P5)-a)/9e5,c.c-r])}}
  return P.length>1?P:null}
const dopoA=(P,x)=>{if(!P||P.at(-1)[0]<x-.02)return null;let v=null;for(const p of P)if(p[0]<=x+.02)v=p[1];return v};
// il dato uscito oggi, finché i casi passati hanno ancora qualcosa da dire
const vivoU=()=>{const z=now(),d=oggiG();if(Core.weekend(z))return null;return datiOggi(Core.at(d,-60),z).filter(e=>USA[e.s]&&z<serataU(e.t)&&(e.k===2||e.am>giornoT()*.2)).sort((a,b)=>b.am-a.am)[0]||null};
const casoA=(c,x)=>{const i=Math.min(c.length-1,Math.floor(x)),j=Math.min(c.length-1,i+1);return c[i]+(c[j]-c[i])*(x-i)};
// tra i casi di un lato, quanti in quel momento erano più giù di oggi
function postoU(s,l,P){const q=UC.D?.[s]?.[l];if(!q||!P)return null;const[x,v]=P.at(-1);if(x<1)return null;const k=giornoT()/100;return{n:q.c.length,p:q.c.filter(c=>casoA(c,x)*k<v).length}}
// i casi che in quel momento erano più vicini a oggi, e com'è andata dopo
function viciniU(s,P){const D=UC.D?.[s];if(!D||!P)return null;const[x,v]=P.at(-1),k=giornoT()/100,u=v<0?-1:1,T=D.tutti?D.tutti.c:[...D.su.c,...D.giu.c];if(x<1||x>T[0].length-3)return null;
  const L=T.map(c=>({c,a:casoA(c,x)*k})).filter(q=>q.a*u>0).sort((p,q)=>Math.abs(p.a-v)-Math.abs(q.a-v)).slice(0,30);if(L.length<15)return null;const i=Math.ceil(x);
  return{n:L.length,zero:L.filter(q=>q.c.slice(i).some(b=>b*u<=0)).length,oltre:L.filter(q=>(q.c.at(-1)*k-q.a)*u>0).length,da:Math.min(...L.map(q=>q.a)),a:Math.max(...L.map(q=>q.a))}}
// la fascia centrale di tutti i casi insieme, sopra e sotto le attese
const UTQ=new Map();function insiemeU(s){const D=UC.D?.[s];if(!D)return null;if(D.tutti)return D.tutti;let q=UTQ.get(s);if(!q){const c=[...D.su.c,...D.giu.c],n=c[0].length;q={c,q:[.25,.5,.75].map(p=>Array.from({length:n},(_,j)=>{const V=c.map(r=>r[j]).sort((a,b)=>a-b);return V[Math.round((V.length-1)*p)]}))};UTQ.set(s,q)}return q}
