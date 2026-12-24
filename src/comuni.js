/* ---- parole e numeri usati in più sezioni ---- */
const Mai=t=>t[0].toUpperCase()+t.slice(1),perc=v=>Math.round(v*100)+'%',num0=n=>n.toLocaleString('it-IT',{useGrouping:'always'});
const MESIL=['gennaio','febbraio','marzo','aprile','maggio','giugno','luglio','agosto','settembre','ottobre','novembre','dicembre'];
// quante volte, con il prezzo in questo punto del range a quest'ora, massimo e minimo della giornata erano già fatti
let giaK='',giaV=null;const giaOra=()=>{const k=Math.floor(now()/60000)+'|'+A5.v;if(k!==giaK&&A5.ok){giaK=k;giaV=Core.gia(D5,oggiG(),Math.floor(now()/P5)*P5)}return giaV};
// apre il replay a un momento del passato
const nelReplay=(t,tf=15)=>{S.gtf=TFN[tf]?tf:15;mark();show('gr');if(RP.on)esci();inizia(t)};
