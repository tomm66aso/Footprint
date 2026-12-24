/* ---- prezzo di partenza della giornata e movimento atteso dalle opzioni ---- */
// prezzo da cui parte la giornata: apertura delle 23:00
const open0=()=>{const a=day0();for(let m=a;m<Math.min(now(),a+6*36e5);m+=MIN){const k=mins.get(m);if(k&&k.o!==undefined)return k.o}return m15.get(a)?.o??null};
const cone=t=>IV0&&IV0.d===day0()&&open0()!==null?Core.move(open0(),IV0.iv,t-day0()):null;
const gapX=()=>CH&&CH.length&&last!==null?Math.round(last-CH[0].F):0;            // distanza tra l'oro tokenizzato di Bybit e il perpetual di Binance
