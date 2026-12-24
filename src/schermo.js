/* ---- schermo intero: il grafico prende tutto, i comandi galleggiano e si nascondono da soli ---- */
let qT=0,tocco=null;const BD=document.body,dito=matchMedia('(hover:none)'),intero=()=>BD.classList.contains('full');
// quando devono restare: replay, disegno in corso, pannello aperto, mouse o tastiera sui comandi
const serve=()=>RP.on||!!tool||!$('sty').hidden||BD.classList.contains('dt')||!!document.querySelector('dialog[open]')||!dito.matches&&!!document.querySelector('header:hover,#dt:hover,#pmw:hover,#hcsw:hover,#au:hover,#now:hover')||!!document.activeElement?.closest('header,#dt,#pmw,#hcsw')&&document.activeElement.matches(':focus-visible');
function dormi(){clearTimeout(qT);if(!intero())return;if(serve())qT=setTimeout(dormi,900);else BD.classList.add('quieto')}
function sveglia(){BD.classList.remove('quieto');clearTimeout(qT);if(intero())qT=setTimeout(dormi,2600)}
function entra(){(S.view==='hm'?hv:cv).focus({preventScroll:true});if(!S.fsI){S.fsI=1;save();avviso(dito.matches?'Tocca il grafico per far tornare i comandi.':'Muovi il mouse per far tornare i comandi.')}}
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&!e.buttons&&intero()&&(e.movementX||e.movementY))sveglia()},{passive:true});
// col dito: un tocco li mostra, un altro li nasconde, trascinare non cambia niente
addEventListener('pointerdown',e=>{tocco=intero()&&!P.size?{id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp,q:BD.classList.contains('quieto'),g:e.target===cv||e.target===hv||e.target===dcv,u:serve()}:null},true);
addEventListener('pointerup',e=>{const q=tocco;if(!q||q.id!==e.pointerId)return;tocco=null;if(e.pointerType==='mouse'||!intero())return;if(!q.g)return sveglia();
  if(Math.hypot(e.clientX-q.x,e.clientY-q.y)>10||e.timeStamp-q.t>500)return;q.q||q.u||serve()?sveglia():dormi()});
addEventListener('keydown',e=>{if(!intero())return;if(e.key==='Tab')sveglia();else if(e.key==='Escape'&&!document.fullscreenElement&&!tool&&$('sty').hidden&&!document.querySelector('dialog[open]'))full(false)},true);
