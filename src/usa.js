/* ---- come ha reagito l'oro ai dati USA dal 2012 al 2025: numeri di storia/usa.py ---- */
// sigla: [uscite, ampiezza della prima candela M15, candela normale a quell'ora, sopra le attese, sotto, quando la prima candela è grande quante volte continua]
// sopra e sotto: [casi, % su nei primi 15 minuti, media, % su alle 22:00, media]. Misure in centesimi di una giornata tipica
const USA={"NFP":[158,64.7,17.8,[90,26,-22.8,40,-17.5],[66,76,37.0,71,46.8],[121,51]],"CPI":[159,36.5,17.8,[60,47,-7.3,50,3.8],[70,76,20.4,67,17.6],[79,52]],"PCE":[159,22.1,17.8,[22,55,5.0,45,-3.2],[39,59,7.6,41,-14.1],[27,48]],"Vendite":[160,29.5,17.8,[76,39,-5.8,43,2.1],[82,66,10.5,46,-6.6],[69,43]],"PIL":[159,25.5,17.8,[70,23,-11.0,50,-8.5],[61,59,6.0,59,6.1],[58,47]],"PPI":[161,24.8,17.8,[76,49,-3.3,57,0.6],[77,74,9.0,57,0.7],[46,50]],"ISM":[161,26.8,17.8,[76,30,-10.3,45,-4.1],[83,65,9.3,60,16.5],[66,55]],"ISM servizi":[163,24.3,17.8,[90,32,-9.7,46,-8.2],[69,72,10.9,61,10.9],[66,47]],"ADP":[161,25.4,15.3,[83,27,-9.1,37,-17.7],[76,67,9.1,47,2.7],[58,47]],"Sussidi":[692,23.5,17.8,[287,63,7.0,57,8.7],[384,38,-5.2,45,-5.7],[210,53]],"Fiducia":[161,20.1,17.8,[85,41,-5.7,46,-4.4],[76,66,5.2,55,4.0],[40,60]],"Michigan":[324,20.6,17.8,[126,40,-4.3,41,-8.5],[133,65,6.4,54,6.8],[81,49]],"JOLTS":[161,19.9,17.8,[89,40,-4.1,48,1.9],[68,54,1.6,51,0.7],[49,49]],"Durevoli":[160,20.5,17.8,[69,36,-4.8,35,-8.6],[80,60,2.5,49,-2.6],[34,50]],"ECI":[54,24.9,17.8,[18,28,-8.9,28,-32.9],[20,65,7.6,60,6.6],0],"Fed":[109,56.4,7.4,0,0,0],"Verbali":[108,27.2,7.4,0,0,0]};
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
