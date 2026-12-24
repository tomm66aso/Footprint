/*CORE-START: calcoli puri, senza pagina né rete */
const Core=(()=>{
  const MIN=60000,DAY=864e5;
  const dtf=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Rome',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  const cache=new Map();
  // scarto tra ora italiana e UTC, in ms
  function off(ts){const h=Math.floor(ts/36e5);let o=cache.get(h);
    if(o===undefined){const p={};for(const x of dtf.formatToParts(h*36e5))p[x.type]=+x.value;
      o=Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute)-h*36e5;cache.set(h,o)}
    return o}
  const localDay=ts=>Math.floor((ts+off(ts))/DAY)*DAY;           // mezzanotte italiana, come numero di giorno
  const at=(day,min)=>{const l=day+min*MIN;return l-off(l-36e5)}; // istante UTC di un orario italiano
  const hm=ts=>new Date(ts+off(ts)).toISOString().slice(11,16);
  const toMin=s=>{const[a,b]=String(s).split(':');return +a*60+ +b};


  /* ---- calendario del mercato vero: future sull'oro al COMEX, orari di New York ----
     Natale, Capodanno e Venerdì Santo è chiuso; nelle altre feste USA si ferma prima. La giornata d va dalle 18:00 della sera prima alle 17:00 */
  const wdG=d=>new Date(d).getUTCDay(),FY=new Map();
  function feste(y){let F=FY.get(y);if(F)return F;FY.set(y,F=new Map());const D=(m,g)=>Date.UTC(y,m-1,g),lun=(m,n,g=1)=>{let d=D(m,1);while(wdG(d)!==g)d+=DAY;return d+(n-1)*7*DAY};
    // di sabato si anticipa a venerdì, di domenica si sposta a lunedì; Capodanno di sabato non si recupera
    const oss=(d,sab=1)=>wdG(d)===0?d+DAY:wdG(d)===6?sab?d-DAY:0:d,met=(d,n,ore)=>{if(d)F.set(d,ore===undefined?{n}:{n,ore})};
    const a=y%19,b=Math.floor(y/100),c=y%100,e=Math.floor((b-Math.floor((b+8)/25)+1)/3),h=(19*a+b-Math.floor(b/4)-e+15)%30,l=(32+2*(b%4)+2*Math.floor(c/4)-h-c%4)%7,m=Math.floor((a+11*h+22*l)/451),q=h+l-7*m+114;
    met(lun(1,3),'il Martin Luther King Day',870);met(lun(2,3),'il Presidents\' Day',870);{let d=D(5,31);while(wdG(d)!==1)d-=DAY;met(d,'il Memorial Day',870)}
    for(const[d,n]of[[oss(D(6,19)),'il Juneteenth'],[oss(D(7,4)),'la festa del 4 luglio']])met(d,n,wdG(d)===5?780:870);
    met(lun(9,1),'il Labor Day',870);const r=lun(11,4,4);met(r,'il Ringraziamento',870);met(r+DAY,'il giorno dopo il Ringraziamento',885);
    met(D(12,24),'la vigilia di Natale',825);met(oss(D(12,25)),'Natale');met(oss(D(1,1),0),'Capodanno');met(D(Math.floor(q/31),q%31+1)-2*DAY,'il Venerdì Santo');return F}
  const festa=d=>feste(new Date(d).getUTCFullYear()).get(d)||null;
  const aperta=d=>{if(wdG(d)%6===0)return false;const f=festa(d);return!f||f.ore!==undefined};   // giornata di borsa con scambi veri, anche solo per mezza giornata
  // New York è a -4 ore dalla seconda domenica di marzo alla prima di novembre, altrimenti a -5
  function offNY(t){const y=new Date(t).getUTCFullYear(),dom=(m,n)=>{let d=Date.UTC(y,m,1);while(wdG(d)!==0)d+=DAY;return d+(n-1)*7*DAY};return(t>=dom(2,2)+7*36e5&&t<dom(10,1)+6*36e5?-4:-5)*36e5}
  const ny=(d,min)=>{const l=d+min*MIN;return l-offNY(l+5*36e5)};
  // com'è il mercato in un momento: chiuso (e quando riapre) o aperto (e quando chiude). La pausa di un'ora ogni sera non conta come chiusura
  function mercato(t){let da=null,n=null,fin=Infinity;for(let d=localDay(t)-5*DAY,i=0;i<16;i++,d+=DAY){const f=festa(d);if(!aperta(d)){if(f){n=f.n;fin=Infinity}continue}
      const a=ny(d-DAY,1080),z=ny(d,f?f.ore:1020);if(t<a){const pausa=da!==null&&a-da<=36e5*1.1;return{chiuso:!pausa,riapre:a,n:pausa||t>=fin?null:n}}
      if(t<z)return{chiuso:false,chiude:z,n:f?f.n:null,presto:!!f,d};da=z;n=f?f.n:null;fin=ny(d,1020)}
    return{chiuso:true,riapre:null,n:null}}

  const bucket=p=>Math.floor(Math.round(p*100)/10);               // righe da 0.1 $
  function addTrade(cells,p,q,sell){const b=bucket(p);let c=cells.get(b);if(!c)cells.set(b,c=[0,0]);c[sell?0:1]+=q}

  // unisce i minuti [t, t+tf) in una candela; b = volume comprato a mercato
  // all = somma anche gli altri exchange (m.x volumi, m.xc righe già riallineate)
  function bar(mins,t,tf,withCells,step,all){
    let r=null,rows=withCells?new Map():null;
    for(let m=t;m<t+tf*MIN;m+=MIN){const k=mins.get(m);if(!k)continue;
      if(k.v!==undefined&&k.o!==undefined){
        if(!r)r={t,o:k.o,h:k.h,l:k.l,c:k.c,v:0,b:0,rows};
        r.h=Math.max(r.h,k.h);r.l=Math.min(r.l,k.l);r.c=k.c;r.v+=k.v;r.b+=k.b;
        if(all&&k.x)for(const i in k.x){r.v+=k.x[i][0];r.b+=k.x[i][1]}}
      if(rows)for(const src of all?[k.cells,k.xc]:[k.cells])if(src)for(const[b,c]of src){const x=Math.floor(b/step);let e=rows.get(x);if(!e)rows.set(x,e=[0,0]);e[0]+=c[0];e[1]+=c[1]}}
    if(r)r.d=2*r.b-r.v;
    return r}

  function poc(rows){let best=null,m=-1;for(const[k,c]of rows){const s=c[0]+c[1];if(s>m){m=s;best=k}}return best}

  // imbalance in diagonale: acquisti di una riga contro vendite della riga sotto, e viceversa
  function imbalances(rows,ratio=3){
    const out=new Map();let tot=0;for(const c of rows.values())tot+=c[0]+c[1];
    const min=rows.size?tot/rows.size*.5:0;
    for(const[k,c]of rows){let f=0;const dn=rows.get(k-1),up=rows.get(k+1);
      if(dn&&c[1]>=min&&c[1]>=ratio*dn[0])f|=2;
      if(up&&c[0]>=min&&c[0]>=ratio*up[1])f|=1;
      if(f)out.set(k,f)}
    return out}

  function classify(b,dir,hi,lo,thr){
    const share=b.v?b.d/b.v*dir:0,out=dir>0?b.c>hi:b.c<lo;
    return{kind:share>=thr?(out?'confermata':'assorbita'):'debole',share,out}}

  // legge la giornata: range asiatico, poi le candele del segnale dentro la finestra di Londra
  function session(mins,cfg,now){
    const day=localDay(now),aS=at(day,cfg.aS),aE=at(day,cfg.aE),lE=at(day,cfg.lE);
    const s={aS,aE,lE,hi:null,lo:null,events:[],live:null,phase:''};
    if(!aperta(day)){s.phase='weekend';return s}
    if(now<aS){s.phase='pre';return s}
    let last=null,n=0;
    for(let m=aS;m<Math.min(aE,now);m+=MIN){const k=mins.get(m);if(!k||k.o===undefined)continue;n++;
      s.hi=s.hi===null?k.h:Math.max(s.hi,k.h);s.lo=s.lo===null?k.l:Math.min(s.lo,k.l);last=k.c}
    s.cover=n*(cfg.res||1)/Math.max(1,(Math.min(aE,now)-aS)/MIN);
    if(s.hi===null){s.phase='nodata';return s}
    if(now<aE){s.phase='asia';return s}
    s.phase=now<lE?'london':'after';
    const w=cfg.sTf*MIN;let prev=last;
    for(let t=aE;t<Math.min(lE,now);t+=w){const b=bar(mins,t,cfg.sTf);if(!b)continue;
      const up=b.h>s.hi&&prev<=s.hi,dn=b.l<s.lo&&prev>=s.lo;
      if(up||dn){
        let dir=up&&dn?(b.c>s.hi?1:b.c<s.lo?-1:(b.h-s.hi>=s.lo-b.l?1:-1)):up?1:-1;
        const e={t,end:t+w,dir,c:b.c,h:b.h,l:b.l,ext:dir>0?b.h:b.l,d:b.d,v:b.v,...classify(b,dir,s.hi,s.lo,cfg.thr)};
        if(t+w<=now)s.events.push(e);else s.live=e}
      prev=b.c}
    return s}
  /* ---- altri exchange: scarto di prezzo rispetto a Binance, stimato con una media che dimentica in circa 30 secondi ---- */
  function align(x,p,ref,T){
    x.seen=(x.seen||0)+1;const a=x.seen<20?1/x.seen:1-Math.exp(-Math.max(0,T-x.alT)/3e4);
    x.off=(x.off||0)+(p-ref-(x.off||0))*a;x.alT=Math.max(x.alT||0,T);return p-x.off}
  // quota di delta di un exchange tra t0 e t1
  function share(mins,id,t0,t1){let v=0,b=0;for(let m=t0;m<t1;m+=MIN){const k=mins.get(m);if(!k)continue;
      if(id==='binance'){if(k.v!==undefined){v+=k.v;b+=k.b}}else if(k.x&&k.x[id]){v+=k.x[id][0];b+=k.x[id][1]}}
    return{v,d:2*b-v,s:v?(2*b-v)/v:0}}

  /* ---- livelli e delta cumulativo ---- */
  // prezzo più scambiato tra a e b: il volume di ogni minuto è distribuito sui prezzi che ha toccato (stima)
  function pocOf(mins,a,b,step){const P=new Map();
    for(let m=a;m<b;m+=MIN){const k=mins.get(m);if(!k||k.v===undefined||!k.v)continue;
      const x=Math.floor(Math.round(k.l*100)/10/step),y=Math.floor(Math.round(k.h*100)/10/step),q=k.v/(y-x+1);
      for(let i=x;i<=y;i++)P.set(i,(P.get(i)||0)+q)}
    let best=null,v=-1;for(const[k,q]of P)if(q>v){v=q;best=k}
    return best===null?null:(best+.5)*step/10}
  // giornata di borsa precedente, dalle 23:00 alle 23:00 italiane; weekend e festivi si saltano. h1: candele orarie
  function prevDay(h1,now){
    const oggi=localDay(now+36e5);let d=oggi-DAY;while(!aperta(d))d-=DAY;
    let hi=null,lo=null,n=0;for(let t=at(d,-60);t<at(d,1380);t+=36e5){const k=h1.get(t);if(!k)continue;n++;hi=hi===null?k.h:Math.max(hi,k.h);lo=lo===null?k.l:Math.min(lo,k.l)}
    return n<20?null:{d,hi,lo,fri:wdG(d)===5,g:d<oggi-DAY||wdG(d)===5?wdG(d):null}}
  // delta cumulativo minuto per minuto, riparte da zero a ogni inizio dell'Asia
  function cvd(mins,from,to,aS){const M=new Map();let c=0,rs=at(localDay(from),aS);if(rs<=from)rs=at(localDay(from)+DAY,aS);
    for(let m=from;m<=to;m+=MIN){if(m>=rs){c=0;rs=at(localDay(m)+DAY,aS)}const k=mins.get(m);if(k&&k.v!==undefined)c+=2*k.b-k.v;M.set(m,c)}
    return M}

  /* ---- chi c'è dietro: posizioni aperte e liquidazioni ---- */
  // valore al tempo t in una serie [[t,v],...] ordinata; null se i dati vicini sono troppo lontani
  function valAt(A,t,tol=4*MIN){if(!A||!A.length)return null;let i=0,j=A.length;while(i<j){const m=i+j>>1;A[m][0]<=t?i=m+1:j=m}
    const a=A[i-1],b=A[i];if(a&&a[0]===t)return a[1];
    const na=a&&t-a[0]<=tol,nb=b&&b[0]-t<=tol;
    if(na&&nb)return a[1]+(b[1]-a[1])*(t-a[0])/(b[0]-a[0]);
    return na?a[1]:nb?b[1]:null}
  // variazione tra a e b, solo con gli exchange che hanno entrambi gli estremi
  function oiMove(OI,a,b){let d=0,base=0,n=0;for(const id in OI){const x=valAt(OI[id],a),y=valAt(OI[id],b);if(x===null||y===null||!(x>0))continue;d+=y-x;base+=x;n++}
    return{n,d,pct:base?d/base:0}}
  // quanto si muovono di solito in w millisecondi: mediana delle variazioni
  function typical(A,w){if(!A||A.length<3)return null;const L=[];for(let t=A[0][0];t+w<=A.at(-1)[0];t+=w){const x=valAt(A,t),y=valAt(A,t+w);if(x>0&&y!==null)L.push(Math.abs(y/x-1))}
    if(L.length<12)return null;L.sort((x,y)=>x-y);return L[L.length>>1]}
  function behind(dir,mv,typ){if(!mv.n)return null;if(Math.abs(mv.pct)<(typ??.001))return'ferme';return mv.pct>0?(dir>0?'compratori':'venditori'):(dir>0?'short':'long')}
  function liqSum(mins,a,b){let sh=0,lg=0;for(let m=a;m<b;m+=MIN)for(const x of mins.get(m)?.lq||[])x.buy?sh+=x.q:lg+=x.q;return{sh,lg}}

  /* ---- ordini in attesa ---- */
  const row=p=>Math.floor(p*2+1e-6);                 // righe da 0.5 $
  // muri di un exchange, nei suoi prezzi. nat: {a:Map(riga->once), b:...}; st: muri già seguiti
  const WALL=60000;                                    // un muro conta dopo un minuto fermo
  function walls(st,nat,mid,t){
    const ev=[],all=[],D=k=>(k+.5)/2-mid;
    for(const s of['a','b'])for(const[k,q]of nat[s])if(Math.abs(D(k))<=25)all.push(q);
    if(all.length<10)return ev;all.sort((x,y)=>x-y);const thr=Math.max(6*all[all.length>>1],20);
    for(const s of['a','b'])for(const[k,q]of nat[s])if(q>=thr&&Math.abs(D(k))<=25&&!st.has(s+k))st.set(s+k,{s,k,ref:q,q,t0:t,H:[],low:0});
    for(const[id,w]of st){const q=nat[w.s].get(w.k)||0,d=w.s==='a'?D(w.k):-D(w.k);w.q=q;while(w.H.length&&w.H[0][0]<t-WALL)w.H.shift();
      if(q>=.4*w.ref){w.low=0;w.d=d;w.ref+=(q-w.ref)*.1;continue}   // misura normale del muro, non il picco di un istante
      if(++w.low<2)continue;                          // due letture di fila: non un vuoto di un istante
      st.delete(id);if(t-w.t0<WALL)continue;          // durato meno di un minuto: non era un muro
      const hit=w.H.reduce((a,h)=>a+h[1],0),eaten=hit>=.5*(w.ref-q);
      // spostato: lo stesso ordine è appena ricomparso entro 2 $ sullo stesso lato
      if(!eaten&&[...st.values()].some(o=>o.s===w.s&&Math.abs(o.k-w.k)<=4&&o.q>=.6*w.ref&&t-o.t0<=1e4))continue;
      if(eaten||(w.d??d)<=5)ev.push({t,s:w.s,k:w.k,px:w.px,q:w.ref,hit,eaten,d:Math.max(0,w.d??d),age:t-w.t0})}
    return ev}
  // scambio aggressivo: se colpisce un muro, lo consuma
  function hitWall(st,p,q,sell,t){const w=st.get((sell?'b':'a')+row(p));if(w)w.H.push([t,q])}

  // scala della heatmap, presa dalle righe che si vedono: da lo (fondo) a hi (colore pieno), logaritmica. Sotto cut la riga resta spenta
  function scale(vals,level){if(!vals.length)return null;const v=[...vals].sort((a,b)=>a-b),P=x=>v[Math.floor(v.length*x)],lo=Math.max(.01,P(level?.72:.3));
    return{lo,hi:Math.max(P(.992),P(.72)*2.2,P(.5)*2.5),cut:level===2?P(.93):0}}
  // media di più letture, anche se centrate su prezzi diversi
  function blend(L,n){const c0=L[0].c0,s=new Float64Array(n);for(const c of L){const d=c0-c.c0;for(let i=0;i<n;i++){const j=i+d;if(j>=0&&j<n)s[i]+=c.v[j]}}
    return{t:L.at(-1).t,d:L.reduce((a,c)=>a+c.d,0),c0,p:L.at(-1).p,n:L.at(-1).n,v:Uint16Array.from(s,x=>Math.round(x/L.length))}}

  /* ---- indicatori del grafico a candele: dal libro ordini e dagli scambi ---- */
  // once in attesa sotto e sopra il prezzo entro una frazione del prezzo, da una lettura del libro (righe da 0.1 $, hc per lato). La riga del prezzo resta fuori: lì i due lati si mescolano
  function vicino(c,hc,f){const k=Math.floor(c.p*10+1e-6)-c.c0+hc,n=Math.round(c.p*f*10);let b=0,a=0;for(let i=Math.max(0,k-n);i<k;i++)b+=c.v[i]||0;for(let i=Math.min(2*hc,k+n);i>k;i--)a+=c.v[i]||0;return[b/10,a/10]}
  // un giorno dell'archivio pubblico di Binance, una foto ogni 30 secondi: per ogni minuto le once in acquisto e in vendita entro lo 0.2% dal prezzo
  function libroG(x){const S=new Float32Array(2880),n=new Uint8Array(2880);for(const m of x.matchAll(/ (\d\d):(\d\d):\d\d,(-?)0?\.20?,([\d.]+)/g)){const i=(+m[1]*60+ +m[2])*2+(m[3]?0:1);S[i]+=+m[4];n[i]++}for(let i=0;i<2880;i++)if(n[i])S[i]/=n[i];return S}
  // posizioni aperte e rapporto tra long e short di un giorno dell'archivio di Binance, ogni 5 minuti: once aperte, quota dei conti long, quota long delle posizioni dei grandi. Le righe non sono in ordine di tempo; 0 se manca
  function metriche(x,d){const R=x.split('\n'),H=R[0].trim().split(','),c=['sum_open_interest','count_long_short_ratio','sum_toptrader_long_short_ratio'].map(n=>H.indexOf(n)),S=new Float32Array(864),q=v=>v>0?v/(1+v):0;
    for(const r of R.slice(1)){const k=r.trim().split(','),t=Date.parse(k[0].replace(' ','T')+'Z'),i=Math.round((t-d)/3e5);if(!(i>=0&&i<288))continue;S[i*3]=+k[c[0]]||0;S[i*3+1]=q(+k[c[1]]);S[i*3+2]=q(+k[c[2]])}return S}
  // aggressioni: gli scambi dello stesso lato con meno di 150 ms tra uno e l'altro contano come una. leggi(testo) accetta pezzi qualsiasi dell'archivio di Binance, scambio() uno scambio alla volta. Tiene quelle da min once in su. Sta in piedi da sola: gira anche in un lavoro a parte
  function aggressioni(min){const K=[null,null],O=[];let resto='';
    const chiudi=k=>{if(k&&k.q>=min)O.push({t:k.t,p:k.pq/k.q,q:k.q,sell:k.s===1,lo:k.lo,hi:k.hi})};
    const scambio=(T,p,q,sell)=>{const s=sell?1:0,k=K[s];if(k&&T-k.e<=150){k.q+=q;k.pq+=p*q;k.e=T;if(p<k.lo)k.lo=p;if(p>k.hi)k.hi=p}else{chiudi(k);K[s]={t:T,e:T,q,pq:p*q,lo:p,hi:p,s}}};
    const riga=(x,a,z)=>{const c=x.slice(a,z).split(',');if(c.length>6&&+c[5]>1e12)scambio(+c[5],+c[1],+c[2],/^t/i.test(c[6]))};
    return{scambio,leggi(x){x=resto+x;let i=0,j;while((j=x.indexOf('\n',i))>=0){riga(x,i,j);i=j+1}resto=x.slice(i)},fine(){if(resto)riga(resto,0,resto.length);chiudi(K[0]);chiudi(K[1]);return O.sort((a,b)=>a.t-b.t)}}}
  // le n più grosse di ogni candela, da once in su. L: elenchi in ordine di tempo; fino: niente dopo questo istante
  function perCandela(A,i0,i1,durata,L,once,n,fino){const B=new Map(),a=A[i0][0];for(const Q of L){let j=i0;for(let k=lowerO(Q,a);k<Q.length;k++){const b=Q[k];if(b.t>=fino)break;if(b.q<once)continue;while(j<i1&&A[j+1][0]<=b.t)j++;if(b.t>=A[j][0]+durata)continue;let e=B.get(j);if(!e)B.set(j,e=[]);if(e.length<n)e.push(b);else{let m=0;for(let u=1;u<n;u++)if(e[u].q<e[m].q)m=u;if(b.q>e[m].q)e[m]=b}}}return[...B.values()].flat().sort((x,y)=>y.q-x.q)}
  const lowerO1=(L,t)=>{let a=0,b=L.length;while(a<b){const m=a+b>>1;L[m][0]<t?a=m+1:b=m}return a};
  const lowerO=(L,t)=>{let a=0,b=L.length;while(a<b){const m=a+b>>1;L[m].t<t?a=m+1:b=m}return a};
  // delta e movimento tipici: le mediane delle n candele prima di i. null se sono troppo poche o se non hanno il delta
  function solito(A,i,n){const d=[],r=[];for(let j=i-1;j>=0&&d.length<n;j--){const k=A[j];if(k[7])break;if(k[5]>0){d.push(Math.abs(2*k[6]-k[5]));r.push(Math.abs(k[4]-k[1]))}}return d.length<Math.min(20,n)?null:{d:median(d),r:median(r),n:d.length}}
  // 1: tanti acquisti e il prezzo non sale, -1: tante vendite e non scende. Tanti vuol dire z volte il solito, fermo vuol dire entro f del movimento solito
  function fermata(k,T,z=3,f=.15){if(!T||k[7]||!(T.d>0&&T.r>0))return 0;const d=2*k[6]-k[5],s=Math.sign(d);return Math.abs(d)>=z*T.d&&s*(k[4]-k[1])<=f*T.r?s:0}
  // delta cumulativo delle candele da i0 a i1. inizio(t): quando comincia il periodo di t, dopo(s): quando comincia il successivo. Ogni voce è [somma, riparte qui]
  function cumula(A,i0,i1,inizio,dopo){const O=[];if(!A[i0])return O;let s=inizio(A[i0][0]),e=dopo(s),c=0,q=true;for(let j=Math.min(i0,lowerT(A,s));j<=i1;j++){const k=A[j];if(k[0]>=e){s=inizio(k[0]);e=dopo(s);c=0;q=true}if(k[7]){if(j>=i0)O.push(null);continue}c+=2*k[6]-k[5];if(j>=i0)O.push([c,q]);q=false}return O}

  // tre o più imbalance dello stesso lato su righe consecutive
  function stacks(rows,min=3){const I=imbalances(rows),K=[...rows.keys()].sort((a,b)=>a-b),out=[];
    for(const[f,side]of[[2,1],[1,-1]]){let a=null,z=null;const end=()=>{if(a!==null&&z-a+1>=min)out.push({side,lo:a,hi:z+1});a=null};
      for(const k of K){const on=(I.get(k)||0)&f;if(on&&a!==null&&k===z+1)z=k;else{end();if(on)a=z=k}}end()}
    return out}
  // zone di imbalance dalle candele da tf minuti; finiscono quando il prezzo le attraversa
  function zones(mins,tf,step,from,to,ok){const out=[],w=tf*MIN;
    for(let t=Math.ceil(from/w)*w;t+w<=to;t+=w){if(!ok(t,t+w))continue;const b=bar(mins,t,tf,true,step);if(!b||!b.rows.size)continue;
      for(const s of stacks(b.rows)){const lo=s.lo*step/10,hi=s.hi*step/10;let end=null;
        for(let m=t+w;m<=to;m+=MIN){const k=mins.get(m);if(k&&k.o!==undefined&&(s.side>0?k.l<lo:k.h>hi)){end=m;break}}
        out.push({t:t+w,side:s.side,lo,hi,end})}}
    return out}

  /* ---- volume per prezzo ---- */
  // volume tra a e b in righe da step decimi di dollaro: dagli scambi nei minuti completi, altrimenti il volume del minuto è distribuito sui prezzi toccati
  function profile(mins,a,b,step,full){const P=new Map(),add=(k,s,q)=>{let e=P.get(k);if(!e)P.set(k,e=[0,0]);e[0]+=s;e[1]+=q};
    for(let m=a;m<b;m+=MIN){const k=mins.get(m);if(!k)continue;
      if(full(m)&&k.cells&&k.cells.size)for(const[y,c]of k.cells)add(Math.floor(y/step),c[0],c[1]);
      else if(k.v){const x=Math.floor(Math.round(k.l*100)/10/step),y=Math.floor(Math.round(k.h*100)/10/step),n=y-x+1;for(let i=x;i<=y;i++)add(i,(k.v-k.b)/n,k.b/n)}}
    return P}
  // area di valore: le righe attorno al prezzo più scambiato che insieme fanno il 70% del volume
  // uno storico come elenco di candele. Acquisti e vendite non si conoscono: metà e metà
  function candele(D,a,z){const L=[];for(let i=Math.max(0,Math.ceil((a-D.da)/D.w)),e=Math.min(D.n,Math.ceil((z-D.da)/D.w));i<e;i++)if(D.c[i])L.push([D.da+i*D.w,D.o[i]/100,D.h[i]/100,D.l[i]/100,D.c[i]/100,D.v[i],D.v[i]/2]);return L}
  // volume per prezzo dalle candele di uno storico: ognuna si divide in parti uguali tra il suo minimo e il suo massimo
  function profileD(D,a,b,step){const P=new Map();for(let i=Math.max(0,Math.ceil((a-D.da)/D.w)),e=Math.min(D.n,Math.floor((b-D.da)/D.w));i<e;i++){if(!D.c[i]||!D.v[i])continue;
      const x=Math.floor(D.l[i]/10/step),y=Math.floor(D.h[i]/10/step),n=y-x+1,s=(D.v[i]-D.b[i])/n,q=D.b[i]/n;for(let k=x;k<=y;k++){const c=P.get(k);if(c){c[0]+=s;c[1]+=q}else P.set(k,[s,q])}}
    return P}
  function value(P,share=.7){let poc=null,mx=-1,tot=0,a=Infinity,z=-Infinity;for(const[k,c]of P){const q=c[0]+c[1];tot+=q;a=Math.min(a,k);z=Math.max(z,k);if(q>mx){mx=q;poc=k}}
    if(poc===null)return null;const q=k=>{const c=P.get(k);return c?c[0]+c[1]:0};let lo=poc,hi=poc,s=mx;
    while(s<share*tot&&(lo>a||hi<z)){const u=hi<z?q(hi+1):-1,d=lo>a?q(lo-1):-1;if(u>=d){hi++;s+=u}else{lo--;s+=d}}
    return{poc,lo,hi,tot,mx}}

  /* ---- quanto è normale: confronto con i giorni prima, su candele da 15 minuti ---- */
  const median=a=>{if(!a.length)return null;const b=[...a].sort((x,y)=>x-y),n=b.length>>1;return b.length%2?b[n]:(b[n-1]+b[n])/2};
  const trade=now=>localDay(now+36e5);                 // giornata di borsa: dalle 23:00 della sera prima
  // volume tipico di ogni quarto d'ora italiano: mediana dei giorni feriali precedenti
  function usual(m15,now){const B=Array.from({length:96},()=>[]),z=at(trade(now),-60);
    for(const[t,k]of m15){if(t>=z)continue;const l=t+off(t);if(!aperta(Math.floor(l/DAY)*DAY))continue;B[Math.floor(l%DAY/9e5)].push(k.v)}
    return B.map(a=>a.length>=5?median(a):null)}
  // quante volte il solito: v è il volume tra t ed end
  function relVol(U,v,t,end){let e=0;for(let m=t;m<end;m+=MIN){const q=U[Math.floor((m+off(m))%DAY/9e5)];if(q===null)return null;e+=q/15*Math.min(1,(end-m)/MIN)}return e>0?v/e:null}
  // ampiezza della notte asiatica e della giornata intera nei giorni feriali prima di oggi
  function past(m15,cfg,now){const asia=[],day=[],T=trade(now);let f=Infinity;for(const t of m15.keys())f=Math.min(f,t);
    for(let d=localDay(f)+DAY;d<T;d+=DAY){if(!aperta(d))continue;
      for(const[L,a,z]of[[asia,at(d,cfg.aS),at(d,cfg.aE)],[day,at(d,-60),at(d,1380)]]){let h=-Infinity,l=Infinity,n=0;for(let t=a;t<z;t+=9e5){const k=m15.get(t);if(k){n++;h=Math.max(h,k.h);l=Math.min(l,k.l)}}
        if(n>=.97*(z-a)/9e5)L.push({d,r:h-l})}}
    return{asia,day}}

  // spinta assorbita. 1: almeno un terzo degli acquisti è nel quarto più alto della candela, lì prevalgono, ma la chiusura è nella metà bassa. -1: il contrario, sui minimi
  function absorbed(b){const f=b.rows;if(!f||f.size<4||!(b.h>b.l))return 0;const pos=(b.c-b.l)/(b.h-b.l),Z=(b.h-b.l)*.25;let tb=0,ts=0,ub=0,us=0,db=0,ds=0;
    for(const[k,c]of f){const p=(k+.5)/10;ts+=c[0];tb+=c[1];if(p>=b.h-Z){us+=c[0];ub+=c[1]}if(p<=b.l+Z){ds+=c[0];db+=c[1]}}
    const u=pos<=.5&&ub>=tb/3&&ub>=1.5*us,d=pos>=.5&&ds>=ts/3&&ds>=1.5*db;return u&&d?(ub/tb>=ds/ts?1:-1):u?1:d?-1:0}

  /* ---- opzioni ---- */
  const YEAR=365*DAY,MES=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
  const expiry=s=>{const m=/^(\d{1,2})([A-Z]{3})(\d\d)$/.exec(s),i=m?MES.indexOf(m[2]):-1;return i<0?null:Date.UTC(2000+ +m[3],i,+m[1],8)};   // Bybit chiude alle 08:00 UTC
  // contratti -> scadenze ordinate, ognuna con prezzo di riferimento F e strike K: {c,p once aperte, iv}
  function chain(list,now){const E=new Map();
    for(const o of list){const[,e,k,cp]=o.symbol.split('-'),t=expiry(e);if(!t||t<=now)continue;let x=E.get(t);if(!x)E.set(t,x={t,F:+o.underlyingPrice,K:new Map()});
      let q=x.K.get(+k);if(!q)x.K.set(+k,q={c:0,p:0,iv:0});q[cp==='C'?'c':'p']+=+o.openInterest||0;if(+o.markIv>0&&(cp==='C')===(+k>=x.F))q.iv=+o.markIv}
    return[...E.values()].sort((a,b)=>a.t-b.t)}
  // volatilità al prezzo corrente, interpolata tra i due strike vicini
  function atm(x){const K=[...x.K].filter(k=>k[1].iv>0).sort((a,b)=>a[0]-b[0]),i=K.findIndex(k=>k[0]>=x.F);if(i<0||!K.length)return null;if(i===0)return K[0][1].iv;
    const[a,p]=K[i-1],[b,q]=K[i];return p.iv+(q.iv-p.iv)*(x.F-a)/(b-a)}
  // volatilità annua per i prossimi h millisecondi: varianza interpolata tra le scadenze
  function ivFor(ch,now,h){const V=ch.map(x=>[x.t-now,atm(x)]).filter(v=>v[1]&&v[0]>36e5);if(!V.length)return null;const i=V.findIndex(v=>v[0]>=h);if(i===0)return V[0][1];if(i<0)return V.at(-1)[1];
    const[a,p]=V[i-1],[b,q]=V[i],w=p*p*a+(q*q*b-p*p*a)*(h-a)/(b-a);return Math.sqrt(Math.max(0,w)/h)}
  const move=(p,iv,ms)=>p*iv*Math.sqrt(Math.max(0,ms)/YEAR);   // una deviazione standard, in dollari
  // once aperte per strike nelle scadenze entro h
  function strikes(ch,now,h){const S=new Map();for(const x of ch)if(x.t-now<=h)for(const[k,q]of x.K){if(!(q.c+q.p>0))continue;const e=S.get(k)||[0,0];S.set(k,[e[0]+q.c,e[1]+q.p])}return[...S].map(([k,[c,p]])=>({k,c,p})).sort((a,b)=>a.k-b.k)}

  /* ---- disegni ---- */
  // esito di una posizione {side,e,s,g,t0}: aspetta che il prezzo passi dall'entrata, poi guarda se tocca prima lo stop o l'obiettivo. Nel minuto dell'entrata non giudica; se stop e obiettivo cadono nello stesso minuto vale lo stop
  function track(mins,p,now){const risk=Math.abs(p.e-p.s)||1e-9;let f=null,prev=null,last=null,first=null;
    for(let m=Math.floor(p.t0/MIN)*MIN;m<=now;m+=MIN){const k=mins.get(m);if(!k||k.o===undefined)continue;first??=m;last=k.c;
      if(f===null){if(k.l<=p.e&&k.h>=p.e||prev!==null&&(prev-p.e)*(k.o-p.e)<0)f=m;prev=k.c;continue}
      if(p.side>0?k.l<=p.s:k.h>=p.s)return{st:'stop',f,t:m,r:-1};
      if(p.side>0?k.h>=p.g:k.l<=p.g)return{st:'target',f,t:m,r:Math.abs(p.g-p.e)/risk}}
    if(first===null&&p.t0<=now)return{st:'vuoto'};
    return f===null?{st:'attesa'}:{st:'aperta',f,r:(last-p.e)*p.side/risk}}
  // once scambiate e delta dentro un riquadro di tempo e prezzo
  function box(mins,t0,t1,lo,hi,full){let s=0,b=0;for(const[k,c]of profile(mins,Math.ceil(t0/MIN)*MIN,t1,1,full)){const p=(k+.5)/10;if(p>=lo&&p<=hi){s+=c[0];b+=c[1]}}return{v:s+b,d:b-s}}
  const FIB=[0,.236,.382,.5,.618,.786,1];
  const lots=(risk,dist)=>dist>0?risk/(dist*100):0;           // un lotto di XAUUSD sono 100 once
  // distanza in pixel tra un punto e un segmento
  function segDist(x,y,x0,y0,x1,y1){const dx=x1-x0,dy=y1-y0,q=dx*dx+dy*dy,u=q?Math.max(0,Math.min(1,((x-x0)*dx+(y-y0)*dy)/q)):0;return Math.hypot(x-x0-u*dx,y-y0-u*dy)}

  /* ---- candele di ogni durata: H4, giorno e settimana partono dalle 23:00 italiane, come la giornata ---- */
  const HOUR=36e5,weekend=t=>!aperta(trade(t));   // giornate senza scambi veri: da venerdì alle 23:00 a domenica alle 23:00, e i festivi
  // inizio e fine del pezzo chiuso che contiene t, a giornate intere
  const chiusoDa=t=>{let d=trade(t);while(!aperta(d-DAY))d-=DAY;return at(d,-60)},riaperto=t=>{let d=trade(t);while(!aperta(d))d+=DAY;return at(d,-60)};
  // tempo di borsa: conta solo le giornate aperte
  const GB=[0],G0=Date.UTC(2025,11,1);function borsa(t){const d=trade(t),i=Math.max(0,Math.round((d-G0)/DAY));while(GB.length<=i)GB.push(GB.at(-1)+(aperta(G0+(GB.length-1)*DAY)?1:0));return GB[i]*DAY+(aperta(d)?Math.min(DAY,t-at(d,-60)):0)+Math.min(0,d-G0)}
  // inizio della candela che contiene t. tf in minuti: 240, 1440 e 10080 seguono la giornata di borsa
  function slot(t,tf){if(tf<240){const w=tf*MIN;return Math.floor(t/w)*w}
    const d=trade(t),a=at(d,-60);if(tf===240)return a+Math.min(5,Math.floor((t-a)/(4*HOUR)))*4*HOUR;
    return tf===1440?a:at(d-(new Date(d).getUTCDay()+6)%7*DAY,-60)}
  function next(t,tf){const s=slot(t,tf);if(tf<240)return s+tf*MIN;const d=trade(s);
    if(tf===240){const a=at(d,-60),k=Math.round((s-a)/(4*HOUR));return k<5?s+4*HOUR:at(d+DAY,-60)}
    return at(d+(tf===1440?1:7)*DAY,-60)}
  // candele [ora,o,h,l,c,volume,comprato] unite in candele più lunghe, nello stesso formato
  function group(L,tf){const G=[];let z=null,e=-Infinity;
    for(const k of L){if(k[0]>=e){z=[slot(k[0],tf),k[1],k[2],k[3],k[4],k[5],k[6]];e=next(z[0],tf);G.push(z)}
      else{if(k[2]>z[2])z[2]=k[2];if(k[3]<z[3])z[3]=k[3];z[4]=k[4];z[5]+=k[5];z[6]+=k[6]}}
    return G}
  // primo indice con ora >= t
  function lowerT(L,t){let a=0,b=L.length;while(a<b){const m=a+b>>1;L[m][0]<t?a=m+1:b=m}return a}
  // come track, ma su una lista di candele: serve per il passato e per il replay. f: ora di un'entrata già eseguita, s0: stop iniziale
  function trackL(L,p,now){const risk=Math.abs(p.e-(p.s0??p.s))||1e-9;let f=p.f??null,prev=null,last=null,i=lowerT(L,f??p.t0);
    if(f===null&&p.t0>=now)return{st:'attesa'};if(f===null&&i>0&&(i>=L.length||L[i][0]>p.t0))i--;
    if(i>=L.length||L[i][0]>=now)return f===null?{st:'vuoto'}:{st:'aperta',f,r:0};
    for(;i<L.length&&L[i][0]<now;i++){const[t,o,h,l,c]=L[i];last=c;
      if(f===null){if(l<=p.e&&h>=p.e||prev!==null&&(prev-p.e)*(o-p.e)<0)f=t;prev=c;continue}
      if(p.side>0?l<=p.s:h>=p.s)return{st:'stop',f,t,r:(p.s-p.e)*p.side/risk};
      if(p.side>0?h>=p.g:l<=p.g)return{st:'target',f,t,r:(p.g-p.e)*p.side/risk}}
    return f===null?{st:'attesa'}:{st:'aperta',f,r:(last-p.e)*p.side/risk}}
  // volume e delta in un riquadro, stimati: il volume di ogni candela è distribuito sui prezzi toccati
  function boxL(L,t0,t1,lo,hi){let v=0,b=0;for(let i=lowerT(L,t0);i<L.length&&L[i][0]<t1;i++){const k=L[i],a=Math.max(lo,k[3]),z=Math.min(hi,k[2]);if(z<a)continue;
      const q=k[2]>k[3]?(z-a)/(k[2]-k[3]):1;v+=k[5]*q;b+=k[6]*q}return{v,d:2*b-v}}

  /* ---- quanto può muoversi la prossima ora ---- */
  // regressione sul logaritmo dell'ampiezza: ora del giorno, ultima ora, ultime 24. L: candele da un'ora senza weekend
  function solve(A,y){const n=y.length,M=A.map((r,i)=>[...r,y[i]]);for(let i=0;i<n;i++){let p=i;for(let j=i+1;j<n;j++)if(Math.abs(M[j][i])>Math.abs(M[p][i]))p=j;[M[i],M[p]]=[M[p],M[i]];if(Math.abs(M[i][i])<1e-12)return null;
      for(let j=0;j<n;j++)if(j!==i){const f=M[j][i]/M[i][i];for(let k=i;k<=n;k++)M[j][k]-=f*M[i][k]}}return M.map((r,i)=>r[n]/r[i])}
  const lr=k=>Math.log(Math.max(.3,k[2]-k[3])),hourOf=t=>new Date(t+off(t)).getUTCHours();
  function hourFit(L){if(L.length<400)return null;const y=L.map(lr),hh=L.map(k=>hourOf(k[0])),cut=Math.floor(L.length*.75);
    const learn=n=>{const s=Array(24).fill(0),c=Array(24).fill(0);let g=0;for(let i=0;i<n;i++){s[hh[i]]+=y[i];c[hh[i]]++;g+=y[i]/n}const m=s.map((v,i)=>c[i]?v/c[i]:g);return{m,g}};
    const rows=(a,z,{m,g})=>{const R=[];for(let i=Math.max(24,a);i+1<z;i++){if(L[i+1][0]-L[i][0]!==HOUR)continue;let d=0;for(let j=i-23;j<=i;j++)d+=y[j]/24;R.push([[1,m[hh[i+1]],y[i]-m[hh[i]],d-g],y[i+1]])}return R};
    const ols=R=>{const A=Array.from({length:4},()=>Array(4).fill(0)),v=Array(4).fill(0);for(const[x,t]of R)for(let i=0;i<4;i++){v[i]+=x[i]*t;for(let j=0;j<4;j++)A[i][j]+=x[i]*x[j]}return solve(A,v)};
    const S1=learn(cut),b1=ols(rows(0,cut,S1));if(!b1)return null;const T=rows(cut,L.length,S1),mu=T.reduce((a,r)=>a+r[1],0)/T.length;let e=0,s=0;const E=[];
    for(const[x,t]of T){const p=x.reduce((a,v,i)=>a+v*b1[i],0);e+=(t-p)**2;s+=(t-mu)**2;E.push(Math.abs(t-p))}
    const S2=learn(L.length),b=ols(rows(0,L.length,S2));return b&&{...S2,b,r2:1-e/s,err:Math.exp(median(E)),mid:Math.exp(median(y))}}
  // stima per i prossimi 60 minuti: r1 ampiezza dell'ultima ora, r24 ampiezze delle ultime 24 ore
  function hourGuess(M,r1,r24,t){const l=v=>Math.log(Math.max(.3,v)),u=(t%HOUR)/HOUR,h=hourOf(t),mix=k=>M.m[(h+k+23)%24]*(1-u)+M.m[(h+k)%24]*u;
    return Math.exp(M.b[0]+M.b[1]*mix(1)+M.b[2]*(l(r1)-mix(0))+M.b[3]*(r24.reduce((a,v)=>a+l(v),0)/r24.length-M.g))}

  /* ---- prova sullo storico, su candele da 5 minuti ---- */
  // entrata alla chiusura della candela del segnale, stop oltre l'estremo opposto, obiettivo in multipli del rischio
  function simulate(m5,e,side,o){
    const stop=side>0?e.l:e.h,risk=(e.c-stop)*side,end=at(localDay(e.t),o.exit);
    if(!(risk>0)||e.end>=end)return null;
    const tgt=o.rr?e.c+side*risk*o.rr:null;let out=null,last=e.c;
    for(let t=e.end;t<end;t+=5*MIN){const b=m5.get(t);if(!b)continue;
      if(side>0?b.l<=stop:b.h>=stop){out=side>0?Math.min(stop,b.o):Math.max(stop,b.o);break} // stesso intervallo: vale lo stop
      if(tgt!==null&&(side>0?b.h>=tgt:b.l<=tgt)){out=tgt;break}
      last=b.c}
    return((out===null?last:out)-e.c)*side/risk-o.cost/risk}
  function collect(m5,cfg,from,to,exit){
    const days=[];let bad=0;
    for(let d=localDay(from);d<=localDay(to);d+=DAY){
      if(!aperta(d)||at(d,exit)>to)continue;
      const s=session(m5,{...cfg,res:5},at(d,cfg.lE));
      if(s.hi===null||s.cover<.97){bad++;continue}
      days.push({d,ev:s.events})}
    return{days,bad}}
  function stats(r){const n=r.length;if(!n)return{n,avg:0,sd:0,lo:0,hi:0,win:0,sum:0,dd:0};
    const sum=r.reduce((a,b)=>a+b,0),avg=sum/n,sd=n>1?Math.sqrt(r.reduce((a,b)=>a+(b-avg)**2,0)/(n-1)):0,m=1.96*sd/Math.sqrt(n);
    let c=0,top=0,dd=0;for(const x of r){c+=x;top=Math.max(top,c);dd=Math.max(dd,top-c)}
    return{n,avg,sd,lo:avg-m,hi:avg+m,win:r.filter(x=>x>0).length/n,sum,dd}}
  const RULES={
    conf:[(e,t)=>e.out&&e.share>=t,1],fuori:[e=>e.out,1],deb:[(e,t)=>e.out&&e.share<t,1],
    ass:[(e,t)=>!e.out&&e.share>=t,-1],rien:[e=>!e.out,-1]};
  // per ogni regola, un solo trade al giorno: il primo che la soddisfa
  function rule(m5,days,key,thr,o){const[ok,k]=RULES[key],tr=[];
    for(const g of days){const e=g.ev.find(e=>ok(e,thr));if(!e)continue;const v=simulate(m5,e,e.dir*k,o);if(v!==null)tr.push({d:g.d,r:v})}
    return{...stats(tr.map(x=>x.r)),tr}}
  // differenza tra due gruppi, con margine di errore al 95%
  function versus(a,b){const se=Math.sqrt((a.sd**2)/Math.max(1,a.n)+(b.sd**2)/Math.max(1,b.n)),d=a.avg-b.avg;return{d,lo:d-1.96*se,hi:d+1.96*se}}
  function thresholds(m5,days,list,o){const cut=Math.floor(days.length*2/3),A=days.slice(0,cut),B=days.slice(cut);
    const rows=list.map(t=>({t,a:rule(m5,A,'conf',t,o),b:rule(m5,B,'conf',t,o)}));
    const best=rows.filter(x=>x.a.n>=20).sort((x,y)=>y.a.avg-x.a.avg)[0]||null;
    return{rows,best,split:B.length?B[0].d:null}}
  /* ---- un anno di candele da 5 minuti in vettori densi: posto = (t - da) / 5 minuti, prezzi in centesimi ---- */
  const M5=5*MIN;
  const anno=(da,fino,w=M5)=>{const n=Math.ceil((fino-da)/w),I=()=>new Int32Array(n),R=()=>new Float32Array(n);return{da,n,w,o:I(),h:I(),l:I(),c:I(),v:R(),b:R()}};
  // k = [t, apertura, massimo, minimo, chiusura, volume, comprato]
  function metti5(D,k){const i=(k[0]-D.da)/M5;if(i<0||i>=D.n||i%1)return false;D.o[i]=Math.round(k[1]*100);D.h[i]=Math.round(k[2]*100);D.l[i]=Math.round(k[3]*100);D.c[i]=Math.round(k[4]*100);D.v[i]=k[5];D.b[i]=k[6];return true}
  // unisce [t, z) in una candela
  function fascia(D,t,z){let i=Math.max(0,Math.ceil((t-D.da)/D.w));const e=Math.min(D.n,Math.ceil((z-D.da)/D.w));let o=0,h=-Infinity,l=Infinity,c=0,v=0,b=0;
    for(;i<e;i++){if(!D.c[i])continue;if(!o)o=D.o[i];if(D.h[i]>h)h=D.h[i];if(D.l[i]<l)l=D.l[i];c=D.c[i];v+=D.v[i];b+=D.b[i]}
    return o?{t,o:o/100,h:h/100,l:l/100,c:c/100,v,d:2*b-v}:null}
  const wd=wdG,lavoro=aperta;
  const feriali=(D,a,z)=>{const L=[];for(let d=Math.max(localDay(D.da)+DAY,a??0);d<=z;d+=DAY)if(lavoro(d))L.push(d);return L};
  const prima=(d,n=1)=>{while(n>0){d-=DAY;if(lavoro(d))n--}return d};
  const giornata=(D,d)=>fascia(D,at(d,-60),at(d,1380));             // dalle 23:00 della sera prima alle 23:00

  /* ---- setup: un livello, cosa fa il prezzo lì, in quale orario ----
     liv: asia, ieri, sett (settimana scorsa), ora1 (prima ora di Londra)
     mod: falsa (supera e richiude dentro), rottura (chiude fuori), ritest (chiude fuori, poi torna a toccarlo e tiene)
     lato: 0 tutti e due, 1 solo il massimo, -1 solo il minimo; da, a, ex in minuti; en candele di tempo; rr obiettivo */
  function livello(D,liv,d,c){
    if(liv==='asia'){const A=fascia(D,at(d,c.aS),at(d,c.aE));return A&&{A,da:at(d,c.aE)}}
    if(liv==='ora1'){const A=fascia(D,at(d,c.aE),at(d,c.aE+60));return A&&{A,da:at(d,c.aE+60)}}
    if(liv==='sett'){const m=d-(wd(d)+6)%7*DAY-7*DAY,A=fascia(D,at(m,-60),at(m+4*DAY,1380));return A&&{A,da:at(d,-60)}}
    const A=giornata(D,prima(d));return A&&{A,da:at(d,-60)}}
  // cosa ha fatto il setup in un giorno; ora = fin dove si può guardare. Uno al giorno, il primo
  // sl: 0 stop sulla candela, altrimenti quante giornate tipiche (mg, dal contesto K) di distanza
  function evento(D,r,d,c,ora=Infinity,K=null){
    const L=livello(D,r.liv,d,c),w=r.tf*MIN,z=at(d,r.a),da=at(d,r.da),mg=r.sl?K?.get(d)?.mg:0;if(!L||r.sl&&!mg)return{st:'senza'};
    const A=L.A,t0=Math.ceil(Math.max(L.da,da)/w)*w,base={A,da:t0,a:z,mg};if(ora<t0)return{...base,st:'presto'};
    let s=0,t1=0,ext=0,lev=0,dl=null;
    for(let t=t0;;t+=w){
      if(!s&&t>=z)return{...base,st:'niente'};
      if(t+w>ora)return s?{...base,st:'aperto',s,lev,t1,ext,scade:t1+(r.en+1)*w}:{...base,st:'attesa'};
      const b=fascia(D,t,t+w);if(!b){if(t>z+r.en*w)return{...base,st:'niente'};continue}
      if(!s){const f=r.mod==='falsa',u=(f?b.h:b.c)>A.h&&r.lato>=0,g=(f?b.l:b.c)<A.l&&r.lato<=0;if(u&&g)return{...base,st:'niente'};if(!u&&!g)continue;
        s=u?1:-1;t1=t;lev=u?A.h:A.l;ext=u?b.h:b.l;
        if(r.mod==='rottura')return scatto(base,r,d,s,lev,t1,t,w,b.c,u?b.l:b.h,ext,fascia(D,t1,t+w),s);
        if(!f){dl=b;continue}}
      else ext=s>0?Math.max(ext,b.h):Math.min(ext,b.l);
      const dentro=(b.c-lev)*s<=0;
      if(r.mod==='falsa'){if(dentro)return scatto(base,r,d,s,lev,t1,t,w,b.c,ext,ext,fascia(D,t1,t+w),-s)}
      else{if(dentro)return{...base,st:'scaduto',s,lev,t1,ext};if(s>0?b.l<=lev:b.h>=lev)return scatto(base,r,d,s,lev,t1,t,w,b.c,s>0?b.l:b.h,ext,dl,s)}
      if(t-t1>=r.en*w)return{...base,st:'scaduto',s,lev,t1,ext}}}
  function scatto(base,r,d,s,lev,t1,t,w,e,stop,ext,vb,sd){stop=r.sl?e-sd*r.sl*base.mg:stop-sd*(r.mg||0);const risk=Math.abs(stop-e);
    if(risk<.5)return{...base,st:'niente',corto:1};
    return{...base,st:'scattato',d,s,sd,lev,t1,t,fine:t+w,e,stop,ext,risk,ob:e+sd*r.rr*risk,q:vb.v?vb.d/vb.v*s:0,once:vb.d}}
  // com'è andata dopo: minuti da 5; se stop e obiettivo cadono insieme vale lo stop
  function dopo5(D,x,r,ora=Infinity){const z=Math.min(at(x.d,r.ex),ora);let mx=0,mae=0,st=false,tS=null,tO=null,tM=null,l=x.e,n=0;
    for(let t=x.fine;t<z;t+=D.w){const i=(t-D.da)/D.w;if(i<0||i>=D.n||!D.c[i])continue;n++;const f=(x.sd>0?D.h[i]/100-x.e:x.e-D.l[i]/100)/x.risk,a=(x.sd>0?x.e-D.l[i]/100:D.h[i]/100-x.e)/x.risk;l=D.c[i]/100;
      if(a>=1){st=true;tS=t;mae=1;break}mae=Math.max(mae,a);if(f>mx){mx=f;tM=t}if(tO===null&&f>=r.rr)tO=t}
    return{mx,mae,st,tS,tO,tM,fin:st?-1:(l-x.e)*x.sd/x.risk,n,chiuso:st||ora>=at(x.d,r.ex)}}
  // la metà che resta dopo l'obiettivo, con lo stop spostato all'ingresso: quanto rende fino alla fine
  function resto(D,x,da,z){let l=x.e;for(let t=da;t<z;t+=D.w){const i=(t-D.da)/D.w;if(i<0||i>=D.n||!D.c[i])continue;if((x.sd>0?D.l[i]/100-x.e:x.e-D.h[i]/100)<=0)return 0;l=D.c[i]/100}return(l-x.e)*x.sd/x.risk}
  // medie dei 20 giorni feriali prima di ogni giorno: ampiezza della notte e della giornata
  function contesto(D,c,fino){const G=feriali(D,0,fino).map(d=>{const a=fascia(D,at(d,c.aS),at(d,c.aE)),g=giornata(D,d);return{d,a:a?a.h-a.l:null,g:g?g.h-g.l:null,v:g?Math.sign(g.c-g.o):0}}),M=new Map();
    G.forEach((x,i)=>{const P=G.slice(Math.max(0,i-20),i),A=P.map(y=>y.a).filter(y=>y!==null),B=P.map(y=>y.g).filter(y=>y!==null);M.set(x.d,{a:x.a,g:x.g,ma:A.length>=8?median(A):null,mg:B.length>=8?median(B):null,ieri:i?G[i-1].v:0})});return M}
  /* ---- le abitudini dell'oro: un record per giornata, poi il riassunto. Ampiezze in parti di una giornata tipica ---- */
  function abitudini(D,c,da,al){const R=[],V=[],N=[],W=Math.round(D.w/MIN),q3=new Float64Array(24);for(const d of feriali(D,da,al)){const t0=at(d,-60),i0=Math.round((t0-D.da)/D.w),n=1440/W;if(i0<0)continue;
      let o=0,h=-1,l=1e12,cc=0,k=0,ih=0,il=0,ah=-1,al1=1e12,lh=-1,ll=1e12;const H=new Int32Array(24).fill(-1),L=new Int32Array(24);
      for(let j=0;j<n&&i0+j<D.n;j++){const i=i0+j,p=D.c[i];if(!p)continue;k++;if(!o)o=D.o[i];cc=p;const m=j*W-60,u=Math.floor(j*W/60),a=D.h[i],b=D.l[i];if(a>h){h=a;ih=u}if(b<l){l=b;il=u}if(H[u]<0){H[u]=a;L[u]=b}else{if(a>H[u])H[u]=a;if(b<L[u])L[u]=b}
        if(m>=c.aS&&m<c.aE){if(a>ah)ah=a;if(b<al1)al1=b}else if(m>=c.aE&&m<c.lE){if(a>lh)lh=a;if(b<ll)ll=b}}
      if(k*W<1200)continue;const tip=V.length>=10?median(V.slice(-20)):null,nt=ah>0&&N.length>=8?(ah-al1)/median(N.slice(-20)):null;V.push(h-l);if(ah>0)N.push(ah-al1);
      R.push({d,o:o/100,c:cc/100,tip:tip&&tip/100,ih,il,su:ah>0&&lh>0?lh>ah:null,giu:ah>0&&lh>0?ll<al1:null,nt,amp:tip?Array.from(H,(x,u)=>x<0?null:(x-L[u])/tip):null})}return R}
  function riassunto(R){const X=R.filter(x=>x.tip&&x.su!==null),P=(L,f)=>L.length?L.filter(f).length/L.length:0,nt=(a,z)=>{const L=X.filter(x=>x.nt!==null&&x.nt>=a&&x.nt<z);return{n:L.length,p:P(L,x=>x.su||x.giu)}},ore=[],est=[];
    for(let u=0;u<24;u++){let s=0,n=0;for(const x of R)if(x.amp&&x.amp[u]!==null){s+=x.amp[u];n++}ore.push(n>R.length*.3?s/n:0);est.push(X.length?X.reduce((a,x)=>a+(x.ih===u)+(x.il===u),0)/X.length/2:0)}
    const M=new Map();for(const x of R){const g=new Date(x.d);M.set(g.getUTCFullYear()*12+g.getUTCMonth(),x.c)}const K=[...M.keys()].sort((a,b)=>a-b).slice(0,-1),mesi=Array.from({length:12},()=>[]);for(let i=1;i<K.length;i++)if(K[i]===K[i-1]+1)mesi[K[i]%12].push(M.get(K[i])/M.get(K[i-1])-1);   // il mese in corso non conta
    return{n:X.length,da:R[0]?.d,a:R.at(-1)?.d,londra:{su:P(X,x=>x.su&&!x.giu),giu:P(X,x=>x.giu&&!x.su),due:P(X,x=>x.su&&x.giu),no:P(X,x=>!x.su&&!x.giu)},notte:{stretta:nt(0,.7),normale:nt(.7,1.35),larga:nt(1.35,1e9)},ore,est,mesi:mesi.map(L=>({n:L.length,su:L.filter(v=>v>0).length,m:L.length?L.reduce((a,b)=>a+b,0)/L.length:0}))}}
  const vwap=(D,a,z)=>{let p=0,v=0;for(let i=Math.max(0,Math.ceil((a-D.da)/D.w)),e=Math.min(D.n,Math.ceil((z-D.da)/D.w));i<e;i++)if(D.c[i]){p+=(D.h[i]+D.l[i]+D.c[i])/300*D.v[i];v+=D.v[i]}return v?p/v:null};
  // quello che si sapeva già all'ingresso: 1 sì, 0 no, null non si sa
  const FATT=['spinta','notte','media','ieri','spazio','presto','long'];
  function fattori(D,x,r,c,K,thr=.05){const k=K.get(x.d)||{},w=vwap(D,at(x.d,-60),x.fine),g=fascia(D,at(x.d,-60),x.fine),b=v=>v===null||v===undefined?null:v?1:0;
    return{spinta:D.nd?null:b(x.q>=thr),notte:b(k.ma&&k.a!==null?k.a<k.ma:null),media:b(w===null?null:(w-x.e)*x.sd>0),ieri:b(k.ieri?k.ieri===x.sd:null),spazio:b(k.mg&&g?(g.h-g.l)<k.mg*.5:null),presto:b(x.t<x.da+36e5),long:b(x.sd>0),w}}
  // tutti i casi di un setup, un giorno alla volta
  function cerca(D,r,c,oggi,K,thr){const X=[];for(const d of feriali(D,0,oggi-DAY)){const x=evento(D,r,d,c,Infinity,K);if(x.st!=='scattato')continue;const y=dopo5(D,x,r);if(!y.n)continue;X.push({...x,...y,st:'scattato',stop1:y.st,f:fattori(D,x,r,c,K,thr)})}return X}
  const reso=(x,rr)=>x.mx>=rr?rr:x.fin;
  const conCond=(X,k)=>X.filter(x=>Object.entries(k||{}).every(([f,v])=>!v||x.f[f]===(v>0?1:0)));
  // cf: costo di un caso, in dollari
  function conto(X,rr,cf=null){const R=X.map(x=>reso(x,rr)-(cf?cf(x)/x.risk:0)),s=stats(R);return{n:X.length,r1:X.length?X.filter(x=>x.mx>=1).length/X.length:0,rr:X.length?X.filter(x=>x.mx>=rr).length/X.length:0,media:s.avg,avg:s.avg,sd:s.sd,lo:s.lo,hi:s.hi}}
  // massimo e minimo della giornata: quante volte erano già fatti a quest'ora, col prezzo in questo punto del range
  function gia(D,d,ora,larg=.15){const m=Math.round((ora-at(d,0))/MIN),f=(g,t)=>{const b=fascia(D,at(g,-60),t);if(!b||b.h<=b.l)return null;return{p:(b.c-b.l)/(b.h-b.l),b}},io=f(d,ora);if(!io||m>=1380)return null;
    let n=0,h=0,l=0;for(const g of feriali(D,0,d-DAY)){const t=at(g,m),x=f(g,t),q=fascia(D,t,at(g,1380));if(!x||!q||Math.abs(x.p-io.p)>=larg)continue;n++;if(q.h<=x.b.h)h++;if(q.l>=x.b.l)l++}
    return{n,h:n?h/n:null,l:n?l/n:null,p:io.p,b:io.b}}
  // le giornate con il percorso più vicino a oggi, misurato sull'ampiezza tipica di quel periodo
  function simili(D,d,ora,K,k=8,fino=1380){const w=15*MIN,z0=Math.floor(ora/w)*w,m=Math.round((z0-at(d,0))/MIN),mg=K.get(d)?.mg;if(!mg||m<120)return null;
    const strada=g=>{const v=[],z=at(g,m);let o=0;for(let t=at(g,-60);t<z;t+=w){const b=fascia(D,t,t+w);if(!b)return null;if(!o)o=b.o;v.push(b.c-o)}return v},io=strada(d);if(!io)return null;const O=[];
    for(const g of feriali(D,0,d-DAY)){const q=K.get(g)?.mg;if(!q)continue;const v=strada(g);if(!v||v.length!==io.length)continue;let s=0;for(let i=0;i<v.length;i++)s+=(v[i]/q-io[i]/mg)**2;O.push({d:g,s:Math.sqrt(s/v.length),q})}
    O.sort((a,b)=>a.s-b.s);const L=O.slice(0,k).map(o=>{const a=at(o.d,m),e=fascia(D,a-w,a)?.c,p=[];if(!e)return null;for(let t=a;t<at(o.d,fino);t+=w){const b=fascia(D,t,t+w);p.push(b?(b.c-e)/o.q*mg:p.at(-1)??0)}return{d:o.d,s:o.s,p}}).filter(Boolean);
    return{L,m,mg,su:L.filter(x=>x.p.at(-1)>mg*.1).length,giu:L.filter(x=>x.p.at(-1)<-mg*.1).length}}
  // ampiezza tipica di ogni ora italiana, dalle 23, ultimi n giorni
  function perOra(D,d,n=60){const G=feriali(D,0,d-DAY).slice(-n),O=[];for(let h=0;h<24;h++){const V=[];for(const g of G){const b=fascia(D,at(g,(h-1)*60),at(g,h*60));if(b)V.push(b.h-b.l)}O.push(V.length?median(V):0)}return O}
  /* ---- probabilità: quanto può ancora muoversi il prezzo, e quindi quali livelli può toccare ----
     la giornata va dalle 23:00 alle 23:00 in 96 quarti d'ora. Per ogni giorno si impara solo da quelli prima:
     così la prova sul passato vale quanto una previsione fatta allora. Nessuna direzione: solo distanza e ampiezza */
  /* ---- lo storico delle candele in file compatti, M15 (XAU1) o M1 (XAM1): vedi storia/prepara.py ---- */
  function leggiStoria(buf){const V=new DataView(buf),U=new Uint8Array(buf);const tipo=String.fromCharCode(...U.slice(0,4)),w=tipo==='XAU1'?15*MIN:tipo==='XAM1'?MIN:0;if(!w)throw new Error('file non valido');
    const n=V.getUint32(4,true),m=V.getUint32(8,true),da=V.getFloat64(16,true),D=anno(da,da+n*w,w);let p=V.getUint32(12,true);const B=24,A=B+Math.ceil(n/8),z=x=>x&1?-(x+1)/2:x/2,r=(k,j)=>U[A+2*k*m+j]|U[A+(2*k+1)*m+j]<<8;
    for(let i=0,j=0;i<n;i++){if(!(U[B+(i>>3)]>>(i&7)&1))continue;const o=p+z(r(0,j)),c=o+z(r(1,j));D.o[i]=o;D.c[i]=p=c;D.h[i]=Math.max(o,c)+r(2,j);D.l[i]=Math.min(o,c)-r(3,j);D.v[i]=2**(U[A+8*m+j]/16)-1;j++}
    D.nd=true;D.fino=da+n*w;return D}
  /* ---- verso della giornata: alle 11:00, se il prezzo è nel terzo alto o basso del range, fino alle 17:30 tende a continuare ---- */
  function verso(D,d,ora=Infinity,K=null){const a=at(d,-60),t=at(d,660),z=at(d,1050),b=fascia(D,a,Math.min(t,ora));if(!b||b.h<=b.l)return null;const p=(b.c-b.l)/(b.h-b.l),mg=K?.get(d)?.mg??null,v={d,p,b,mg,t,z};
    if(ora<t)return{...v,st:'presto'};const u=p>2/3?1:p<1/3?-1:0,f=fascia(D,t,Math.min(z,ora));return{...v,st:u>0?'su':u<0?'giu':'neutro',u,e:b.c,m:f?f.c-b.c:0,chiuso:ora>=z&&!!f}}
  function versi(D,oggi,K){const V=[];for(const d of feriali(D,0,oggi-DAY)){const v=verso(D,d,Infinity,K);if(v&&v.u&&v.mg&&v.chiuso)V.push({d,u:v.u,r:v.u*v.m/v.mg,m:v.u*v.m})}return V}
  /* ---- numeri tondi: subito oltre si ammassano gli stop. Dice il numero se lo stop è appena oltre ---- */
  function tondo(s,sd){for(const[k,g]of[[50,3],[10,1]]){const n=(sd>0?Math.ceil(s/k-1e-9):Math.floor(s/k+1e-9))*k,q=(n-s)*sd;if(q>=-1e-6&&q<=g)return n}return null}
  const NQ=96,QU=15*MIN,PG=20;                               // PG: giorni minimi per il profilo tipico
  const sigm=u=>1/(1+Math.exp(-Math.max(-30,Math.min(30,u)))),dotP=(a,b)=>{let s=0;for(let i=0;i<a.length;i++)s+=a[i]*b[i];return s},somma=(a,i,j)=>{let s=0;for(let k=Math.max(0,i);k<j;k++)s+=a[k];return s};
  const Phi=z=>{const t=1/(1+.2316419*Math.abs(z)),p=.3989423*Math.exp(-z*z/2)*t*(.3193815+t*(-.3565638+t*(1.781478+t*(-1.821256+t*1.330274))));return z>0?1-p:p};
  function risolvi(A,b){const n=b.length,M=A.map((r,i)=>[...r,b[i]]);for(let i=0;i<n;i++){let p=i;for(let j=i+1;j<n;j++)if(Math.abs(M[j][i])>Math.abs(M[p][i]))p=j;[M[i],M[p]]=[M[p],M[i]];for(let j=0;j<n;j++)if(j!==i){const f=M[j][i]/M[i][i];for(let k=i;k<=n;k++)M[j][k]-=f*M[i][k]}}return M.map((r,i)=>r[n]/r[i])}
  // un giorno in quarti d'ora: varianza di ognuno (dall'ampiezza), massimi, minimi, chiusure; ora = fin dove si può guardare
  function giornoP(D,d,ora=Infinity){const a=at(d,-60),N=()=>new Float64Array(NQ),g={d,a,r:N(),h:N(),l:N(),c:N(),n:0,s:0};
    for(let s=0;s<NQ&&a+(s+1)*QU<=ora;s++){const k=fascia(D,a+s*QU,a+(s+1)*QU);g.s=s+1;if(!k){g.c[s]=s?g.c[s-1]:0;continue}g.n++;g.r[s]=Math.max(.01,(k.h-k.l)**2/(4*Math.LN2));g.h[s]=k.h;g.l[s]=k.l;g.c[s]=k.c}
    g.ok=g.n>=94;return g}
  // profilo tipico: mediana di ogni quarto d'ora negli ultimi 40 giorni buoni, un po' smussata
  function tipicoP(G,i){const P=[];for(let j=i-1;j>=0&&P.length<40;j--)if(G[j].ok)P.push(G[j].r);if(P.length<PG)return null;const t=[];for(let s=0;s<NQ;s++)t.push(median(P.map(r=>r[s])));return t.map((v,s)=>(v*2+(t[s-1]??v)+(t[s+1]??v))/4)}
  const segniP=(r,T,ri,Ti,s)=>[1,Math.log(Math.max(1e-6,somma(r,s-4,s))/somma(T,s-4,s)),Math.log(somma(r,0,s)/somma(T,0,s)),Math.log(somma(ri,0,NQ)/somma(Ti,0,NQ)),s/NQ];
  const DAL=8,AL=88;                                          // si parte dall'1:00 e ci si ferma alle 21:00
  // normale -> probabilità grezza di toccare un prezzo a distanza d con ampiezza g; poi corretta con quello che è successo davvero
  const grezza=(d,g)=>Math.min(.995,Math.max(.002,2*(1-Phi(d/g)))),lg=p=>Math.log(p/(1-p)),corr=(u,l)=>sigm(u[0]+u[1]*l+u[2]*l*l/5);
  // passi di Newton: se un passo peggiora si torna indietro a metà, altrimenti in certi giorni la correzione scappa via
  function logistica(R,n){const{l:RL,y:RY}=R;let w=[0,1,0],old=null,best=1/0;for(let it=0;it<40;it++){
      let L=.5*((w[1]-1)**2+w[2]**2),g0=0,g1=0,g2=0,a=0,b=0,c=0,e=0,f=0,h=0;for(let q=0;q<n;q++){const x=RL[q],z=x*x/5,t=w[0]+w[1]*x+w[2]*z,p=1/(1+Math.exp(-t)),v=p*(1-p),u=RY[q]-p,vx=v*x,vz=v*z,m=RY[q]?-t:t;L+=m>30?m:Math.log1p(Math.exp(m));g0+=u;g1+=x*u;g2+=z*u;a+=v;b+=vx;c+=vz;e+=vx*x;f+=vx*z;h+=vz*z}
      if(old&&!(L<=best+1e-7)){w=w.map((v,k)=>(v+old[k])/2);if(Math.max(...w.map((v,k)=>Math.abs(v-old[k])))<1e-6)return old;continue}
      best=L;old=w;const d=risolvi([[a+1e-6,b,c],[b,e+1,f],[c,f,h+1]],[g0,g1-(w[1]-1),g2-w[2]]);w=w.map((v,k)=>v+d[k]);if(Math.max(...d.map(Math.abs))<1e-5)break}return w}
  // stop o obiettivo, chi viene toccato prima entro il tempo che resta: a distanza dell'obiettivo, b dello stop. Senza direzione
  function duello(a,b,g){const L=a+b,k=Math.PI**2*g*g/(2*L*L),F=x=>{let s=x/L;for(let n=1;n<200;n++){const e=Math.exp(-n*n*k);if(e<1e-7)break;s+=(n%2?-2:2)/(n*Math.PI)*Math.sin(n*Math.PI*x/L)*e}return Math.max(0,Math.min(1,s))};return{ob:F(b),st:F(a)}}
  /* studio di tutti i giorni prima di oggi. liv(D,g) dà i livelli noti di quel giorno: [prezzo, da quale quarto d'ora] */
  function studioP(D,oggi,liv){const G=feriali(D,0,oggi-DAY).map(d=>giornoP(D,d)),R={i:[],o:[],l:[],y:[]},Z={G,W:[],R,K:[],fine:[]};
    let A=Array.from({length:5},(_,i)=>Array.from({length:5},(_,j)=>i&&i===j?1:0)),b=[0,0,0,0,0],n=0,Ti=null;
    G.forEach((g,i)=>{const T=tipicoP(G,i),p=G[i-1];g.T=T;Z.W.push(n>=400?risolvi(A,b):null);
      if(T&&Ti&&g.ok&&p.ok){const w=Z.W[i],L=liv(D,g.d);
        for(let s=DAL;s<=AL;s+=4){const x=segniP(g.r,T,p.r,Ti,s),y=Math.log(Math.max(1e-6,somma(g.r,s,NQ))/somma(T,s,NQ));
          if(w){const e=g.c[s-1],m=Math.exp(dotP(w,x)),v=[];let H=0,B=1/0;for(let k=0;k<s;k++)if(g.h[k]){H=Math.max(H,g.h[k]);B=Math.min(B,g.l[k])}
            const u=Math.floor(e/10+1e-9)*10;v.push(H,B,u,u-10,u+10,u+20);for(const q of L)if(s>=q[1])v.push(q[0]);   // livelli veri e prezzi tondi, come una linea qualsiasi
            for(const[z,o]of s<74?[[NQ,0],[74,1]]:[[NQ,0]]){const sg=Math.sqrt(somma(T,s,z)*m);let h=-1/0,l=1/0;for(let k=s;k<z;k++)if(g.h[k]){h=Math.max(h,g.h[k]);l=Math.min(l,g.l[k])}
              Z.K.push(Math.abs(g.c[z-1]-e)/sg);
              for(const q of v){const d=Math.abs(q-e);if(d<.05||d>4*sg)continue;R.i.push(i);R.o.push(o);R.l.push(lg(grezza(d,sg)));R.y.push(q>e?h>=q?1:0:l<=q?1:0)}}}
          for(let j=0;j<5;j++){b[j]+=x[j]*y;for(let k=0;k<5;k++)A[j][k]+=x[j]*x[k]}n++}}
      Ti=T;Z.fine.push([R.y.length,Z.K.length])});
    Z.w=n>=400?risolvi(A,b):null;return Z}
  // quello che si sapeva alla vigilia del giorno i: pesi dell'ampiezza, correzione, larghezza delle due fasce
  function imparaP(Z,i=Z.G.length){const w=i<Z.G.length?Z.W[i]:Z.w,[n,m]=i?Z.fine[i-1]:[0,0];if(!w||n<4000)return null;const q=Z.K.slice(0,m).sort((a,b)=>a-b),u=logistica(Z.R,n);
    return{w,u,k:[q[Math.floor(m*.5)],q[Math.floor(m*.8)]],n:i}}
  // stato di un momento preciso: g è la giornata fino a lì, p quella prima
  function statoP(M,g,p,T,Ti,ora){const s=g.s;if(!M||!T||!Ti||!p?.ok||s<DAL||ora>=g.a+NQ*QU)return null;const m=Math.exp(dotP(M.w,segniP(g.r,T,p.r,Ti,s)));
    // varianza che resta da adesso a z: il quarto d'ora in corso conta per la parte che manca
    const amp=z=>{const q=(ora-g.a)/QU,e=Math.min(NQ,(z-g.a)/QU);let v=0;for(let k=Math.floor(q);k<e;k++)v+=T[k]*(Math.min(e,k+1)-Math.max(q,k));return Math.sqrt(Math.max(1e-9,v*m))};
    return{m,amp,k:M.k,tocca:(d,z)=>{const g=amp(z);return d>=5*g?.002:corr(M.u,lg(grezza(Math.abs(d),g)))},duello:(a,b,z)=>duello(a,b,amp(z))}}
  /* la prova: ogni previsione usa solo i giorni prima. Per ogni fascia: quanto diceva, quanto è successo, margine contando i giorni.
     o: 0 entro le 23:00, 1 entro le 17:30; nb fasce; passo: ogni quanti giorni impara di nuovo; ult: riassunto degli ultimi giorni */
  function provaP(Z,o=0,nb=5,passo=10,ult=20){const R=Z.R,S=Array.from({length:nb},()=>({n:0,p:0,y:0,g:new Map()})),gg=[];let M=null,n0=-1,n=0;const E=[];
    for(let i=1;i<Z.G.length;i++){if(i>=n0){const q=imparaP(Z,i);if(!q)continue;M=q;n0=i+passo}const a=Z.fine[i-1][0],b=Z.fine[i][0];if(a===b)continue;let gp=0,gy=0,gn=0;
      for(let k=a;k<b;k++){if(R.o[k]!==o)continue;const p=corr(M.u,R.l[k]),y=R.y[k],f=S[Math.min(nb-1,Math.floor(p*nb))],q=f.g.get(i)||[0,0];f.n++;f.p+=p;f.y+=y;q[0]+=y;q[1]++;f.g.set(i,q);gp+=p;gy+=y;gn++}
      n+=gn;gg.push(i);E.push([gp,gy,gn])}
    const U=E.slice(-ult).reduce((a,e)=>[a[0]+e[0],a[1]+e[1],a[2]+e[2]],[0,0,0]);
    return{n,giorni:gg.length,ult:U[2]?{p:U[0]/U[2],y:U[1]/U[2],n:Math.min(ult,E.length)}:null,S:S.map(f=>{if(!f.n)return null;const y=f.y/f.n;let v=0;for(const[a,b]of f.g.values())v+=(a-y*b)**2;return{n:f.n,p:f.p/f.n,y,e:1.96*Math.sqrt(v)/f.n}})}}
  /* quanto del movimento dell'oro spiegano gli altri mercati. G: giornate {y:[...], x:[[...],...]} di rendimenti a 15 minuti.
     b: di quanto si muove l'oro quando si muove ognuno, a parità degli altri. r2: quota spiegata su giornate lasciate fuori dal calcolo, quindi onesta */
  function risolvi(M,v){const n=v.length,A=M.map((r,i)=>[...r,v[i]]);for(let i=0;i<n;i++){let p=i;for(let j=i+1;j<n;j++)if(Math.abs(A[j][i])>Math.abs(A[p][i]))p=j;if(Math.abs(A[p][i])<1e-18)return null;[A[i],A[p]]=[A[p],A[i]];for(let j=0;j<n;j++)if(j!==i){const f=A[j][i]/A[i][i];for(let k=i;k<=n;k++)A[j][k]-=f*A[i][k]}}return A.map((r,i)=>r[n]/r[i])}
  function legami(G){const k=G[0]?.x[0]?.length;if(!k||G.length<8)return null;
    const Q=G.map(g=>{const M=Array.from({length:k},()=>Array(k).fill(0)),v=Array(k).fill(0);let yy=0;g.y.forEach((y,t)=>{yy+=y*y;for(let i=0;i<k;i++){v[i]+=g.x[t][i]*y;for(let j=0;j<k;j++)M[i][j]+=g.x[t][i]*g.x[t][j]}});return{M,v,yy}});
    const T={M:Array.from({length:k},(_,i)=>Array.from({length:k},(_,j)=>Q.reduce((a,q)=>a+q.M[i][j],0))),v:Array.from({length:k},(_,i)=>Q.reduce((a,q)=>a+q.v[i],0))},yy=Q.reduce((a,q)=>a+q.yy,0);
    const stima=q=>risolvi(T.M.map((r,i)=>r.map((m,j)=>(m-(q?q.M[i][j]:0))*(i===j?1.02:1))),T.v.map((m,i)=>m-(q?q.v[i]:0))),b=stima(null);if(!b||!yy)return null;
    let er=0;for(const q of Q){const c=stima(q);if(!c)return null;er+=q.yy;for(let i=0;i<k;i++){er-=2*c[i]*q.v[i];for(let j=0;j<k;j++)er+=c[i]*c[j]*q.M[i][j]}}
    return{b,r2:1-er/yy,n:G.length}}
  const correla=L=>{const n=L.length;if(n<20)return null;let a=0,b=0;for(const[x,y]of L){a+=x;b+=y}a/=n;b/=n;let p=0,q=0,r=0;for(const[x,y]of L){p+=(x-a)*(y-b);q+=(x-a)**2;r+=(y-b)**2}return q&&r?p/Math.sqrt(q*r):null};
  return{metriche,lowerO1,aggressioni,perCandela,lowerO,vicino,libroG,solito,fermata,cumula,legami,correla,ny,MIN,DAY,festa,aperta,mercato,chiusoDa,riaperto,borsa,off,localDay,at,hm,toMin,bucket,addTrade,bar,poc,imbalances,classify,session,align,share,pocOf,prevDay,cvd,valAt,oiMove,typical,behind,liqSum,row,walls,hitWall,stacks,zones,simulate,collect,stats,rule,versus,thresholds,WALL,scale,blend,profile,profileD,candele,abitudini,riassunto,value,median,trade,usual,relVol,past,absorbed,expiry,chain,atm,ivFor,move,strikes,track,box,FIB,lots,segDist,weekend,slot,next,group,lowerT,trackL,boxL,hourFit,hourGuess,anno,metti5,fascia,feriali,prima,giornata,livello,evento,dopo5,resto,contesto,vwap,FATT,fattori,cerca,reso,conCond,conto,gia,simili,perOra,giornoP,tipicoP,studioP,imparaP,statoP,provaP,duello,leggiStoria,verso,versi,tondo}
})();
/*CORE-END*/
