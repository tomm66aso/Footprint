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
console.log('core ok');
