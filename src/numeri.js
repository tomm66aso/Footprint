/* ---- i numeri USA appena usciti, dal testo ufficiale del BLS (api/numeri.js), e la stima dell'inflazione della Fed di Cleveland ---- */
const NU={D:{},cl:null,t:0,w:0,busy:false,fatti:new Set()},NUS=['NFP','CPI','PPI','JOLTS'];
const numN=(v,u)=>{const n=Math.abs(v);return`${v<0?'−':''}${u==='%'?n.toFixed(Math.abs(n*10-Math.round(n*10))<1e-9?1:2):+n.toFixed(2)}${u}`};
async function numeriOn(){if(NU.busy||now()<NU.t||location.protocol==='file:')return;NU.busy=true;NU.t=now()+3*MIN;try{const r=await fetch('/api/numeri',{signal:AbortSignal.timeout(20000)}),j=r.ok?await r.json():null;if(j?.dati){Object.assign(NU.D,j.dati);if(Array.isArray(j.cleveland))NU.cl=j.cleveland;NU.t=now()+30*MIN;MA.nuovo=dirty=true}}catch{}NU.busy=false}
const uscitoU=(s,t)=>NU.D[s]?.t>=t-MIN&&NU.D[s].v!==null?NU.D[s]:null;
// appena scatta l'orario: ogni 10 secondi nei primi 5 minuti, poi una volta al minuto fino a un'ora
async function attesaU(s,t){const a=now()-t;if(!NUS.includes(s)||uscitoU(s,t)||a<0||a>60*MIN||now()<NU.w||location.protocol==='file:')return;NU.w=now()+(a<5*MIN?10000:MIN);try{const r=await fetch(`/api/numeri?s=${s}&t=${t}`,{signal:AbortSignal.timeout(12000)}),j=r.ok?await r.json():null;if(j?.dati?.[s]){NU.D[s]=j.dati[s];if(uscitoU(s,t))MA.nuovo=true;dirty=true}}catch{}}
// una previsione scritta come 55K, 0.3% o 7.21M
const letta=x=>{const m=String(x||'').replace('−','-').match(/^\s*(-?[\d.]+)\s*([KM%])/i);return m?{v:+m[1],u:m[2].toUpperCase()}:null};
// 1 sopra le attese, -1 sotto, 0 in linea, null se non si può dire. I posti vacanti escono con un decimale solo
function contro(q,a){const p=letta(a);if(!p||p.u!==q.u)return null;const d=q.v-p.v,k=q.u==='M'?.0501:1e-6;return Math.abs(d)<=k?0:Math.sign(d)}
const altriU=q=>q.altri?.length?q.altri.map(([n,v,u])=>`${n} <b>${numN(v,u)}</b>`).join(', '):'';
// la riga sotto il nome del dato; x: la voce del calendario con la previsione
function numeroU(s,t,x){if(s==='PCE'||s==='CPI'){numeriOn();const q=uscitoU(s,t);if(!q&&t>now()-60*MIN){const d=new Date(Core.localDay(t)),k=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()-1,1)).toISOString().slice(0,7),c=NU.cl?.find(c=>c.k===k)?.mese,i=s==='CPI'?0:2;if(t>now()&&c&&c[i+1]!==null)return`La Fed di Cleveland stima <b>${numN(c[i+1],'%')}</b> core sul mese${c[i]!==null?`, <b>${numN(c[i],'%')}</b> totale`:''}.`}}
  if(!NUS.includes(s))return'';numeriOn();const viva=t<=now(),q=viva?uscitoU(s,t):NU.D[s];if(viva&&!q){attesaU(s,t);return now()-t<60*MIN?'Aspetto il numero ufficiale…':''}if(!q||q.v===null)return'';
  const v=`<b>${numN(q.v,q.u)}</b>`,al=altriU(q);if(!viva)return`L'ultimo, ${new Date(Core.localDay(q.t)).toLocaleDateString('it-IT',{timeZone:'UTC',day:'numeric',month:'long'})}: ${v}${s==='CPI'?' core':''}${al?`, ${al}`:''}.`;
  const c=contro(q,x?.a);if(c&&!NU.fatti.has(t)){NU.fatti.add(t);if(S.usc?.[t]===undefined){S.usc={...S.usc,[t]:c>0?1:0};save();MA.nuovo=true}}
  return`Uscito ${v}${s==='CPI'?' core':''}${c===null?'':c?`, <b>${c>0?'sopra':'sotto'} le attese</b>`:', in linea con le attese'}${al?` · ${al}`:''}.`}
