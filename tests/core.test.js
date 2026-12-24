const fs=require('fs'),assert=require('assert');
const src=fs.readFileSync(process.argv[2],'utf8').match(/\/\*CORE-START[\s\S]*?\/\*CORE-END\*\//)[0];
const Core=new Function(src+';return Core')();
const M=6e4,U=(...a)=>Date.UTC(...a);
// ora italiana, inverno ed estate
assert.equal(Core.hm(U(2026,11,23,10,25)),'11:25');assert.equal(Core.hm(U(2026,6,1,10,25)),'12:25');
assert.equal(Core.at(Core.localDay(U(2026,11,23,10)),60),U(2026,11,23,0,0));
assert.equal(Core.at(Core.localDay(U(2026,6,1,10)),540),U(2026,6,1,7,0));
assert.equal(Core.at(Core.localDay(U(2026,11,22,23,30)),0),U(2026,11,22,23,0)); // 00:30 del 23
// righe: 3640.00 resta nella sua riga, nessun errore di virgola
assert.equal(Core.bucket(3640),36400);assert.equal(Core.bucket(3640.1),36401);assert.equal(Core.bucket(3640.09),36400);assert.equal(Core.bucket(3644.3),36443);
// scambi: m=true vuol dire venditore aggressivo, colonna sinistra
const c=new Map();Core.addTrade(c,3640,5,true);Core.addTrade(c,3640.05,2,false);assert.deepEqual(c.get(36400),[5,2]);
// candela
const mins=new Map([[0,{o:10,h:12,l:9,c:11,v:10,b:7,cells:new Map([[100,[3,7]]])}],[M,{o:11,h:13,l:10.5,c:12,v:20,b:5,cells:new Map([[104,[15,1]],[105,[0,4]]])}]]);
let b=Core.bar(mins,0,5,true,5);assert.deepEqual([b.o,b.h,b.l,b.c,b.v,b.b,b.d],[10,13,9,12,30,12,-6]);assert.deepEqual([...b.rows],[[20,[18,8]],[21,[0,4]]]);
// POC e imbalance diagonale
const r=new Map([[1,[10,5]],[2,[2,40]],[3,[30,3]],[4,[1,2]]]);assert.equal(Core.poc(r),2);
const im=Core.imbalances(r);assert.equal(im.get(2),2);assert.equal(im.get(3),1);assert.equal(im.has(1),false);assert.equal(im.has(4),false);
// sessioni
const cfg={aS:60,aE:540,lE:780,sTf:15,thr:.05},day=U(2026,11,23);
function build(london,wd=day){const m=new Map(),s=wd,e=wd+8*36e5;for(let t=s;t<e;t+=M)m.set(t,{o:3640,h:3645,l:3635,c:3640,v:10,b:5,cells:new Map()});
  london.forEach((x,i)=>{for(let j=0;j<15;j++){const last=j===14;m.set(e+(i*15+j)*M,{o:3640,h:j===7?x.h:3640,l:j===7?x.l:3640,c:last?x.c:3640,v:10,b:5+5*x.s,cells:new Map()})}});return m}
const S=(l,n=8+4)=>Core.session(build(l),cfg,day+n*36e5);
let s=S([{h:3648,l:3640,c:3647,s:.1}]);assert.deepEqual([s.hi,s.lo,s.events.length,s.events[0].kind,s.events[0].dir],[3645,3635,1,'confermata',1]);
s=S([{h:3648,l:3640,c:3643,s:.1}]);assert.equal(s.events[0].kind,'assorbita');
s=S([{h:3648,l:3640,c:3647,s:-.1}]);assert.equal(s.events[0].kind,'debole');
s=S([{h:3640,l:3630,c:3631,s:-.1}]);assert.deepEqual([s.events[0].kind,s.events[0].dir],['confermata',-1]);
s=S([{h:3640,l:3630,c:3637,s:-.1}]);assert.deepEqual([s.events[0].kind,s.events[0].dir],['assorbita',-1]);
// falsa rottura e poi rottura vera: due eventi; restare fuori non ne crea altri
s=S([{h:3646,l:3640,c:3644,s:.1},{h:3650,l:3640,c:3649,s:.2},{h:3652,l:3646,c:3651,s:.2}]);assert.deepEqual(s.events.map(e=>e.kind),['assorbita','confermata']);
// candela ancora aperta: nessun verdetto
s=Core.session(build([{h:3650,l:3640,c:3649,s:.2}]),cfg,day+8*36e5+10*M);assert.equal(s.events.length,0);assert.equal(s.live.dir,1);assert.equal(s.phase,'london');
s=Core.session(build([]),cfg,day+4*36e5);assert.equal(s.phase,'asia');
s=Core.session(build([],U(2026,11,26)),cfg,U(2026,11,26,10));assert.equal(s.phase,'weekend');
s=Core.session(new Map(),cfg,day+9*36e5);assert.equal(s.phase,'nodata');

// ---- altri exchange ----
// riallineamento: un exchange che quota 3.2 $ sopra finisce sulle righe di Binance
{const x={id:'okx',n:'OKX'};let y;for(let i=0;i<200;i++)y=Core.align(x,3643.2+(i%2?.05:-.05),3640,i*500);assert(Math.abs(y-3640)<.12,'align '+y);assert.equal(x.n,'OKX');
 const z=new Map([[0,{o:1,h:1,l:1,c:1,v:10,b:6,cells:new Map([[100,[4,6]]]),x:{okx:[5,1],gate:[2,2]},xc:new Map([[100,[4,1]],[101,[0,2]]])}]]);
 let b=Core.bar(z,0,1,true,1);assert.deepEqual([b.v,b.d],[10,2]);assert.deepEqual([...b.rows],[[100,[4,6]]]);
 b=Core.bar(z,0,1,true,1,true);assert.deepEqual([b.v,b.d],[17,1]);assert.deepEqual([...b.rows],[[100,[8,7]],[101,[0,2]]]);
 assert.deepEqual(Core.share(z,'okx',0,M),{v:5,d:-3,s:-.6});assert.equal(Core.share(z,'binance',0,M).d,2);assert.equal(Core.share(z,'bybit',0,M).v,0)}
// ---- prova sullo storico ----
{const T=day+8*36e5,e={t:T,end:T+15*M,dir:1,c:3647,h:3648,l:3643,out:true,share:.1},o={rr:2,exit:1080,cost:0};
 const mk=L=>new Map(L.map((x,i)=>[e.end+i*5*M,{o:x[0],h:x[1],l:x[2],c:x[3]}]));
 // rischio 4: obiettivo 3655, stop 3643
 assert.equal(Core.simulate(mk([[3647,3650,3646,3649],[3649,3656,3648,3655]]),e,1,o),2);
 assert.equal(Core.simulate(mk([[3647,3650,3642,3649]]),e,1,o),-1);
 assert.equal(Core.simulate(mk([[3647,3656,3642,3649]]),e,1,o),-1);                 // stesso intervallo: stop
 assert.equal(Core.simulate(mk([[3641,3642,3640,3641]]),e,1,o),-1.5);               // salto oltre lo stop
 assert.equal(Core.simulate(mk([[3647,3650,3646,3649]]),e,1,o),.5);                 // uscita a orario
 assert.equal(Core.simulate(mk([[3647,3650,3646,3649]]),e,1,{...o,cost:.4}),.4);    // costo
 assert.equal(Core.simulate(mk([[3647,3647,3644,3645]]),e,-1,o),2);                 // contro: rischio 1, obiettivo 3645
 assert.equal(Core.simulate(mk([]),{...e,end:day+18*36e5},1,o),null);
 const st=Core.stats([1,-1,2,-1]);assert.equal(st.avg,.25);assert.equal(st.win,.5);assert.equal(st.dd,1);assert(Math.abs(st.sd-1.5)<1e-12);
 // raccolta: stesse etichette della sessione dal vivo, weekend esclusi, giornata non finita esclusa
 const m5=new Map(),mk5=(d,brk)=>{for(let i=0;i<288;i++){const t=d+i*5*M-36e5;m5.set(t,{o:3640,h:3642,l:3638,c:3640,v:50,b:25})}
   if(brk){const t=d+8*36e5;m5.set(t,{o:3640,h:3644,l:3640,c:3643,v:50,b:40});m5.set(t+5*M,{o:3643,h:3645,l:3643,c:3644,v:50,b:40});m5.set(t+10*M,{o:3644,h:3646,l:3644,c:3646,v:50,b:40});
     for(let i=3;i<60;i++)m5.set(t+i*5*M,{o:3646,h:3646+i,l:3645,c:3646+i,v:50,b:30})}};
 const lun=U(2026,11,14);for(let i=0;i<9;i++)mk5(lun+i*864e5,i%2===0);
 const g=Core.collect(m5,cfg,lun,lun+8*864e5+12*36e5,1080);assert.equal(g.days.length,6);assert.equal(g.bad,0);
 const r=Core.rule(m5,g.days,'conf',.05,o);assert.equal(r.n,3);assert.equal(r.avg,2);assert.equal(Core.rule(m5,g.days,'conf',.9,o).n,0);assert.equal(Core.rule(m5,g.days,'deb',.9,o).n,3);assert.equal(Core.rule(m5,g.days,'fuori',.9,o).n,3)}
// ---- livelli ----
{const m=new Map([[0,{o:1,h:3641.2,l:3640,c:1,v:13,b:9}],[M,{o:1,h:3640.4,l:3640,c:1,v:30,b:10}],[2*M,{o:1,h:3645,l:3644,c:1,v:5,b:5}]]);
 assert.equal(Core.pocOf(m,0,3*M,5),3640.25);assert.equal(Core.pocOf(m,2*M,2*M,5),null);
 // ieri: 23:00-23:00, il lunedì guarda il venerdì
 const h1=new Map();for(let t=U(2026,11,16);t<U(2026,11,24);t+=36e5)h1.set(t,{h:100+new Date(t).getUTCDate(),l:50-new Date(t).getUTCDate()});
 h1.set(U(2026,11,21,22),{h:500,l:1});   // 23:00 del 21: appartiene già al 22
 let y=Core.prevDay(h1,U(2026,11,23,10));assert.deepEqual([y.hi,y.lo,y.fri],[500,1,false]);
 y=Core.prevDay(h1,U(2026,11,22,10));assert.equal(y.hi,121);
 y=Core.prevDay(h1,U(2026,11,21,10));assert.deepEqual([y.hi,y.fri],[118,true]);
 y=Core.prevDay(h1,U(2026,11,22,22,30));assert.equal(y.hi,500);           // dopo le 23 la giornata è cambiata
 assert.equal(Core.prevDay(new Map(),U(2026,11,23,10)),null)}
// ---- delta cumulativo: riparte all'inizio dell'Asia ----
{const s=day-2*M,m=new Map();for(let i=0;i<5;i++)m.set(s+i*M,{o:1,h:1,l:1,c:1,v:10,b:7});const c=Core.cvd(m,s,s+4*M,60);
 assert.deepEqual([...c.values()],[4,8,4,8,12])}
// ---- posizioni aperte ----
{const A=[[0,100],[5*M,110],[10*M,121]];assert.equal(Core.valAt(A,5*M),110);assert(Math.abs(Core.valAt(A,2.5*M)-105)<1e-9);assert.equal(Core.valAt(A,30*M),null);assert.equal(Core.valAt(A,-M),100);assert.equal(Core.valAt([],0),null);
 const mv=Core.oiMove({binance:A,okx:[[0,50],[10*M,50]],gate:[[9*M,7]]},0,10*M);assert.equal(mv.n,2);assert.equal(mv.d,21);assert(Math.abs(mv.pct-.14)<1e-9);
 assert.equal(Core.behind(1,{n:1,pct:.01},.002),'compratori');assert.equal(Core.behind(-1,{n:1,pct:.01},.002),'venditori');assert.equal(Core.behind(1,{n:1,pct:-.01},.002),'short');assert.equal(Core.behind(-1,{n:1,pct:-.01},.002),'long');assert.equal(Core.behind(1,{n:1,pct:.001},.002),'ferme');assert.equal(Core.behind(1,{n:0,pct:0},.002),null);
 const B=[];for(let i=0;i<=60;i++)B.push([i*5*M,100*(1+(i%2)*.004)]);assert(Math.abs(Core.typical(B,5*M)-.004)<1e-4);assert.equal(Core.typical(B.slice(0,5),5*M),null);
 const q=Core.liqSum(new Map([[0,{lq:[{q:2,buy:true},{q:3,buy:false}]}],[M,{}],[2*M,{lq:[{q:9,buy:true}]}]]),0,2*M);assert.deepEqual(q,{sh:2,lg:3})}
// ---- ordini in attesa ----
{const mk=(wall)=>{const a=new Map(),b=new Map();for(let k=7200;k<7240;k++)a.set(k,5);for(let k=7160;k<7200;k++)b.set(k,5);if(wall)a.set(7210,wall);return{a,b}};
 assert.equal(Core.row(3600),7200);assert.equal(Core.row(3600.49),7200);assert.equal(Core.row(3600.5),7201);assert.equal(Core.row(3599.99),7199);
 // mangiato: gli scambi spiegano la sparizione
 let st=new Map(),ev=[];for(let t=0;t<=70;t+=2)ev.push(...Core.walls(st,mk(100),3600,t*1000));assert.equal(st.size,1);assert.equal(ev.length,0);
 Core.hitWall(st,3605.2,70,false,71000);Core.hitWall(st,3605.2,500,true,71000);Core.hitWall(st,3604.9,500,false,71000);   // lato o riga sbagliati non contano
 assert.deepEqual(st.get('a7210').H,[[71000,70]]);
 ev.push(...Core.walls(st,mk(0),3600,72000));assert.equal(ev.length,0);ev.push(...Core.walls(st,mk(0),3600,74000));
 assert.equal(ev.length,1);assert.deepEqual([ev[0].eaten,ev[0].q,ev[0].s,ev[0].k],[true,100,'a',7210]);
 // ritirato: nessuno scambio
 const run=(mid,sec)=>{const st=new Map(),o=[];for(let t=0;t<=sec;t+=2)o.push(...Core.walls(st,mk(100),mid,t*1000));for(let i=1;i<4;i++)o.push(...Core.walls(st,mk(0),mid,(sec+i*2)*1000));return o};
 let o=run(3602,70);assert.equal(o.length,1);assert.equal(o[0].eaten,false);assert(Math.abs(o[0].d-3.25)<1e-9);
 assert.equal(run(3595,70).length,0);     // troppo lontano dal prezzo: non interessa
 assert.equal(run(3602,50).length,0);     // durato troppo poco
 // un vuoto di una sola lettura non fa sparire il muro
 st=new Map();for(let t=0;t<30;t+=2)Core.walls(st,mk(100),3602,t*1000);assert.equal(Core.walls(st,mk(0),3602,30000).length,0);Core.walls(st,mk(90),3602,32000);assert.equal(Core.walls(st,mk(0),3602,34000).length,0);assert.equal(st.size,1);
 // spostato di mezzo dollaro: non è un ritiro. Scambi vecchi di oltre un minuto: non lo hanno mangiato
 {const mv=(k,q)=>{const n=mk(0);n.a.set(k,q);return n};let st=new Map(),o=[];for(let t=0;t<=70;t+=2)o.push(...Core.walls(st,mk(100),3602,t*1000));for(let t=72;t<80;t+=2)o.push(...Core.walls(st,mv(7211,95),3602,t*1000));assert.equal(o.length,0);
  st=new Map();o=[];for(let t=0;t<=200;t+=2){if(t===60)Core.hitWall(st,3605.2,90,false,60000);o.push(...Core.walls(st,mk(t<=190?100:0),3602,t*1000))}assert.equal(o.length,1);assert.equal(o[0].eaten,false);
  // un picco di una lettura non diventa la misura del muro
  st=new Map();o=[];for(let t=0;t<=80;t+=2)o.push(...Core.walls(st,mk(t===40?900:100),3602,t*1000));assert.equal(o.length,0);assert.equal(st.size,1)}
 // righe tutte uguali: nessun muro
 st=new Map();const g={a:new Map([...Array(40)].map((_,i)=>[7200+i,90])),b:new Map([...Array(40)].map((_,i)=>[7160+i,90]))};Core.walls(st,g,3600,0);assert.equal(st.size,0)}
// ---- zone di imbalance ----
{const R=new Map();for(let k=0;k<6;k++)R.set(k,[10,40]);R.set(6,[40,10]);     // acquisti 4 a 1 dalla riga 1 alla 5
 const z=Core.stacks(R);assert.deepEqual(z,[{side:1,lo:1,hi:6}]);assert.equal(Core.stacks(new Map([[1,[10,40]],[2,[10,40]],[3,[10,10]]])).length,0);
 const m=new Map(),cells=new Map();for(let k=0;k<6;k++)cells.set(36000+k*5,[10,40]);
 for(let i=0;i<20;i++)m.set(i*M,{o:3602,h:3603,l:i===12?3600.2:3601,c:3602,v:10,b:5,cells:i===0?cells:new Map()});
 const q=Core.zones(m,5,5,0,19*M,()=>true);assert.equal(q.length,1);assert.deepEqual([q[0].side,q[0].lo,q[0].hi,q[0].t,q[0].end],[1,3600.5,3603,5*M,12*M]);
 assert.equal(Core.zones(m,5,5,0,19*M,()=>false).length,0)}
// scala della heatmap: le righe normali restano sul fondo, i muri arrivano in cima
{const v=[...Array(500)].map((_,i)=>40+i%30);v.push(900,1400);const a=Core.scale(v,1),b=Core.scale(v,2);const f=(x,z)=>x<z.cut?0:Math.log(x/z.lo)/Math.log(z.hi/z.lo);assert(f(69,a)<.25);assert(f(900,a)>=1);assert.equal(f(65,b),0);assert.equal(b.hi,a.hi);
 // libro vero del 23 dicembre: riga tipica 77 once, muri da 250 a 450
 const w=[...Array(1000)].map((_,i)=>i<720?30+i*.115:i<930?113+(i-720)*.6:239+(i-930)*3),c1=Core.scale(w,1);assert(f(77,c1)<=0);assert(f(300,c1)>.7);assert.equal(Core.scale([],1),null);
 // letture centrate su prezzi diversi: la stessa riga di prezzo finisce sulla stessa riga
 const n=11,A=new Uint16Array(n),B=new Uint16Array(n);A[5]=100;B[4]=200;const c=Core.blend([{t:1,d:2,c0:100,p:1,n:3,v:A},{t:3,d:2,c0:101,p:2,n:2,v:B}],n);assert.equal(c.v[5],150);assert.deepEqual([c.t,c.d,c.c0,c.p,c.n],[3,4,100,2,2])}
// ---- volume per prezzo, confronto col solito, opzioni ----
{const D=864e5,iso=t=>new Date(t).toISOString();
 const mk=(l,h,v,b,cells)=>({o:l,h,l,c:h,v,b,cells:cells||new Map()});
 const m=new Map([[0,mk(100,101.9,20,12)],[M,mk(100,100.5,9,9,new Map([[1003,[3,6]]]))]]);
 const P=Core.profile(m,0,2*M,10,t=>t===M),tot=[...P.values()].reduce((a,c)=>a+c[0]+c[1],0);assert(Math.abs(tot-29)<1e-9);assert.deepEqual(P.get(100).map(x=>+x.toFixed(6)),[4+3,6+6]);assert.deepEqual(P.get(101).map(x=>+x.toFixed(6)),[4,6]);
 const V=Core.value(new Map([[1,[1,1]],[2,[5,5]],[3,[20,20]],[4,[10,10]],[5,[2,2]],[6,[1,1]]]));assert.deepEqual([V.poc,V.lo,V.hi],[3,3,4]);assert.equal(Core.value(new Map()),null);
 assert.equal(Core.median([3,1,2]),2);assert.equal(Core.median([4,1,2,3]),2.5);assert.equal(Core.median([]),null);
 // venti giorni feriali: volume 30 a ogni quarto d'ora, 90 dalle 15:00 alle 16:00 italiane; notte larga 10, giornata larga 40
 const now=Date.UTC(2026,11,23,14,20),m15=new Map();for(let t=Core.at(Core.localDay(now)-29*D,0);t<now;t+=9e5){const h=Math.floor((t+Core.off(t))%D/36e5);m15.set(t,{o:0,c:0,h:h>=1&&h<9?3610:h===17?3640:3605,l:3600,v:h===15?90:30,b:1})}
 const U=Core.usual(m15,now);assert.equal(U[4*15],90);assert.equal(U[4*14],30);
 const t15=Core.at(Core.localDay(now),900);assert(Math.abs(Core.relVol(U,60,t15,t15+5*M)-2)<1e-9);assert(Math.abs(Core.relVol(U,15,t15,t15+2.5*M)-1)<1e-9);
 assert(Math.abs(Core.relVol(U,60,t15-5*M,t15+5*M)-60/40)<1e-9);assert.equal(Core.relVol(Core.usual(new Map(),now),5,t15,t15+M),null);
 const pp=Core.past(m15,{aS:60,aE:540},now);assert.equal(pp.asia.length,pp.day.length);assert(pp.asia.length>=19&&pp.asia.length<=21);assert(pp.asia.every(x=>x.r===10&&new Date(x.d).getUTCDay()%6));assert(pp.day.every(x=>x.r===40));
 // assorbimento: acquisti sui massimi, chiusura in basso
 const R=new Map();for(let k=0;k<20;k++)R.set(36000+k,[5,k>=15?20:4]);
 assert.equal(Core.absorbed({o:3600.5,h:3602,l:3600,c:3600.4,rows:R}),1);assert.equal(Core.absorbed({o:3600.5,h:3602,l:3600,c:3601.8,rows:R}),0);
 const R2=new Map();for(let k=0;k<20;k++)R2.set(36000+k,[k<5?20:4,5]);assert.equal(Core.absorbed({o:3601,h:3602,l:3600,c:3601.6,rows:R2}),-1);
 // opzioni
 assert.equal(iso(Core.expiry('25DEC26')),'2026-12-25T08:00:00.000Z');assert.equal(iso(Core.expiry('8JAN27')),'2027-01-08T08:00:00.000Z');assert.equal(Core.expiry('XX'),null);
 const o=(e,k,cp,oi,iv)=>({symbol:`XAUT-${e}-${k}-${cp}-USDT`,openInterest:String(oi),markIv:String(iv),underlyingPrice:'3568'});
 const ch=Core.chain([o('25DEC26',3560,'C',5,.9),o('25DEC26',3560,'P',7,.24),o('25DEC26',3580,'C',1,.28),o('25DEC26',3580,'P',0,.9),o('24DEC26',3568,'C',2,.2),o('1JAN27',3568,'C',4,.3),o('1DEC26',3568,'C',4,.3)],now);
 assert.equal(ch.length,3);assert(Math.abs(Core.atm(ch[1])-(.24+.04*8/20))<1e-9);
 assert.equal(Core.ivFor(ch,now,2*36e5),.2);const h=20*36e5,g=Core.ivFor(ch,now,h);assert(g>.2&&g<.3);const a=ch[0].t-now,b=ch[1].t-now,w=.04*a+(.256**2*b-.04*a)*(h-a)/(b-a);assert(Math.abs(g-Math.sqrt(w/h))<1e-9);assert.equal(Core.ivFor([],now,h),null);
 assert(Math.abs(Core.move(3600,.25,D)-3600*.25/Math.sqrt(365))<1e-9);
 assert.deepEqual(Core.strikes(ch,now,3*D),[{k:3560,c:5,p:7},{k:3568,c:2,p:0},{k:3580,c:1,p:0}])}
// ---- disegni ----
{const k=(o,h,l,c)=>({o,h,l,c,v:10,b:6,cells:new Map([[Math.floor(l*10),[4,0]],[Math.floor(h*10),[0,6]]])});
 const m=new Map([[0,k(100,101,99,100.5)],[M,k(100.5,103,100,102)],[2*M,k(102,106,101,105)],[3*M,k(105,105,94,95)]]);
 const L={side:1,e:100,s:97,g:105.5,t0:0};
 let q=Core.track(m,L,10*M);assert.deepEqual([q.st,q.f,q.t],['target',0,2*M]);assert(Math.abs(q.r-5.5/3)<1e-9);
 assert.deepEqual((q=Core.track(m,{...L,g:110},10*M),[q.st,q.t,q.r]),['stop',3*M,-1]);
 assert.equal(Core.track(m,{...L,g:110,s:90},10*M).st,'aperta');assert(Math.abs(Core.track(m,{...L,g:110,s:90},10*M).r+.5)<1e-9);
 assert.equal(Core.track(m,{...L,e:120,s:119,g:125},10*M).st,'attesa');assert.equal(Core.track(m,{...L,t0:50*M},10*M).st,'attesa');assert.equal(Core.track(new Map(),L,M).st,'vuoto');
 q=Core.track(m,{side:-1,e:105,s:107,g:96,t0:2*M},10*M);assert.deepEqual([q.st,q.t,q.r],['target',3*M,4.5]);
 // stop e obiettivo nello stesso minuto: vale lo stop. Prezzo che salta oltre l'entrata tra due minuti: entrata presa
 assert.equal(Core.track(new Map([[0,k(100,100,100,100)],[M,k(100,110,90,100)]]),{side:1,e:100,s:95,g:105,t0:0},M).st,'stop');
 assert.equal(Core.track(new Map([[0,k(100,100.2,99.9,100)],[M,k(103,104,102,103)]]),{side:1,e:101,s:95,g:110,t0:0},M).f,M);
 assert.deepEqual(Core.box(m,0,2*M,99,101.2,()=>true),{v:14,d:-2});assert.equal(Core.box(m,M,2*M,0,500,()=>true).v,10);
 assert(Math.abs(Core.lots(100,5)-.2)<1e-12);assert.equal(Core.lots(100,0),0);
 assert.equal(Core.segDist(0,5,-10,0,10,0),5);assert.equal(Core.segDist(13,4,-10,0,10,0),5)}
// ---- candele di ogni durata ----
{const iso=t=>new Date(t).toISOString().slice(0,16),T=(...a)=>U(...a);
 // inverno: 23:00 italiane = 22:00 UTC; estate: 21:00 UTC
 assert.equal(iso(Core.slot(T(2026,11,23,16,42),1440)),'2026-12-22T22:00');assert.equal(iso(Core.next(T(2026,11,23,16,42),1440)),'2026-12-23T22:00');
 assert.equal(iso(Core.slot(T(2026,6,8,16,42),1440)),'2026-07-07T21:00');
 assert.equal(iso(Core.slot(T(2026,11,23,16,42),240)),'2026-12-23T14:00');assert.equal(iso(Core.next(T(2026,11,23,16,42),240)),'2026-12-23T18:00');assert.equal(iso(Core.next(T(2026,11,23,20,0),240)),'2026-12-23T22:00');
 assert.equal(iso(Core.slot(T(2026,11,23,16,42),10080)),'2026-12-20T22:00');assert.equal(iso(Core.next(T(2026,11,23,16,42),10080)),'2026-12-27T22:00');assert.equal(iso(Core.slot(T(2026,11,20,21,59),10080)),'2026-12-13T22:00');
 assert.equal(iso(Core.slot(T(2026,11,23,16,42),30)),'2026-12-23T16:30');assert.equal(iso(Core.next(T(2026,11,23,16,42),3)),'2026-12-23T16:45');
 // cambio dell'ora: il 25 ottobre 2026 dura 25 ore, il 29 marzo 23. Le candele restano attaccate, senza buchi
 for(const a of[T(2026,9,23,22),T(2026,2,27,22)])for(const tf of[240,1440,10080]){let t=Core.slot(a,tf);for(let i=0;i<20;i++){const n=Core.next(t,tf);assert(n>t);assert.equal(Core.slot(n,tf),n);assert.equal(Core.slot(n-1,tf),t);t=n}}
 assert.equal((Core.next(T(2026,9,25,12),1440)-Core.slot(T(2026,9,25,12),1440))/36e5,25);assert.equal((Core.next(T(2026,2,29,12),1440)-Core.slot(T(2026,2,29,12),1440))/36e5,23);
 assert(Core.weekend(T(2026,11,19,12)));assert(Core.weekend(T(2026,11,18,22,0)));assert(!Core.weekend(T(2026,11,18,21,59)));assert(Core.weekend(T(2026,11,20,21,59)));assert(!Core.weekend(T(2026,11,20,22,0)));
 // unione: apertura della prima, chiusura dell'ultima, estremi e volumi sommati; i buchi non creano candele
 const H=36e5,a=T(2026,11,22,22),L=[];for(let i=0;i<48;i++)if(i<10||i>13)L.push([a+i*H,100+i,110+i,90+i,101+i,10,6]);
 const D=Core.group(L,1440);assert.equal(D.length,2);assert.deepEqual(D[0],[a,100,133,90,124,200,120]);assert.equal(D[1][0],a+24*H);assert.deepEqual(Core.group(L,60),L);
 const Q=Core.group(L,240);assert.equal(Q.length,12);assert.equal(Q.reduce((x,k)=>x+k[5],0),440);assert.deepEqual(Q[2].slice(0,2),[a+8*H,108]);assert.equal(L[0][5],10);
 // trade sul passato
 const K=[[0,100,101,99,100.5,8,5],[M,100.5,103,100,102,8,5],[2*M,102,106,101,105,8,5],[3*M,105,105,94,95,8,5]],P={side:1,e:100,s:97,g:105.5,t0:0};
 let q=Core.trackL(K,P,10*M);assert.deepEqual([q.st,q.f,q.t],['target',0,2*M]);assert(Math.abs(q.r-5.5/3)<1e-9);
 q=Core.trackL(K,{...P,g:110},10*M);assert.deepEqual([q.st,q.t,q.r],['stop',3*M,-1]);
 q=Core.trackL(K,{...P,g:110},3*M);assert.deepEqual([q.st,q.r],['aperta',5/3]);
 q=Core.trackL(K,{...P,e:102,f:2*M,t0:2*M,s0:100,s:103,g:120},10*M);assert.equal(q.st,'stop');assert.equal(q.t,2*M);assert.equal(q.r,.5);   // stop spostato in guadagno: il rischio resta quello iniziale
 assert.equal(Core.trackL(K,{...P,f:3*M,t0:3*M},3*M).st,'aperta');assert.equal(Core.trackL(K,{...P,t0:9*M},4*M).st,'attesa');assert.equal(Core.trackL([],P,M).st,'vuoto');
 assert.deepEqual(Core.boxL([[0,1,110,100,1,10,6],[M,1,120,110,1,10,2]],0,2*M,105,115),{v:10,d:-2});assert.equal(Core.boxL([[0,1,100,100,1,10,6]],0,M,100,100).v,10);
 // prossima ora: su dati costruiti con la stessa legge ritrova i coefficienti e batte la media
 let s=5;const r=()=>(s=(s*16807)%2147483647)/2147483647,nz=()=>Math.sqrt(-2*Math.log(r()))*Math.cos(6.2832*r()),W=[],t0=T(2026,0,5,0);let e=0;
 for(let i=0;i<5000;i++){const t=t0+i*H;e=.6*e+.35*nz();if(Core.weekend(t))continue;const h=new Date(t+Core.off(t)).getUTCHours(),w=Math.exp(1.6+(h>=14&&h<19?.9:h>=9?.4:0)+e);W.push([t,3600,3600+w/2,3600-w/2,3600,1,1])}
 const m=Core.hourFit(W);assert(m.r2>.45&&m.r2<.75,String(m.r2));assert(m.err>1.1&&m.err<1.5);assert.equal(Core.hourFit(W.slice(0,300)),null);
 const day=T(2026,6,8,0),calm=Core.hourGuess(m,4,Array(24).fill(5),day+13.5*H),hot=Core.hourGuess(m,16,Array(24).fill(9),day+13.5*H),night=Core.hourGuess(m,4,Array(24).fill(5),day+2*H);assert(hot>calm*1.3&&calm>night,[calm,hot,night].join())}
console.log('core ok');
/* ---- setup su un anno di candele: dati costruiti a mano ---- */
{const c0={aS:60,aE:540,lE:780},H=36e5,Q=9e5,d0=U(2026,11,1),D=Core.anno(U(2026,9,1),U(2026,11,24)),T=(d,h,m=0)=>Core.at(d,h*60+m);
// riempie [a, z) con candele piatte a p, poi si modificano i punti che servono
const piatto=(a,z,p,v=10,b=5)=>{for(let t=a;t<z;t+=3e5)Core.metti5(D,[t,p,p+.5,p-.5,p,v,b])},metti=(t,o,h,l,c,v=10,b=5)=>assert(Core.metti5(D,[t,o,h,l,c,v,b]));
for(let d=U(2026,9,5);d<=U(2026,11,23);d+=864e5)if(new Date(d).getUTCDay()%6){piatto(Core.at(d,-60),Core.at(d,1380),4000);metti(T(d,3),4000,4010,3990,4000);metti(T(d,16),4000,4020,3980,4000)}
const R={liv:'asia',mod:'falsa',lato:0,da:540,a:780,tf:15,en:4,rr:2,ex:1050,mg:0},niente=Core.evento(D,R,d0,c0);
assert.equal(niente.st,'niente');assert.deepEqual([niente.A.h,niente.A.l],[4010,3990]);
assert.deepEqual(Core.fascia(D,T(d0,3),T(d0,3)+Q),{t:T(d0,3),o:4000,h:4010,l:3990,c:4000,v:30,d:0});
assert.equal(Core.metti5(D,[T(d0,3)+1000,1,1,1,1,1,1]),false);
// falsa rottura del massimo alle 10:00, richiude dentro alle 10:15: short a 4008, stop 4014
metti(T(d0,10),4000,4012,4000,4011,100,80);metti(T(d0,10,5),4011,4013,4011,4012,100,80);metti(T(d0,10,10),4012,4014,4011,4012,100,80);
metti(T(d0,10,15),4012,4012,4007,4008,100,30);metti(T(d0,10,20),4008,4009,4007,4008);metti(T(d0,10,25),4008,4009,4007,4008);
metti(T(d0,10,30),4008,4011,4007,4008);metti(T(d0,11),4004,4004,3995,3996);metti(T(d0,16),4000,4000,4000,4000);
const x=Core.evento(D,R,d0,c0);assert.equal(x.st,'scattato');assert.deepEqual([x.s,x.sd,x.lev,x.e,x.stop,x.risk,x.ob],[1,-1,4010,4008,4014,6,3996]);assert.equal(x.t1,T(d0,10));assert.equal(x.fine,T(d0,10,30));
assert.equal(Math.round(x.q*1000),Math.round((540-420+0)/420*0+ (2*(80*3+30+5+5)-420)/420*1000));
// guardando solo fino a un certo momento: attesa, aperto, scattato
assert.equal(Core.evento(D,R,d0,c0,T(d0,8)).st,'presto');assert.equal(Core.evento(D,R,d0,c0,T(d0,9,50)).st,'attesa');
const ap=Core.evento(D,R,d0,c0,T(d0,10,20));assert.deepEqual([ap.st,ap.s,ap.ext,ap.scade],['aperto',1,4014,T(d0,11,15)]);assert.equal(Core.evento(D,R,d0,c0,T(d0,10,30)).st,'scattato');
// esito: contro 3 su 6, poi 4008-3995=13 su 6 arriva a 2R; alle 17:30 chiude a 4000
const y=Core.dopo5(D,x,R);assert.equal(y.mae,.5);assert.equal(y.st,false);assert.equal(y.tO,T(d0,11));assert(Math.abs(y.mx-13/6)<1e-9);assert(Math.abs(y.fin-8/6)<1e-9);assert.equal(Core.reso(y,2),2);assert.equal(Core.reso(y,5),y.fin);
assert.equal(Core.dopo5(D,x,R,T(d0,10,45)).chiuso,false);
assert.equal(Core.resto(D,x,T(d0,11,5),T(d0,17,30)),8/6);assert.equal(Core.resto(D,x,T(d0,10,30),T(d0,17,30)),0);
// solo il minimo: quel giorno non scatta; chiusura fuori: la rottura entra alle 10:15 con stop sotto la candela
assert.equal(Core.evento(D,{...R,lato:-1},d0,c0).st,'niente');
const ro=Core.evento(D,{...R,mod:'rottura'},d0,c0);assert.deepEqual([ro.st,ro.sd,ro.e,ro.stop,ro.fine],['scattato',1,4012,4000,T(d0,10,15)]);
const ry=Core.dopo5(D,ro,{...R,mod:'rottura'});assert.equal(ry.st,true);assert.equal(ry.fin,-1);assert.equal(ry.tS,T(d0,10,35));
assert.equal(Core.evento(D,{...R,mod:'ritest'},d0,c0).st,'scaduto');
// ritest: il giorno dopo chiude fuori, torna a toccare 4010 e tiene
const d1=U(2026,11,2);for(let m=0;m<15;m+=5)metti(T(d1,9,30+m),4010,4016,4010,4015);for(let m=0;m<15;m+=5)metti(T(d1,9,45+m),4015,4016,4009.5,4013);
const rt=Core.evento(D,{...R,mod:'ritest'},d1,c0);assert.deepEqual([rt.st,rt.sd,rt.e,rt.stop],['scattato',1,4013,4009.5]);
// una rottura che non rientra entro un'ora scade
const d2=U(2026,11,3);for(let t=T(d2,9,15);t<T(d2,12);t+=3e5)metti(t,4015,4016,4014,4015);assert.equal(Core.evento(D,R,d2,c0).st,'scaduto');
// ieri del lunedì è venerdì; settimana scorsa
const lun=U(2026,11,7);metti(T(U(2026,11,4),12),4000,4033,3961,4000);assert.equal(Core.prima(lun),U(2026,11,4));assert.deepEqual([Core.livello(D,'ieri',lun,c0).A.h,Core.livello(D,'sett',lun,c0).A.l],[4033,3961]);
assert.equal(Core.livello(D,'sett',U(2026,11,11),c0).A.h,4033);assert.equal(Core.livello(D,'ora1',lun,c0).da,T(lun,10));
// ricerca: solo giorni prima di oggi, niente sguardi al futuro nei fattori
const K=Core.contesto(D,c0,U(2026,11,23)),X=Core.cerca(D,R,c0,U(2026,11,23),K);assert.equal(X.length,2);assert.equal(X[0].d,d0);assert.equal(X[0].stop1,false);assert.deepEqual([X[0].f.long,X[0].f.spinta,X[0].f.presto],[0,1,0]);assert.equal(X[0].f.media,1);
assert.equal(K.get(d0).ma,20);assert.equal(K.get(d0).mg,40);assert.equal(X[0].f.notte,0);
assert.equal(Core.conCond(X,{spinta:1}).length,1);assert.equal(Core.conCond(X,{spinta:-1}).length,1);assert.equal(Core.conCond(X,{spinta:0}).length,2);
const ct=Core.conto(X.slice(0,1),2);assert.deepEqual([ct.n,ct.r1,ct.rr,ct.media],[1,1,1,2]);
// massimo e minimo già fatti: qui si formano sempre alle 16
const g1=Core.gia(D,U(2026,11,22),T(U(2026,11,22),12),.2);assert(g1.n>40);assert(g1.h<.1&&g1.l<.1);const g2=Core.gia(D,U(2026,11,22),T(U(2026,11,22),18),.2);assert(g2.h>.95&&g2.l>.95);
const o=Core.perOra(D,U(2026,11,22));assert.equal(o[17],40);assert.equal(o[4],20);assert.equal(o[0],1);
const sm=Core.simili(D,U(2026,11,22),T(U(2026,11,22),12),K);assert.equal(sm.L.length,8);assert.equal(sm.L[0].p.length,44);assert(sm.L[0].s<.01);assert.equal(sm.su+sm.giu,0);
console.log('setup ok')}

/* ---- probabilità ---- */
{let s=5;const R=()=>(s=(s*16807)%2147483647)/2147483647,N=()=>Math.sqrt(-2*Math.log(R()))*Math.cos(6.2831853*R());
const da=U(2026,0,5),oggi=U(2026,6,8),D=Core.anno(da,oggi+864e5);let p=3600,v=1;
for(let t=da;t<oggi+12*36e5;t+=3e5){const h=(t/36e5)%24,b=(.5+1.5*Math.exp(-((h-13.5)**2)/8))*(v=Math.exp(.995*Math.log(v)+.05*N()));let o=p,H=p,L=p;for(let k=0;k<20;k++){p+=N()*b*.45;H=Math.max(H,p);L=Math.min(L,p)}Core.metti5(D,[t,o,H,L,p,100,50])}
const liv=(D,d)=>{const y=Core.giornata(D,Core.prima(d));return y?[[y.h,0],[y.l,0]]:[]},Z=Core.studioP(D,oggi,liv),m=Z.G.length,M=Core.imparaP(Z);
assert.equal(Z.G.at(-1).d,Core.prima(oggi));assert(M.k[0]<M.k[1]);
// quello che dice succede davvero, entro qualche punto
for(const o of[0,1]){const P=Core.provaP(Z,o);assert(P.n>5000);for(const f of P.S)if(f.n>500)assert(Math.abs(f.p-f.y)<.08,`diceva ${f.p}, successo ${f.y}`)}
// si impara solo dal passato: se il futuro cambia, i pesi di allora restano uguali
const i=m-15,E=Core.anno(da,oggi+864e5),z=Math.round((Core.at(Z.G[i].d,-60)-da)/3e5);for(const k of'ohlcvb'){E[k].set(D[k]);E[k].fill(k==='v'?1:200000,z)}
assert.deepEqual(Core.imparaP(Core.studioP(E,oggi,liv),i),Core.imparaP(Z,i));
// un momento preciso: più lontano è il livello, meno è probabile; più tempo c'è, più è probabile
const t=Core.at(oggi,615),g=Core.giornoP(D,oggi,t),y=Z.G.at(-1),T=Core.tipicoP(Z.G,m),st=Core.statoP(M,g,y,T,y.T,t),z23=Core.at(oggi,1380),z17=Core.at(oggi,1050);
assert.equal(g.s,45);let q=1;for(const d of[.1,1,3,6,10,20,40,80]){const a=st.tocca(d,z23);assert(a<=q&&a>0);assert(st.tocca(d,z17)<=a);assert.equal(a,st.tocca(-d,z23));q=a}
assert.equal(Core.statoP(M,Core.giornoP(D,oggi,Core.at(oggi,20)),y,T,y.T,Core.at(oggi,20)),null);
// stop o obiettivo: con tempo infinito vale la proporzione delle distanze, con poco tempo nessuno dei due
const c=Core.duello(20,10,500);assert(Math.abs(c.ob-1/3)<1e-3&&Math.abs(c.st-2/3)<1e-3);const c2=Core.duello(20,10,2);assert(c2.ob<.001&&c2.st<.001);const c3=Core.duello(20,10,12);assert(c3.ob+c3.st<1&&c3.ob<c3.st);
console.log('probabilità ok')}

/* ---- la storia dal 2012, verso della giornata, stop largo, numeri tondi ---- */
{const u=require('zlib').gunzipSync(fs.readFileSync(require('path').join(__dirname,'../storia/oro-m15.bin.gz'))),D=Core.leggiStoria(u.buffer.slice(u.byteOffset,u.byteOffset+u.length)),cc={aS:60,aE:540,lE:780,sTf:15,thr:.05};
assert.equal(D.c.reduce((a,v)=>a+(v>0),0),319667);const k=Core.fascia(D,U(2012,4,15,5),U(2012,4,15,5,15));assert.deepEqual([k.o,k.h,k.l,k.c],[1554.08,1554.63,1553.97,1554.5]);   // la prima riga del file di partenza: 8:00 del server
const z=Core.fascia(D,U(2022,2,4,21,45),U(2022,2,4,22));assert.deepEqual([z.o,z.h,z.l,z.c],[1968.56,1970.16,1968.14,1969.74]);assert.throws(()=>Core.leggiStoria(new ArrayBuffer(64)));
const h0=Core.fascia(D,U(2015,2,11,12,30),U(2015,2,11,12,45)),a0=Core.fascia(D,U(2022,2,6,23),U(2022,2,6,23,15));assert.deepEqual([a0.o,a0.c],[1975.1,1988.15]);
// nelle settimane in cui USA ed Europa cambiano l'ora in date diverse il file di partenza segue l'Europa: 11 marzo 2015, 12:30 UTC
assert.deepEqual([h0.o,h0.h,h0.l,h0.c],[1159.3,1159.3,1156.78,1158.6]);const fino=U(2025,11,11),K=Core.contesto(D,cc,fino),V=Core.versi(D,fino,K),s=Core.stats(V.map(x=>x.r));assert.equal(V.length,2443);assert(Math.abs(s.avg-.0478)<.001&&s.lo>.02);assert(Math.abs(V.filter(x=>x.r>0).length/V.length-.513)<.001);
const R={liv:'asia',mod:'ritest',lato:0,tf:15,en:8,rr:2,mg:0,sl:.5,da:540,a:780,ex:1050},X=Core.cerca(D,R,cc,fino,K,.05);assert(X.length>600);for(const x of X.slice(0,50)){assert(Math.abs(x.risk-.5*K.get(x.d).mg)<1e-6);assert.equal(x.f.spinta,null)}
assert.equal(Core.evento(D,R,U(2020,4,12),cc).st,'senza');const q=Core.conto(X,2),w=Core.conto(X,2,x=>x.risk*.1);assert(Math.abs(q.media-w.media-.1)<1e-9);
// il verso non guarda avanti: alle 11 è deciso e poi non cambia
const d=U(2020,4,12),v0=Core.verso(D,d,Core.at(d,600),K),v1=Core.verso(D,d,Core.at(d,660),K),v2=Core.verso(D,d,Infinity,K);assert.equal(v0.st,'presto');assert.equal(v1.st,v2.st);assert.equal(v1.e,v2.e);assert.equal(v1.m,0);assert(v2.chiuso&&!v1.chiuso);
assert.deepEqual([[3599.5,1],[3600,1],[3597,1],[3596.5,1],[3601,1],[3600.5,-1],[3604,-1],[3610.8,-1],[3609,-1],[3589.2,1]].map(([a,b])=>Core.tondo(a,b)),[3600,3600,3600,null,null,3600,null,3610,null,3590]);
console.log('dieci anni ok')}
// calendario del mercato vero
{const Z=s=>Date.parse(s+'Z'),G=(y,m,d)=>Date.UTC(y,m-1,d),M=s=>Core.mercato(Z(s)),iso=t=>new Date(t).toISOString().slice(0,16);
 // vigilia di Natale 2026: chiude alle 13:45 di New York, riapre domenica 27 alle 18:00, cioè a mezzanotte italiana
 let m=M('2026-12-24T18:44');assert(!m.chiuso&&m.presto);assert.equal(iso(m.chiude),'2026-12-24T18:45');
 for(const t of['2026-12-24T18:46','2026-12-25T12:00','2026-12-27T22:59']){m=M(t);assert(m.chiuso,t);assert.equal(m.n,'Natale');assert.equal(iso(m.riapre),'2026-12-27T23:00')}
 assert(!M('2026-12-27T23:01').chiuso);
 // un weekend normale riapre alle 23:00 UTC d'inverno; a marzo, con l'ora legale solo in America, un'ora prima
 m=M('2026-12-19T12:00');assert(m.chiuso&&m.n===null);assert.equal(iso(m.riapre),'2026-12-20T23:00');assert.equal(iso(M('2027-03-20T12:00').riapre),'2027-03-21T22:00');assert.equal(iso(M('2027-07-10T12:00').riapre),'2027-07-11T22:00');
 // la pausa di un'ora ogni sera non è una chiusura, il pomeriggio di festa sì
 assert(!M('2026-12-22T22:30').chiuso);m=M('2027-01-18T20:00');assert(m.chiuso);assert.equal(iso(m.riapre),'2027-01-18T23:00');
 // chiusure intere, comprese quelle spostate
 for(const[y,o,d]of[[2025,12,25],[2026,1,1],[2026,4,3],[2026,12,25],[2027,1,1],[2027,3,26],[2027,12,24],[2022,12,26],[2023,1,2]])assert(!Core.aperta(G(y,o,d)),[y,o,d].join('-'));
 for(const[y,o,d]of[[2026,12,24],[2026,12,31],[2026,12,28],[2027,12,31],[2026,11,26]])assert(Core.aperta(G(y,o,d)),[y,o,d].join('-'));
 // il 25 dicembre si nasconde come un weekend; il lunedì dopo, "ieri" è giovedì 24
 assert(Core.weekend(Z('2026-12-24T22:00'))&&!Core.weekend(Z('2026-12-24T21:59')));assert.equal(iso(Core.chiusoDa(Z('2026-12-26T12:00'))),'2026-12-24T22:00');assert.equal(iso(Core.riaperto(Z('2026-12-25T12:00'))),'2026-12-27T22:00');assert.equal(iso(Core.riaperto(Z('2025-12-25T12:00'))),'2025-12-25T22:00');
 const h=new Map();for(let t=Z('2026-12-20T00:00');t<Z('2026-12-29T00:00');t+=36e5)h.set(t,{h:10,l:5});let y=Core.prevDay(h,Z('2026-12-28T10:00'));assert.equal(y.d,G(2026,12,24));assert.equal(y.g,4);y=Core.prevDay(h,Z('2026-12-23T10:00'));assert.equal(y.g,null);
 // tempo di borsa: tra giovedì 24 e lunedì 28 passa un giorno solo
 assert.equal(Core.borsa(Z('2026-12-28T10:00'))-Core.borsa(Z('2026-12-24T10:00')),864e5);assert.equal(Core.borsa(Z('2026-12-23T10:00'))-Core.borsa(Z('2026-12-16T10:00')),5*864e5);
 console.log('calendario ok')}
// il legame con gli altri mercati: torna i coefficienti veri e una quota spiegata onesta
{let h=7;const r=()=>{h=Math.imul(h^h>>>15,2246822507)+0x9e3779b9|0;return((h>>>0)/4294967296-.5)*2},G=[...Array(22)].map(()=>{const x=[...Array(88)].map(()=>[r(),r()]);return{x,y:x.map(([a,b])=>.6*a-1.1*b+r()*.8)}}),q=Core.legami(G);
  assert(Math.abs(q.b[0]-.6)<.05&&Math.abs(q.b[1]+1.1)<.06,q.b);assert(q.r2>.6&&q.r2<.8,q.r2);
  const z=Core.legami(G.map(g=>({x:g.x,y:g.y.map(()=>r())})));assert(z.r2<.02,z.r2);assert.equal(Core.legami(G.slice(0,5)),null);
  assert(Core.correla([...Array(50)].map((_,i)=>[i,-2*i]))<-.999);assert.equal(Core.correla([[1,2]]),null);console.log('legami ok')}

// volume profile dalle candele di uno storico: il volume si conserva, sta tra minimo e massimo, il POC cade dove si è scambiato di più
{ const D = Core.anno(0, 864e5); Core.metti5(D, [0, 100, 102, 100, 101, 30, 20]); Core.metti5(D, [3e5, 101, 101.05, 101, 101, 50, 10]); Core.metti5(D, [6e5, 101, 130, 101, 130, 7, 7]);
  const P = Core.profileD(D, 0, 6e5, 10); let t = 0, b = 0; for (const [s, q] of P.values()) { t += s + q; b += q; }
  assert.ok(Math.abs(t - 80) < 1e-6 && Math.abs(b - 30) < 1e-6); assert.deepEqual([Math.min(...P.keys()), Math.max(...P.keys()), Core.value(P).poc], [100, 102, 101]);
  assert.equal(Core.profileD(D, 9e5, 12e5, 10).size, 0); console.log('volume profile ok'); }
// storico al minuto: stesso formato, passo diverso; le candele M15 rifatte dai minuti tornano con il file M15
{ const z = f => { const u = require('zlib').gunzipSync(fs.readFileSync(require('path').join(__dirname, '../storia', f))); return Core.leggiStoria(u.buffer.slice(u.byteOffset, u.byteOffset + u.length)); };
  const m = z('m1/2024-03.bin.gz'), q = z('oro-m15.bin.gz'), a = Date.UTC(2024, 2, 1), b = Date.UTC(2024, 3, 1), L = Core.group(Core.candele(m, a, b), 15), Q = Core.candele(q, a, b);
  assert.equal(m.w, 6e4); assert.equal(L.length, Q.length); assert.ok(L.every((k, i) => k[0] === Q[i][0] && [1, 2, 3, 4].every(j => Math.abs(k[j] - Q[i][j]) < .011)));
  assert.ok(Q.every(k => k[6] === k[5] / 2)); console.log('storico ok'); }
// le abitudini dell'oro: stessi numeri del conto fatto a parte in Python sullo storico fino al 10 dicembre 2025
{ const u = require('zlib').gunzipSync(fs.readFileSync(require('path').join(__dirname, '../storia/oro-m15.bin.gz'))), D = Core.leggiStoria(u.buffer.slice(u.byteOffset, u.byteOffset + u.length));
  const x = Core.riassunto(Core.abitudini(D, { aS: 60, aE: 540, lE: 780 }, 0, Date.UTC(2025, 11, 10))), v = (a, b, t = .0011) => assert.ok(Math.abs(a - b) < t, a + ' ' + b);
  assert.equal(x.n, 3399); v(x.londra.su, .369); v(x.londra.giu, .359); v(x.londra.due, .055); v(x.londra.no, .218); v(x.notte.stretta.p, .93); v(x.notte.larga.p, .597);
  v(x.ore[15], .39); v(x.ore[16], .372); v(x.est[15] + x.est[16] + x.est[17], .266); assert.deepEqual([x.mesi[0].su, x.mesi[0].n], [10, 13]); v(x.mesi[0].m, .0307, 1e-4);
  assert.equal(Core.riassunto([]).n, 0); console.log('abitudini ok'); }
// indicatori: libro vicino al prezzo, archivio di Binance, assorbimento e delta cumulativo
{ const hc = 400, v = new Uint16Array(2 * hc + 1), c = { p: 3650.04, c0: 36500, v }; v[hc] = 999; v[hc - 1] = 30; v[hc - 73] = 20; v[hc - 74] = 500; v[hc + 5] = 70; v[hc + 74] = 500;
  assert.deepEqual(Core.vicino(c, hc, .002), [5, 7]);   // la riga del prezzo e quelle oltre 7.3 $ restano fuori
  const x = 'timestamp,percentage,depth,notional\n2026-12-22 00:00:02,-1.00,9,1\n2026-12-22 00:00:02,-0.20,100.5,1\n2026-12-22 00:00:02,0.20,80,1\n2026-12-22 00:00:30,-0.20,99.5,1\n2026-12-22 00:00:30,0.20,120,1\n2026-12-22 23:59:30,-0.20,7,1\n2026-12-22 23:59:30,0.20,8,1\n', L = Core.libroG(x);
  assert.deepEqual([L[0], L[1], L[2], L[2878], L[2879]], [100, 100, 0, 7, 8]);
  // candele con delta 10 e movimento 2; poi una spinta di 40 con il prezzo fermo, una di 40 che muove il prezzo, una di vendite assorbite
  const A = []; for (let i = 0; i < 60; i++) A.push([i * 9e5, 100, 103, 99, i % 2 ? 102 : 98, 100, i % 2 ? 55 : 45]);
  const T = Core.solito(A, 60, 40), k = (o, c, b) => [0, o, 0, 0, c, 100, b]; assert.deepEqual([T.d, T.r, T.n], [10, 2, 40]);
  assert.deepEqual([Core.fermata(k(100, 100.2, 70), T), Core.fermata(k(100, 101, 70), T), Core.fermata(k(100, 99, 70), T), Core.fermata(k(100, 100, 30), T), Core.fermata(k(100, 100, 64), T)], [1, 0, 1, -1, 0]);
  assert.equal(Core.solito(A, 10, 40), null); assert.equal(Core.fermata([0, 1, 1, 1, 1, 9, 9, 1], T), 0);
  const D = 96 * 9e5, C = []; for (let i = 0; i < 200; i++) C.push([i * 9e5, 1, 1, 1, 1, 10, 6]);   // +2 a candela, riparte a mezzanotte
  const g = t => Math.floor(t / D) * D, P = Core.cumula(C, 90, 199, g, s => s + D); assert.deepEqual([P[0], P[5], P[6], P[7], P[109]], [[182, false], [192, false], [2, true], [4, false], [16, false]]);
  C[100][7] = 1; assert.equal(Core.cumula(C, 90, 110, g, s => s + D)[10], null); console.log('indicatori ok'); }
// bolle: gli scambi dello stesso lato entro 150 ms contano come uno solo, anche se il testo arriva a pezzi
{ const t = Date.UTC(2026, 11, 22), r = (p, q, d, s) => `1,${p},${q},1,1,${t + d},${s}`;
  const x = ['agg_trade_id,price,quantity,first_trade_id,last_trade_id,transact_time,is_buyer_maker', r(100, 30, 0, 'true'), r(99.5, 30, 100, 'true'), r(101, 60, 110, 'false'), r(99, 40, 250, 'true'), r(99, 45, 401, 'true'), r(98, 50, 900, 'True')].join('\n');
  for (const n of [7, 61, 5000]) { const A = Core.aggressioni(50); for (let i = 0; i < x.length; i += n) A.leggi(x.slice(i, i + n)); const L = A.fine();
    assert.deepEqual(L.map(b => [b.t - t, b.q, b.sell, b.lo, b.hi]), [[0, 100, true, 99, 100], [110, 60, false, 101, 101], [900, 50, true, 98, 98]]); assert.ok(Math.abs(L[0].p - 99.45) < 1e-9); }
  // le due più grosse di ogni candela, niente dopo l'istante del replay
  const C = [[0], [100], [200], [400]], b = (t, q) => ({ t, q }), L = [b(5, 60), b(50, 90), b(99, 70), b(100, 40), b(150, 55), b(250, 80), b(299, 81), b(320, 500), b(410, 99)];
  assert.deepEqual(Core.perCandela(C, 0, 3, 100, [L], 50, 2, 1e9).map(e => e.q).sort((a, b) => a - b), [55, 70, 80, 81, 90, 99]);
  assert.deepEqual(Core.perCandela(C, 1, 3, 100, [L], 50, 2, 260).map(e => e.q).sort((a, b) => a - b), [55, 80]); console.log('bolle ok'); }
// posizioni aperte e quota long: righe in disordine, colonne cercate per nome, buchi a zero
{ const d = Date.UTC(2026, 11, 22), x = 'create_time,symbol,sum_open_interest,sum_open_interest_value,count_toptrader_long_short_ratio,sum_toptrader_long_short_ratio,count_long_short_ratio,sum_taker_long_short_vol_ratio\n2026-12-22 23:55:00,X,120,1,9,3,1,9\n2026-12-22 00:00:00,X,100.5,1,9,1,4,9\n2026-12-22 00:05:01,X,101,1,9,,0.25,9\r\n2026-12-23 00:00:00,X,999,1,9,1,1,9\n';
  const S = Core.metriche(x, d); assert.equal(S.length, 864); assert.deepEqual([...S.slice(0, 7)].map(v => +v.toFixed(3)), [100.5, .8, .5, 101, .2, 0, 0]); assert.deepEqual([...S.slice(861)].map(v => +v.toFixed(3)), [120, .5, .75]);
  assert.equal(Core.lowerO1([[1, 0], [5, 0], [9, 0]], 6), 2); console.log('posizioni ok'); }
