/* ---- candele M15 dal 2012 a dicembre 2025: servono a Statistiche, a Chiedi e al grafico. Si scaricano solo quando servono ---- */
const H10={D:null,K:null,kk:'',busy:false,err:0,wait:0},F10=STORIA-864e5;
async function dieci(){if(H10.D||H10.busy||now()<H10.wait)return;H10.busy=true;try{H10.D=await apriS('oro-m15.bin');dirty=true;H10.err=0;lento=0}catch(e){H10.vecchio=e.message==='vecchio';H10.err++;H10.wait=now()+20000*H10.err}H10.busy=false;dirty=true}
const K10=()=>{const k=[S.aS,S.aE].join();if(H10.D&&H10.kk!==k){H10.K=Core.contesto(H10.D,cfg(),F10);H10.kk=k;H10.g=[...H10.K.values()].filter(k=>k.g!==null).length}return H10.K};
const dieciT=()=>H10.D?'':H10.vecchio?'Questo browser è troppo vecchio per aprire lo storico.':H10.err&&!H10.busy?'Lo storico non si scarica: riprovo tra poco.':'Scarico le candele dal 2012, un megabyte e mezzo.';
// quanto si muove l'oro in una giornata tipica di adesso
const mgOra=()=>{const L=[...KG().values()];for(let i=L.length-1;i>=0;i--)if(L[i].mg)return L[i].mg;return null};

/* verso della giornata: alle 11:00 il prezzo nel terzo alto o basso del range, fino alle 17:30 */
const VERSO10={n:2443,g:.513,m:.048};let vsK='',vsV=null;
const versoG=()=>A5.vivo&&!Core.weekend(now())?Core.verso(D5,oggiG(),now(),KG()):null;
function versiA(){if(!A5.ok)return null;const k=oggiG()+'|'+A5.v;if(k!==vsK){vsK=k;vsV=Core.versi(D5,oggiG(),KG())}return vsV}
const VN={su:'Su',giu:'Giù',neutro:'Neutro'},terzoT=p=>p>2/3?'nel terzo alto':p<1/3?'nel terzo basso':'a metà';
function versoRun(e){const q=x=>e.querySelector(x),v=versoG(),V=versiA(),w=Core.weekend(now());put3(q('.n'),w||!v?'–':v.st==='presto'?'Alle 11:00':`<span data-v="${v.st}">${VN[v.st]}</span>`);
  put3(q('.m'),w?'Mercato chiuso.':!v?annoT()||'Aspetto le prime candele.':v.st==='presto'?`Per ora il prezzo è ${terzoT(v.p)} del range.`:v.st==='neutro'?'Alle 11:00 il prezzo era a metà del range.':`Alle 11:00 era ${terzoT(v.p)}. ${v.chiuso?'Fino alle 17:30':'Da allora'} ${v.m>0?'+':v.m<0?'−':''}${Math.abs(v.m).toFixed(1)} $.`);
  put3(q('.corsia'),v?`<i style="left:${v.p*100}%"></i>`:'');q('.corsia').hidden=!v;if(v)put3(q('.est'),`<span>${px(v.b.l,0)}</span><span>${px(v.b.h,0)}</span>`);else put3(q('.est'),'');
  if(V){const L=V.slice(-20),mx=Math.max(.2,...L.map(x=>Math.abs(x.r))),W=200,H=44,b=W/20;put3(q('svg'),L.map((x,i)=>{const h=Math.max(1.5,Math.abs(x.r)/mx*21);return`<rect x="${i*b+1}" y="${(x.r>0?22-h:22).toFixed(1)}" width="${b-2}" height="${h.toFixed(1)}" rx="1" fill="var(--${x.r>0?'ink':'edge'})"/>`}).join(''));
    const m=V.reduce((a,x)=>a+x.r,0)/V.length,pc=v=>(v>0?'+':v<0?'−':'')+Math.round(Math.abs(v)*100)+'%';put3(q('p'),`Ultimi 20: ${L.filter(x=>x.r>0).length} giusti. In media rende ${pc(m)} del range in un anno, ${pc(VERSO10.m)} dal 2012 al 2025: un indizio, non un ingresso.`)}else{put3(q('svg'),'');put3(q('p'),'')}}

/* lo stop appena oltre un numero tondo */
const tondoDi=(s,sd)=>Core.tondo(s+shift(),sd);
function tondoT(s,sd){const n=tondoDi(s,sd);return n===null?'':`Lo stop è appena oltre ${n}: sui numeri tondi si ammassano gli stop. Meglio prima del numero, o qualche dollaro più lontano.`}
