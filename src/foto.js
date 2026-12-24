/* ---- foto del grafico: un'immagine pulita da mandare, con i disegni e senza i lotti ---- */
let FOT=null,scat=false;const disegnaV=()=>S.view==='hm'?heat():S.view==='gr'?grafico():draw();
// ridisegna tutto senza selezioni e almeno a densità doppia, copia, e rimette com'era: succede prima che lo schermo si aggiorni
function scatta(){if(domOn()&&!wide.matches)return scattaD();const v=S.view,K=[dsel,hov,hsel,work,sel];let o=null;
  try{dsel=hov=hsel=work=sel=null;FO=true;DPR0=Math.min(3,Math.max(2,devicePixelRatio||1));size();disegnaV();
    const{W,H}=view,d=DPR0,T=50,c=v==='hm'?TH.scuro:C,g=(o=document.createElement('canvas')).getContext('2d');o.width=Math.round(W*d);o.height=Math.round((H+T)*d);
    const z=ora(),x=v==='hm'?now()-hoff:Tx(view.pw),qui=x>=z-(v==='hm'?3e4:view.tfm),t=qui?z:v==='hm'?x:slotAt(x),tf=v==='gr'?S.gtf:S.tf;   // se si guarda il passato, la data è quella del bordo destro
    g.setTransform(d,0,0,d,0,0);g.fillStyle=c.bg;g.fillRect(0,0,W,H+T);g.fillStyle=c.line;g.fillRect(0,T-1,W,1);g.textBaseline='middle';
    g.fillStyle=c.ink;g.textAlign='left';g.font=`700 16px ${F}`;g.fillText(v==='hm'?'Oro, ordini in attesa':v==='fp'?`Oro, footprint ${TFN[tf]}`:`Oro, ${TFN[tf]}`,12,17);if(qui&&pz()!==null){g.textAlign='right';g.fillText(px(pz()),W-12,17)}
    const D=new Date(t).toLocaleDateString('it-IT',{timeZone:'Europe/Rome',weekday:'short',day:'numeric',month:W<520?'short':'long',year:'numeric'});
    g.textAlign='left';g.fillStyle=c.mute;g.font=`13px ${F}`;g.fillText(`${D}${qui||tf<1440?`, ${hm(t)}`:''} · ${v==='hm'?'Binance, Bybit e OKX':v==='fp'&&S.all?'cinque exchange':v==='gr'&&t<cuci()?'XAUUSD, storico':'XAUUSDT su Binance'}${S.use&&S.off!==null?', riportato al broker':''}${v==='gr'&&RP.on?' · replay':''}`,12,36);
    g.setTransform(1,0,0,1,0,0);for(const q of v==='hm'?[hv]:[cv,ov])g.drawImage(q,0,Math.round(T*d));
    const r=new Date(t+Core.off(t)).toISOString();o.nome=`oro-${v==='hm'?'ordini':v==='fp'?'footprint-'+TFN[tf]:TFN[tf]}-${r.slice(0,10)}-${r.slice(11,16).replace(':','')}.png`}
  finally{FO=false;DPR0=0;[dsel,hov,hsel,work,sel]=K;size();disegnaV()}return o}
// sul telefono il DOM prende il posto del grafico: si fotografa quello
function scattaD(){const c=$('dm'),d=c.width/c.clientWidth,W=c.clientWidth,T=50,o=document.createElement('canvas'),g=o.getContext('2d');DM.q=null;dom();o.width=c.width;o.height=c.height+Math.round(T*d);g.setTransform(d,0,0,d,0,0);g.fillStyle=C.bg;g.fillRect(0,0,W,T);g.fillStyle=C.line;g.fillRect(0,T-1,W,1);g.textBaseline='middle';
  g.fillStyle=C.ink;g.font=`700 16px ${F}`;g.fillText('Oro, DOM',12,17);g.fillStyle=C.mute;g.font=`13px ${F}`;g.fillText(`${new Date(now()).toLocaleDateString('it-IT',{timeZone:'Europe/Rome',weekday:'short',day:'numeric',month:'short',year:'numeric'})}, ${hm(now())} · Binance, Bybit e OKX`,12,36);g.setTransform(1,0,0,1,0,0);g.drawImage(c,0,Math.round(T*d));
  const r=new Date(now()+Core.off(now())).toISOString();o.nome=`oro-dom-${r.slice(0,10)}-${r.slice(11,16).replace(':','')}.png`;return o}
function foto(){if(scat||$('fo').open)return;BD.classList.remove('dt');$('pb').setAttribute('aria-expanded',false);if(tool)pick(null);if(S.view!=='hm'&&!view.Y||last===null)return avviso('Il grafico sta ancora caricando.');
  scat=true;const o=scatta();$('fon').hidden=domOn()&&!wide.matches;o.toBlob(b=>{scat=false;if(!b)return avviso('Foto non riuscita, riprova.');FOT={b,n:o.nome,f:new File([b],o.nome,{type:'image/png'}),u:URL.createObjectURL(b)};$('foi').src=FOT.u;$('foi').width=o.width;$('foi').height=o.height;
    const s=!!navigator.canShare?.({files:[FOT.f]}),c=!!(window.ClipboardItem&&navigator.clipboard?.write),p=s&&dito.matches?'fos':c?'foc':'fod';$('fos').hidden=!s;$('foc').hidden=!c;for(const i of['fos','foc','fod'])$(i).classList.toggle('pieno',i===p);
    $('foc').textContent='Copia';$('fod').href=FOT.u;$('fod').download=FOT.n;$('fo').showModal();$(p).focus()},'image/png')}
$('ft').onclick=$('ft2').onclick=e=>{e.stopPropagation();foto()};
$('fos').onclick=()=>navigator.share({files:[FOT.f]}).catch(()=>{});
$('foc').onclick=async()=>{const b=$('foc');try{await navigator.clipboard.write([new ClipboardItem({'image/png':FOT.b})]);b.textContent='Copiata'}catch{b.textContent='Non riesce: usa Scarica'}setTimeout(()=>b.textContent='Copia',2500)};
$('fox').onclick=()=>$('fo').close();$('fo').addEventListener('close',()=>{if(FOT)URL.revokeObjectURL(FOT.u);FOT=null;$('foi').removeAttribute('src');sveglia()});
// dove manca closedby (Safari) si chiude lo stesso toccando fuori
if(!('closedBy'in HTMLDialogElement.prototype)){const fuori=e=>{const r=$('fo').getBoundingClientRect();return e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom};let giu=false;$('fo').addEventListener('pointerdown',e=>giu=fuori(e));$('fo').addEventListener('pointerup',e=>{if(giu&&fuori(e))$('fo').close()})}
