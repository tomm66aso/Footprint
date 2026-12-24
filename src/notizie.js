/* ---- titoli delle notizie e quanto si è mosso l'oro dopo ognuna ---- */
let NZ=[],nzS='wait',nzT=0;
async function loadNz(){if(nzS==='busy'||document.hidden&&NZ.length||now()-nzT<9e4)return;nzT=now();const p=nzS;nzS='busy';try{const r=await fetch('/api/notizie');if(!r.ok)throw 0;const d=await r.json();NZ=(d.notizie||[]).filter(x=>x&&typeof x.n==='string'&&x.t>0&&/^https:\/\//.test(x.u||''));nzS=NZ.length?'ok':'vuoto'}catch{nzS=NZ.length?'ok':'err'}dirty=true}
let nzOn=false;function notizieOn(){if(!nzOn){nzOn=true;setInterval(()=>{if(S.view==='db'||S.view==='ma')loadNz()},18e4)}loadNz()}
// dollari mossi dall'oro nei minuti dopo un istante: dai minuti dal vivo, o dalle candele da 5 minuti se è passato troppo tempo
function reazione(t,m=15){const a=Math.floor(t/MIN)*MIN,z=Math.min(a+m*MIN,now());if(now()-t<MIN||Core.weekend(t))return null;let p0=null,p1=null;const k=mins.get(a);
  if(k?.o!==undefined){p0=k.o;for(let q=Math.floor((z-1)/MIN)*MIN;q>=a;q-=MIN){const c=mins.get(q)?.c;if(c!==undefined){p1=c;break}}}else if(A5.vivo){const b=Core.fascia(D5,Math.floor(a/P5)*P5,Math.floor(a/P5)*P5+m*MIN);if(b){p0=b.o;p1=b.c}}
  return p0===null||p1===null?null:{v:p1-p0,fatto:now()>=a+m*MIN}}
function notizieH(n=8){if(!NZ.length)return`<li class="solo">${nzS==='err'?'Le notizie non rispondono adesso.':nzS==='vuoto'?'Nessun titolo rilevante nelle ultime ore.':'Carico i titoli…'}</li>`;const d0=Core.localDay(now());
  return NZ.slice(0,n).map(x=>{const r=reazione(x.t),g=Core.localDay(x.t);return`<li><a href="${esc(x.u)}" target="_blank" rel="noopener noreferrer"><span>${g===d0?hm(x.t):g===d0-864e5?`ieri ${hm(x.t)}`:`${GSETT[new Date(g).getUTCDay()].slice(0,3)} ${hm(x.t)}`}</span><div><b>${esc(x.n)}</b><small>${esc(x.g)}, ${esc(x.f)}</small></div><b data-v="${!r||Math.abs(r.v)<.05?'':r.v>0?'su':'giu'}">${r?dollS(r.v):''}</b></a></li>`}).join('')}
