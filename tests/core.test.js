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
console.log('core ok');
