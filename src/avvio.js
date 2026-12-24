/* ---- avvio ---- */
$('rk').value=S.rk;$('rk').onchange=e=>{const v=num(e.target.value);S.rk=v===null?S.rk:Math.max(1,Math.min(1e6,v));e.target.value=S.rk;save();bar2();dirty=true};
$('oRR').value=S.rr;$('oX').value=S.exit;$('oC').value=S.cost;
for(const i of['aS','aE','lE','thr'])$(i).value=S[i];$('sTf').value=S.sTf;$('stp').value=S.stp;
for(const[i,k]of[['cLv','lv'],['cCv','cv'],['cLq','lq'],['cNm','num'],['cVp','vp'],['cAb','ab'],['hB','hB'],['hZ','hZ'],['hW','hW'],['cGA','gA'],['cGL','gL'],['cGV','gV'],['cGD','gD'],['cGW','gW'],['cGP','gP']]){$(i).checked=S[k];$(i).onchange=e=>{S[k]=e.target.checked;save();dirty=true}}
if(![1,3,5,15,30,60].includes(S.tf))S.tf=5;if(!TFN[S.gtf])S.gtf=15;
elencoDis();costruisci();$('cGS').checked=!!S.gS;mark();mark2();mark3();offText();occhio();monta();vaiV(DAHASH(location.hash)||(HASH[S.view]?S.view:'db'));
// i grafici non fanno partire da soli il caricamento dei caratteri: glielo si chiede
Promise.all([400,500,600,700].map(w=>document.fonts?.load(`${w} 13px "Archivo Narrow"`))).catch(()=>{}).then(()=>{dirty=hfast=true;lento=0});
let lp=0,pf=0,shown='';
// prezzo in testata: dal vivo, oppure quello del replay
function testata(){const rp=S.view==='gr'&&RP.on,p=pz(),o=rp?null:open0(),d=p!==null&&o!==null?p-o:null,s=p===null?'–':px(p),k=S.view+s+(rp?RP.t:d===null?'':d.toFixed(1));if(k===shown)return;shown=k;$('price').textContent=s;const c=$('chg');
  c.dataset.d=rp?'rp':d===null?'':d>=0?'su':'giu';c.textContent=rp?`${(ampio.matches?`Replay, ${giorno(RP.t,1)}`:giorno(RP.t,1).slice(4)).replace(/ \d{4}$/,'')} ${new Date(RP.t+Core.off(RP.t)).getUTCFullYear()}, ${hm(RP.t)}`:d===null?'':`${d>=0?'+':'−'}${Math.abs(d).toFixed(1)} $${ampio.matches&&!GK.includes(S.view)?' dalle 23:00':''}`;document.title=(last===null?'':px(last,1)+' · ')+'Oro dal vivo'}
function frame(t){requestAnimationFrame(frame);const v=S.view,g=v==='gr'||v==='fp';
  if(glide){const d=Math.min(40,t-glide.t);glide.t=t;off+=glide.x*d/V.cw;if(man)man.mid+=glide.y*d/man.ppd;const k=Math.exp(-d/260);glide.x*=k;glide.y*=k;if(Math.hypot(glide.x,glide.y)<.03||!g)glide=null;live1()}
  if(v==='gr')scorri(Math.min(120,t-pf));pf=t;
  if((dirty||t-lp>1000)&&t-lp>(v==='hm'?hfast?60:450:['st','db','ma'].includes(v)?300:ffast?0:RP.play?30:110)){lp=t;dirty=false;hfast=false;v==='hm'?heat():v==='st'?statV(t):v==='db'?cruscotto(t):v==='ma'?macroV(t):v==='gr'?grafico():draw();ffast=false;testata();if(GK.includes(v))sporcaR()}
  if(GK.includes(v)&&multi())giraRi(t)}
requestAnimationFrame(frame);if(NUOVO&&(!location.hash||location.hash==='#oggi'))apriIni();
setInterval(pump,100);
setInterval(()=>{if(hist==='err'&&live)klines().then(slow)},30000);
setInterval(()=>{quality();control();if(live&&now()-lastMsg>25000)restart();
  const old=now()-50*36e5;for(const t of mins.keys())if(t<old)mins.delete(t);
  const of=Math.floor((now()-FKEEP)/5000);for(const Q of[fine,BIN])for(const k of Q.keys())if(k<of)Q.delete(k)},5000);
document.addEventListener('visibilitychange',()=>{if(document.hidden)return;lento=0;dirty=true;if(now()-lastMsg>12000)restart();
  if(hmOn)for(const b of BK)if(!b.ws||now()-b.msg>30000){b.try=0;bReset(b)}
  for(const x of X)if(!x.ws||now()-x.msg>30000){const w=x.ws;if(w){xAgain(x);try{w.close()}catch{}}x.try=0;xOpen(x)}});
addEventListener('online',()=>{restart();for(const x of X)if(!x.ok)xOpen(x)});
loadOg();setInterval(loadOg,36e5);klines().then(slow).then(oiNow);setInterval(()=>{if(hist==='ok'&&!document.hidden)annoApri()},2500);open();X.forEach(xOpen);setInterval(oiNow,15000);setInterval(slow,600000);
new ResizeObserver(()=>equity()).observe($('eq'));
window.__fp={valPz,PZM,PZL,now,GRB,freschiD,bolleDm,ARB,BST,BOK,bolleV,SW,BIN,LB,AG,minL,sbil,strada,muriI,assorbI,solitoI,cumulaI,altezze,GRUPPI,mangiato,contaL,RI,attiva,disponi,applica,CUR:()=>CUR,conR,off:()=>off,periodiV,profiloV,D5,A5,ST,abitudiniS,altreV,tradeT,csvT,tuttoT,MK,MKw,perche,legamiM,giornateM,NZ:()=>NZ,filo,situazione,livelliO,MA,cfg,annoSalva,dis:()=>({DR,dsel,tool,work,man,G}),Xt,Tx,Py,vw:()=>view,overlay,DM,libroD,mins,S,Core,X,OI,h1,liq,accord,BK,H,gone,big,wallsNow,Hs,fine,m15,day0,area,abs,prof,rel,KB,RP,serie,SE,prossima,vai,allarmi,esito,boxOf,ext:()=>({CH,EV,TA,COT,IV0,PAST,U15,oggiErr,HM}),mem:()=>[mem,memT],store,dots:()=>dotV,cols,zone:()=>ZN,thr:()=>bigThr,testo:()=>btTxt,state:()=>({minId,maxId,cover,gaps,hist,live,off,step,exhausted,last})};
