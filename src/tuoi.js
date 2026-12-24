/* ---- i tuoi dati: quello che hai scritto sta solo in questo browser. Da qui si scarica, e non si cancella niente ---- */
const TPRE='footprint-oro',leggiT=k=>readL(k,null),chiaviT=()=>{try{return Object.keys(localStorage).filter(k=>k.startsWith(TPRE)).sort()}catch{return[]}};
const scaricaT=(nome,testo,tipo)=>{const a=document.createElement('a'),u=URL.createObjectURL(new Blob([testo],{type:tipo}));a.href=u;a.download=nome;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),3e4)};
const giornoF=()=>{const d=new Date(now()+Core.off(now())).toISOString();return d.slice(0,10)};
// i trade segnati nel vecchio diario, quello che era rimasto aperto e quelli di prova nel replay
function tradeT(){const L=[],A=k=>{const v=leggiT(k);return Array.isArray(v)?v:[]},ap=leggiT(TPRE+'-aperto');
  for(const t of A(TPRE+'-diario'))L.push({f:t.f,da:'diario',v:t.sd>0?'long':'short',n:t.n||'',e:t.e,s:t.s,g:t.g,p:t.p,st:{stop:'stop',target:'obiettivo',mano:'a mano'}[t.st]||'',r:t.r,rk:t.rk,mx:t.mx,mae:t.mae,z:t.t});
  if(ap?.e>0)L.push({f:ap.f,da:'aperto',v:ap.sd>0?'long':'short',n:ap.n||'',e:ap.e,s:ap.s0,g:ap.g,rk:ap.rk,mx:ap.mx,mae:ap.mae});
  for(const t of A(TPRE+'-trade'))L.push({f:t.f,da:'replay',v:t.k==='L'?'long':'short',n:'',e:t.e,s:t.s,p:t.p,r:t.r,z:t.t});return L.filter(t=>t.f>0).sort((a,b)=>a.f-b.f)}
const COLT=[['Giorno',t=>new Date(t.f).toLocaleDateString('it-IT',{timeZone:'Europe/Rome',day:'2-digit',month:'2-digit',year:'numeric'})],['Ora',t=>hm(t.f)],['Da dove',t=>t.da],['Verso',t=>t.v],['Setup',t=>t.n],['Entrata',t=>t.e],['Stop',t=>t.s],['Obiettivo',t=>t.g],['Uscita',t=>t.p],['Come è finito',t=>t.st],['Chiuso alle',t=>t.z?hm(t.z):''],['R',t=>t.r],['Rischio in $',t=>t.rk],['A favore fino a R',t=>t.mx],['Contro fino a R',t=>t.mae]];
// punto e virgola e virgola decimale: così Excel in italiano lo apre già a colonne. Un testo che comincia come una formula resta testo
const cellaT=v=>{if(v===undefined||v===null)return'';if(typeof v==='number')return String(Math.round(v*1000)/1000).replace('.',',');v=String(v);if(/^[=+\-@\t\r]/.test(v))v="'"+v;return/[;"\n\r]/.test(v)?`"${v.replace(/"/g,'""')}"`:v};
const csvT=()=>'\ufeff'+[COLT.map(c=>c[0]).join(';'),...tradeT().map(t=>COLT.map(c=>cellaT(c[1](t))).join(';'))].join('\r\n')+'\r\n';
const tuttoT=()=>JSON.stringify({sito:location.host,scaricato:new Date(now()).toISOString(),dati:Object.fromEntries(chiaviT().map(k=>[k,leggiT(k)]))},null,1);
// cosa era rimasto delle sezioni Setup e Diario, detto a parole
function restaT(){const L=[],n=tradeT().filter(t=>t.da!=='replay').length,su=leggiT(TPRE+'-setup'),no=leggiT(TPRE+'-note'),oc=leggiT(TPRE+'-occhio');if(n)L.push(n===1?'un trade':`${n} trade`);if(Array.isArray(su)&&su.length)L.push(su.length===1?'un setup':`${su.length} setup`);
  const nn=no?Object.values(no).filter(Boolean).length:0;if(nn||leggiT(TPRE+'-appunti'))L.push('le note');if(oc&&Object.keys(oc).length)L.push('i casi che avevi giudicato');return L}
const elencoT=L=>L.length>1?L.slice(0,-1).join(', ')+' e '+L.at(-1):L[0]||'';
function mostraT(){const L=restaT(),n=tradeT().length;$('tut').textContent=`Disegni, impostazioni${L.length?', '+elencoT(L):n?' e trade del replay':''} stanno solo in questo browser. Scaricali da ogni dispositivo che usi.`;$('tub').hidden=!n;
  const b=$('tuo');b.hidden=!L.length||!!S.tuo;if(!b.hidden)put3(b,`<div><b>Setup e Diario non ci sono più</b><p>Qui restano ${elencoT(L)}: non ho cancellato niente. Scaricali quando vuoi, anche dalle Opzioni.</p></div><button type="button" class="btn pieno" data-a="tutto">Scarica tutto</button>${tradeT().some(t=>t.da!=='replay')?'<button type="button" class="btn" data-a="trade">Scarica i trade</button>':''}<button type="button" class="btn" data-a="via">Chiudi</button>`)}
const faiT=a=>{if(a==='tutto')scaricaT(`oro-i-tuoi-dati-${giornoF()}.json`,tuttoT(),'application/json');else if(a==='trade')scaricaT(`oro-trade-${giornoF()}.csv`,csvT(),'text/csv;charset=utf-8');else if(a==='via'){S.tuo=1;save();mostraT()}};
$('tua').onclick=()=>faiT('tutto');$('tub').onclick=()=>faiT('trade');$('tuo').onclick=e=>faiT(e.target.closest('[data-a]')?.dataset.a);
