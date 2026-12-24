/* ---- mercato aperto o chiuso, detto a parole ---- */
const GSETT=['domenica','lunedì','martedì','mercoledì','giovedì','venerdì','sabato'];
// la giornata di borsa precedente: "Ieri", oppure il suo nome quando in mezzo c'è un weekend o un festivo
const ieriN=(y,lungo)=>{if(y.g===null)return'Ieri';const n=GSETT[y.g];return n[0].toUpperCase()+(lungo?n.slice(1):n.slice(1,3))};
function quandoT(t){const L=Core.localDay(t),o=Core.localDay(now()),h=hm(t),g=x=>GSETT[new Date(x).getUTCDay()];if(h==='00:00')return L-864e5<=o?'a mezzanotte':`a mezzanotte tra ${g(L-864e5)} e ${g(L)}`;return`${L===o?'oggi':g(L)} alle ${h}`}
function chiusoT(){const m=Core.mercato(now());return['Mercato chiuso',m.chiuso?`${m.n?`È chiuso per ${m.n}. `:''}Riapre ${quandoT(m.riapre)}.`:'Sta per riaprire.']}
// solo quando serve: chiusura anticipata oggi, festa domani, ultima ora prima della riapertura
function festaT(){const m=Core.mercato(now());if(m.chiuso)return Core.weekend(now())?'':`${m.n?`Il mercato è chiuso per ${m.n}: riapre`:'Il mercato riapre'} ${quandoT(m.riapre)}.`;const d=Core.trade(now()),f=Core.festa(d+864e5),P=[];if(m.presto)P.push(`Oggi l'oro chiude alle ${hm(m.chiude)}, per ${m.n}.`);if(f&&f.ore===undefined&&new Date(d+864e5).getUTCDay()%6)P.push(`Domani è chiuso per ${f.n}.`);return P.join(' ')}
