/* ---- la prima volta: due domande e il grafico è già sistemato. Chi ha già usato il sito non la vede ---- */
const INI={p:1,v:'due',st:{gP:true,gS:false,gA:true,gL:true}};
const SCELTE=()=>[['solo','Solo il grafico','Le candele a tutto spazio.',[1]],['due','Grafico e footprint',wide.matches?'Candele a sinistra, volumi per prezzo a destra.':'Candele sopra, volumi per prezzo sotto.',[2]],wide.matches?['dom','Grafico, footprint e DOM','In più gli ordini in attesa, riga per riga.',[2,1]]:['ord','Grafico e ordini in attesa','Candele sopra, dove aspettano gli ordini sotto.',[2]]];
const SUL=[['gP','Probabilità','Dove può arrivare il prezzo entro sera.'],['gS','Volume profile','Uno per ogni sessione.'],['gA','Range dell\'Asia','Massimo e minimo della notte.'],['gL','Massimo e minimo di ieri','']];
function inizio(){const u=INI.p===1;put3($('inih'),u?'Come guardi l\'oro di solito?':'Cosa vuoi sul grafico?');put3($('inip'),`Passo ${INI.p} di 2. ${u?'Si cambia quando vuoi dal tasto Disposizioni.':'Si toglie e si mette quando vuoi.'}`);
  put3($('inib'),u?SCELTE().map(([k,n,t,[c,d]])=>`<label class="sce"><input type="radio" name="ini" value="${k}"${INI.v===k?' checked':''}><span class="ics">${iconaR(c)}${d?'<svg viewBox="0 0 8 16" aria-hidden="true"><path d="M1.500 1.500h5v13h-5zM1.500 5h5M1.500 8.300h5M1.500 11.500h5"/></svg>':''}</span><span><b>${n}</b><small>${t}</small></span></label>`).join('')
    :SUL.map(([k,n,t])=>`<label class="sce"><input type="checkbox" value="${k}"${INI.st[k]?' checked':''}><span><b>${n}</b>${t?`<small>${t}</small>`:''}</span></label>`).join(''));$('inia').textContent=u?'Avanti':'Vai al grafico';$('inis').textContent=u?'Salta, guardo da solo':'Indietro'}
function finito(){const s=INI.st,q={gP:s.gP,gS:s.gS};S.gA=s.gA;S.gL=s.gL;S.gP=s.gP;S.gS=s.gS;for(const[i,k]of[['cGA','gA'],['cGL','gL'],['cGP','gP']])$(i).checked=!!S[k];if(INI.v==='dom')S.dm=true;const g={v:'gr',gtf:15,...q};
  $('ini').close();applica(INI.v==='solo'?{n:1,P:[g]}:{n:2,fx:.56,P:[g,INI.v==='ord'?{v:'hm'}:{v:'fp',tf:5}]})}
$('inib').onchange=e=>{const t=e.target;if(t.type==='radio')INI.v=t.value;else INI.st[t.value]=t.checked};
$('inif').onsubmit=e=>{e.preventDefault();if(INI.p===1){INI.p=2;inizio();$('inih').focus()}else finito()};
$('inis').onclick=()=>{if(INI.p===2){INI.p=1;inizio();$('inih').focus()}else $('ini').close()};
const apriIni=()=>{INI.p=1;inizio();$('ini').showModal();$('inih').focus()};
$('ini').addEventListener('close',()=>{S.ini=1;save()});
$('inir').onclick=()=>{$('imp').close();apriIni()};
