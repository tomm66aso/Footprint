/* ---- impostazioni e broker ---- */
for(const i of['aS','aE','lE'])$(i).onchange=e=>{const o=S[i];if(!e.target.value)return e.target.value=o;S[i]=e.target.value;
  const c=cfg();if(!(c.aS<c.aE&&c.aE<c.lE)){S[i]=o;e.target.value=o}save();if(m15.size)normal();dirty=true};
$('sTf').onchange=e=>{S.sTf=+e.target.value;save();dirty=true};
$('stp').onchange=e=>{S.stp=+e.target.value;save();dirty=true};
$('thr').onchange=e=>{const v=num(e.target.value);S.thr=v===null?S.thr:Math.max(0,Math.min(50,v));e.target.value=S.thr;save();dirty=true};
function offText(t){$('buse').checked=S.use;$('buse').disabled=S.off===null;
  $('srcline').textContent=S.use&&S.off!==null?`Prezzi del broker, ${S.off>=0?'+':'−'}${Math.abs(S.off).toFixed(2)} $`:'';
  $('offmsg').textContent=t||(S.off===null?'':`Differenza salvata: ${S.off>=0?'+':'−'}${Math.abs(S.off).toFixed(2)} $ alle ${hm(S.offAt)}. Cambia nel tempo: riallinea ogni mattina.`)}
$('bset').onclick=()=>{const v=num($('bp').value);
  if(v===null)return offText('Scrivi un prezzo, per esempio 3641.20.');
  if(last===null||!live)return offText('Aspetto il prezzo di Binance: riprova tra un momento.');
  const d=v-last;if(Math.abs(d)>last*.01)return offText(`Il prezzo dista ${Math.abs(d).toFixed(0)} $ da Binance (${last.toFixed(2)}). Controlla di aver scritto quello giusto.`);
  S.off=d;S.offAt=now();S.use=true;$('bp').value='';save();offText();dirty=true};
$('buse').onchange=e=>{S.use=e.target.checked;save();offText();dirty=true};


$('impo').onclick=()=>$('imp').showModal();
$('imp').onclick=e=>{if(e.target===$('imp')||e.target.closest('[data-x]'))$('imp').close()};
const mark3=()=>{for(const b of $('tem').children)b.setAttribute('aria-pressed',b.dataset.v===S.tema)};
$('tem').onclick=e=>{const v=e.target.dataset?.v;if(!v)return;S.tema=v;tema();mark3();save();styK='';bar2();dirty=hfast=true};
chiaroOs.addEventListener('change',()=>{tema();dirty=hfast=true});
