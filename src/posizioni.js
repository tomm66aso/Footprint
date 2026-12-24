/* ---- posizioni aperte e quanti sono long, sotto le candele. I giorni passati dall'archivio pubblico di Binance (un file al giorno, circa 11 kB), le ultime 41 ore dalle letture a 5 minuti ---- */
const PZ0=Date.UTC(2025,11,11),PZM=new Map(),PZS={n:0,v:0,letto:null},PZL={A:[],B:[],t:0,busy:false},PZT=5*MIN;
const chiavePz=d=>-200000-d/864e5;
// quelli già nel browser si leggono tutti in una volta
function leggiPz(){return PZS.letto||(PZS.letto=(async()=>{const D=await dbp;if(!D)return;try{const s=D.transaction('libri').objectStore('libri'),r=IDBKeyRange.bound(-230000,-215000),a=q=>new Promise((ok,no)=>{q.onsuccess=()=>ok(q.result);q.onerror=no}),[K,V]=await Promise.all([a(s.getAllKeys(r)),a(s.getAll(r))]);K.forEach((k,i)=>{if(V[i]?.length===864)PZM.set((-200000-k)*864e5,{D:V[i],err:0,wait:0})})}catch{}PZS.ok=true;PZS.v++;dirty=true})())}
async function scaricaPz(d){const q=PZM.get(d);q.busy=true;PZS.n++;try{const g=new Date(d).toISOString().slice(0,10),r=await fetch(`https://data.binance.vision/data/futures/um/daily/metrics/${SYM}/${SYM}-metrics-${g}.zip`);
    // un giorno vecchio che manca non arriverà più, quello di ieri esce in mattinata
    if(r.status===404){if(now()-d>4*864e5)q.D=new Float32Array(864);else q.wait=now()+20*MIN}else{if(!r.ok)throw 0;q.D=Core.metriche(await apriZip(r),d);const D=await dbp;if(D)try{D.transaction('libri','readwrite').objectStore('libri').put(q.D,chiavePz(d))}catch{}}q.err=0}
  catch{q.wait=now()+15000*++q.err}q.busy=false;PZS.n--;PZS.v++;dirty=true}
function chiediPz(G){if(!window.DecompressionStream)return;leggiPz();if(!PZS.ok)return;const t=Math.floor(now()/864e5)*864e5;for(let i=G.length-1;i>=0&&PZS.n<4;i--){const d=G[i];if(d<PZ0||d>=t)continue;let q=PZM.get(d);if(!q)PZM.set(d,q={D:null,err:0,wait:0});if(!q.D&&!q.busy&&now()>=q.wait)scaricaPz(d)}}
// conti long e posizioni long dei grandi, dal vivo: una lettura ogni 5 minuti
async function vivoPz(){if(PZL.busy||now()<PZL.t)return;PZL.busy=true;const J=n=>fetch(`https://fapi.binance.com/futures/data/${n}?symbol=${SYM}&period=5m&limit=500`).then(r=>r.ok?r.json():Promise.reject()).then(a=>a.map(d=>[+d.timestamp,+d.longAccount]).filter(d=>d[1]>0&&d[1]<1).sort((x,y)=>x[0]-y[0]));
  try{const[A,B]=await Promise.all([J('globalLongShortAccountRatio'),J('topLongShortPositionRatio')]);PZL.A=A;PZL.B=B;PZL.t=now()+PZT;PZS.v++}catch{PZL.t=now()+MIN}PZL.busy=false;dirty=true}
// l'ultima lettura prima di t, al massimo di mezz'ora. j: 0 once aperte, 1 conti long, 2 posizioni long dei grandi
function valPz(t,j){for(let k=0,m=Math.floor(t/PZT)*PZT;k<7;k++,m-=PZT){const d=Math.floor(m/864e5)*864e5,v=PZM.get(d)?.D?.[Math.round((m-d)/PZT)*3+j];if(v>0)return v}
  const L=j?j===1?PZL.A:PZL.B:OI.binance||[],i=Core.lowerO1(L,t+1)-1;return i>=0&&t-L[i][0]<=30*MIN?L[i][1]:null}
const finePz=(A,i,tf)=>Math.min(Core.next(A[i][0],tf),ora());
// una linea per serie; con il numero di adesso a destra
function corsiaP(g,y,h,{A,X,i0,i1,cw,pw,tf},J,nome){g.fillStyle=C.line;g.fillRect(0,y,pw,1);if(A[i1][0]+tf*MIN<=PZ0){etiC(g,nome+': solo da dicembre 2025',y);return[]}
  const G=[];for(let i=i0;i<=i1;i++){const d=Math.floor((finePz(A,i,tf)-1)/864e5)*864e5;if(d>=PZ0&&G.at(-1)!==d)G.push(d)}chiediPz(G);if(J[0])vivoPz();
  const V=J.map(j=>{const R=[];for(let i=i0;i<=i1;i++)R.push(finePz(A,i,tf)<PZ0?null:valPz(finePz(A,i,tf),j));return R}),T=V.flat().filter(v=>v!==null),man=G.some(d=>{const q=PZM.get(d);return!q?.D&&d<Math.floor(now()/864e5)*864e5&&!(q?.wait>now())}),err=G.some(d=>PZM.get(d)?.err>1);
  const st=man?', carico…':err?': l\'archivio di Binance non risponde':'';if(!T.length){etiC(g,nome+(st||(RP.on?': nessun dato':', carico…')),y);return[]}
  let a=Math.min(...T),z=Math.max(...T);const u=Math.max((z-a)*.12,z*1e-4);a-=u;z+=u;const yy=v=>y+4+(h-8)*(1-(v-a)/(z-a)),O=[];if(J[0]&&a<.5&&z>.5){g.fillStyle=C.chip;g.fillRect(0,Math.round(yy(.5)),pw,1)}
  J.forEach((j,s)=>{g.strokeStyle=s?C.mute:C.ink;g.lineWidth=1.75;g.lineJoin='round';g.setLineDash(s?[4,3]:[]);g.beginPath();let on=false,e=null;V[s].forEach((v,k)=>{if(v===null){on=false;return}const x=X(i0+k)+cw/2,q=yy(v);on?g.lineTo(x,q):g.moveTo(x,q);on=true;e=[v,q,x]});g.stroke();g.setLineDash([]);
    if(e){g.fillStyle=s?C.mute:C.ink;g.beginPath();g.arc(e[2],e[1],2.75,0,7);g.fill();O.push({t:j?Math.round(e[0]*100)+'%':vol(e[0]),y:Math.max(y+9,Math.min(y+h-8,e[1])),m:s>0})}});
  if(O.length>1&&Math.abs(O[0].y-O[1].y)<13){const m=Math.max(y+15,Math.min(y+h-14,(O[0].y+O[1].y)/2)),k=O[0].y<=O[1].y?-6.5:6.5;O[0].y=m+k;O[1].y=m-k}etiC(g,nome+st,y);return O}
const corsiaO=(g,y,h,o)=>corsiaP(g,y,h,o,[0],'Posizioni aperte, once su Binance');
const corsiaL=(g,y,h,o)=>corsiaP(g,y,h,o,[1,2],o.pw>=430?'Quanti sono long: tutti i conti, tratteggiato i grandi':'Long: conti, grandi (- -)');
// la candela sotto il cursore, a parole
function leggiPos(A,i,tf){const P=[],t=finePz(A,i,tf);if(haI('oi')){const v=valPz(t,0),p=valPz(A[i][0],0);if(v)P.push(`Posizioni aperte <b>${vol(v)}</b> once${p?` (${p2(v/p-1)})`:''}`)}
  if(haI('ls')){const a=valPz(t,1),b=valPz(t,2);if(a)P.push(`Conti long <b>${Math.round(a*100)}%</b>${b?`, grandi <b>${Math.round(b*100)}%</b>`:''}`)}return P}
