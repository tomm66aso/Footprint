/* ---- la giornata intera in un grafico solo: quello che è successo a sinistra, quello che manca a destra ---- */
const VOLTE=p=>`${pcP(p).replace('%','')} volte su 100`;
// dati USA di oggi, uno per orario, con quello che pesa di più davanti
const datiOggi=(a,z)=>groups(a,z).map(g=>{const L=[...g.L].sort((p,q)=>(ampU(q.s)||0)-(ampU(p.s)||0)||q.k-p.k);const A=L.slice(1).filter(e=>e.k===2).map(e=>e.s);return{t:g.t,k:g.k,L,s:L[0].s,n:nomeU(L[0])+(A.length?' e '+A[0]:''),am:ampU(L[0].s)}});
const apreNY=d=>Core.ny(d,570),chiudeG=()=>{const m=Core.mercato(now());return m.presto?m.chiude:Core.at(oggiG(),1380)};
// i livelli che contano oggi, dal più alto. La probabilità è quella di arrivarci prima della chiusura
function livelliO(){const L=[];if(LEV?.y){const n=ieriN(LEV.y,1),q=n==='Ieri'?'di ieri':`di ${n.toLowerCase()}`;L.push({p:LEV.y.hi,n:`Massimo ${q}`,b:`Max ${q}`,e:1},{p:LEV.y.lo,n:`Minimo ${q}`,b:`Min ${q}`,e:-1})}
  if(SES?.hi&&SES.phase!=='weekend'&&now()>=Core.at(oggiG(),cfg().aE))L.push({p:SES.hi,n:'Massimo dell\'Asia',b:'Max dell\'Asia',e:1},{p:SES.lo,n:'Minimo dell\'Asia',b:'Min dell\'Asia',e:-1});
  // se oggi è già stato superato la probabilità è quella di tornarci
  const q=PB.q,z=chiudeG(),o=A5.vivo?Core.giornata(D5,oggiG()):null,ap=Core.at(oggiG(),cfg().aE),f=/Asia/.test(L.at(-1)?.n||'')&&A5.vivo&&now()>ap+P5?Core.fascia(D5,ap,now()):null;for(const l of L){l.q=q?.st&&last!==null&&z>q.t+15*MIN&&Math.abs(l.p-last)>=giornoT()*.02?q.st.tocca(l.p-last,z):null;const g=/Asia/.test(l.n)?f:o;l.v=g&&(l.e>0?g.h>=l.p:g.l<=l.p)?'ci torna':'ci arriva'}return L.sort((a,b)=>b.p-a.p)}
function boxO(v,diario){const d=oggiG(),B=[];for(const t of diario||AP?trOggi():[])B.push({t:t.f,z:t.t,e:t.e,s:t.s,o:t.g,p:t.p,sd:t.sd});if(AP)B.push({t:AP.f,e:AP.e,s:AP.s,o:AP.g,sd:AP.sd,ap:1});if(diario){if(!B.length)for(const q of SV)if(q.x.st==='scattato'){const y=q.y;B.push({t:q.x.fine,z:Math.min(now(),y.st?y.tS+P5:y.tO!==null?y.tO+P5:Core.at(d,q.r.ex)),e:q.x.e,s:q.x.stop,o:q.x.ob,sd:q.x.sd})}return B}
  if(FS.form)B.push({t:now(),e:FS.form.e,s:FS.form.s,o:FS.form.g,sd:FS.form.sd});else if(!AP&&v&&v.x.st==='scattato'&&!v.finito&&!v.via)B.push({t:v.x.fine,e:v.x.e,s:v.x.stop,o:v.x.ob,sd:v.x.sd});return B}
// a mercato chiuso si rivede l'ultima giornata vera, senza niente davanti
const ultimaG=()=>{let d=Core.localDay(now());for(let i=0;i<12;i++,d-=864e5)if(Core.aperta(d)&&Core.at(d,-60)<now())return d;return oggiG()};
function giornoO(c,{v=null,diario=false,filo=[]}={}){const T=telaF(c);if(!T)return;const chiuso=Core.weekend(now());if(chiuso){diario=true;filo=[]}const{g,W,H}=T,d=chiuso?ultimaG():oggiG(),w=9e5,str=W<560;if(!A5.vivo&&!mins.size)return vuoto(g,W,H,annoT()||'Carico…');
  const zz=now(),a=Core.at(d,-60),z=chiuso?Core.at(d,1380):diario?Math.min(Core.at(d,1380),Math.max(a+48*w,Math.ceil(zz/w)*w+4*w)):Core.at(d,1380),N=Math.round((z-a)/w),V=[];for(let t=a;t<Math.min(z,zz);t+=w)V.push(A5.vivo?Core.fascia(D5,t,t+w):Core.bar(mins,t,15));
  if(!V.some(Boolean))return vuoto(g,W,H,Core.weekend(zz)?'Il mercato dell\'oro è chiuso.':hist==='err'?'Binance non manda le candele a questa connessione.':'Aspetto le prime candele');
  const B=chiuso?[]:boxO(v,diario),L=chiuso?[]:livelliO(),AS=chiuso?A5.vivo&&Core.fascia(D5,Core.at(d,cfg().aS),Core.at(d,cfg().aE)):SES?.hi?{h:SES.hi,l:SES.lo}:null,F0=diario?[]:datiOggi(zz,z).filter(e=>e.am&&(e.k===2||e.am>giornoT()*.2));let hi=-Infinity,lo=Infinity;for(const b of V)if(b){hi=Math.max(hi,b.h);lo=Math.min(lo,b.l)}for(const b of B){hi=Math.max(hi,b.s,b.o);lo=Math.min(lo,b.s,b.o)}
  const rg=Math.max(hi-lo,giornoT()*.12);for(const e of F0.slice(0,2))if(last!==null){hi=Math.max(hi,Math.min(last+e.am/2,hi+rg*.5));lo=Math.min(lo,Math.max(last-e.am/2,lo-rg*.5))}for(const{p}of L){if(p>hi&&p<hi+rg*.6)hi=p;if(p<lo&&p>lo-rg*.6)lo=p}
  const ax=str?50:62,pw=W-ax,top=str?24:26,bot=H-24,cw=pw/N,pd=(hi-lo)*.06;hi+=pd+(hi-lo)*16/(bot-top);lo-=pd+(hi-lo)*14/(bot-top);const X=i=>i*cw,XT=t=>(t-a)/w*cw,Y=p=>top+(bot-top)*(1-(p-lo)/(hi-lo)),xn=Math.min(pw,XT(zz)),m=cfg(),f13=`600 ${str?12:13}px ${F}`,f12=`${str?12:13}px ${F}`;
  // notte asiatica, e lo sfondo di quello che deve ancora venire
  const x0=XT(Core.at(d,m.aS)),x1=Math.min(xn,XT(Core.at(d,m.aE)));if(AS&&x1>x0){g.fillStyle=ia(.06);g.fillRect(x0,Y(AS.h),x1-x0,Y(AS.l)-Y(AS.h));g.font=f12;g.fillStyle=C.mute;g.textAlign='left';if(x1-x0>46&&Y(AS.l)-Y(AS.h)>40)g.fillText('Asia',x0+6,Y(AS.h)+11)}
  if(chiuso){g.font=f13;g.fillStyle=C.ink;g.textAlign='left';const n=new Date(d).toLocaleDateString('it-IT',{timeZone:'UTC',weekday:'long',day:'numeric',month:'long'});g.fillText(`${n[0].toUpperCase()+n.slice(1)}, l'ultima giornata aperta`,2,12)}
  if(!diario&&xn<pw-2){g.fillStyle=ia(.028);g.fillRect(xn,top-10,pw-xn,bot-top+10)}
  // scala dei prezzi
  const st=[1,2,5,10,20,50,100].find(k=>k/(hi-lo)*(bot-top)>=(str?40:52))||200;g.font=f12;g.textAlign='left';for(let p=Math.ceil((lo+shift())/st)*st;p<hi+shift();p+=st){const y=Y(p-shift());if(y<top||y>bot-6)continue;g.fillStyle=ia(.05);g.fillRect(0,Math.round(y),pw,1);if(last!==null&&Math.abs(y-Y(last))<17)continue;g.fillStyle=C.mute;g.fillText(String(p),pw+7,y+.5)}
  // livelli: il nome sta dove c'è spazio, con distanza e probabilità
  const largo=pw-xn>150&&!diario,ux=largo?pw-4:pw-4,mx=largo?pw-xn-12:pw*.62,US=[];
  // i nomi dei massimi si mettono dall'alto, quelli dei minimi dal basso: così non si scambiano
  for(const l of[...L.filter(l=>l.e>0),...L.filter(l=>l.e<0).reverse()]){const y=Y(l.p);if(y<top-6||y>bot+2)continue;g.fillStyle=C.linea;g.fillRect(/Asia/.test(l.n)?Math.max(0,x0):0,Math.round(y),pw-(/Asia/.test(l.n)?Math.max(0,x0):0),1);
    const k=dollS(l.p-last),q=l.q,O=[[l.n,` ${px(l.p,1)}, ${k}${q===null?'':`, ${l.v} ${VOLTE(q)}`}`],[l.n,` ${k}${q===null?'':`, ${l.v} ${VOLTE(q)}`}`],[l.b,` ${k}${q===null?'':`, ${pcP(q)}`}`],[l.b,q===null?'':` ${pcP(q)}`],[l.b,'']];if(diario)O.splice(0,4,[l.n,` ${px(l.p,1)}`]);
    let s=O.at(-1);for(const o of O){g.font=f13;const u=g.measureText(o[0]).width;g.font=f12;if(u+g.measureText(o[1]).width<=mx){s=o;break}}
    let ty=y+(l.e>0?-9:11);if(US.some(u=>Math.abs(u-ty)<15))ty=y+(l.e>0?11:-9);if(US.some(u=>Math.abs(u-ty)<15))continue;US.push(ty);l.y=ty;l.t=s}
  for(const b of B){const u=Math.max(0,XT(b.t)),k=Math.min(pw,b.z?Math.max(u+cw,XT(b.z)):Math.max(u+cw*8,xn+cw*3));boxG(g,u,k,Y,b.e,b.s,b.o,'','');b.x=[u,k]}
  candeleG(g,V,X,Y,cw);
  for(const b of B)if(b.p){g.strokeStyle=C.mio;g.lineWidth=2.5;g.beginPath();g.moveTo(XT(b.t),Y(b.e));g.lineTo(XT(b.z),Y(b.p));g.stroke();for(const[x,y,q]of[[XT(b.t),Y(b.e),0],[XT(b.z),Y(b.p),1]]){g.beginPath();g.arc(x,y,5,0,7);g.fillStyle=q?C.mio:C.fondo;g.fill();g.stroke()}}
  // stop e obiettivo: i numeri vanno sopra le candele, verso lo spazio libero
  const eti=()=>{if(B.length!==1)return;const b=B[0],sx=b.x[1]<pw*.5||!diario;g.font=f13;g.textAlign=sx?'left':'right';for(const[p,n]of[[b.o,'Obiettivo'],[b.s,'Stop']])contorno(g,str?px(p,1):`${n} ${px(p,1)}`,sx?Math.max(b.x[0],Math.min(pw-(str?52:118),!diario&&b.x[0]<xn?xn:b.x[0]))+7:b.x[1]-5,Y(p)+((p-b.e)>0?-10:11),C.ink);g.textAlign='left'};
  // quello che è successo: un cerchio sotto la candela
  const CE=[];for(const e of filo){if(e.fut||e.k==='s')continue;const i=Math.floor((e.t-a)/w),b=V[i];if(!b)continue;const x=X(i)+cw/2;let y=Math.min(bot-7,Y(b.l)+12);while(CE.some(q=>Math.hypot(q[0]-x,q[1]-y)<13)&&y<bot-7)y+=6;CE.push([x,y]);g.beginPath();g.arc(x,y,str?4.5:5.5,0,7);g.fillStyle=C.fondo;g.fill();g.strokeStyle=C.mio;g.lineWidth=2;g.stroke()}
  // adesso
  if(!diario){g.fillStyle=C.ink;g.fillRect(Math.round(xn)-.75,top-12,1.5,bot-top+12);g.font=f13;const ds=pw-xn>64;g.textAlign=ds?'left':'right';contorno(g,'Adesso',xn+(ds?7:-7),top-5,C.ink);g.textAlign='left'}
  // quello che deve venire: quanto muove di solito
  if(last!==null){let ul=-1e9;F0.forEach(e=>{const x=XT(e.t),h=e.am/2,l=str?10:18,y0=Math.max(top,Y(last+h)),y1=Math.min(bot,Y(last-h));g.fillStyle=`rgba(${C.mioA},.2)`;g.strokeStyle=C.mio;g.lineWidth=1.2;g.beginPath();g.roundRect(x-l/2,y0,l,y1-y0,4);g.fill();g.stroke();if(str||x-ul<130)return;ul=x;const dx=x+l/2+8,ds=pw-dx>118;g.textAlign=ds?'left':'right';const tx=ds?dx:x-l/2-8;let ty=(y0+y1)/2-8;for(let k=0;k<6&&US.some(u=>u>ty-13&&u<ty+30);k++)ty+=k%2?-(k+1)*16:(k+1)*16;ty=Math.max(top+10,Math.min(bot-26,ty));g.font=f13;contorno(g,`${e.n.split(',')[0]}, ${hm(e.t)}`,tx,ty,C.ink);g.font=f12;contorno(g,`${e.am.toFixed(0)} $ in un quarto d'ora`,tx,ty+17,C.mute);g.textAlign='left'})}
  for(const l of L){if(!l.t)continue;g.font=f12;g.textAlign='right';const u=g.measureText(l.t[1]).width;contorno(g,l.t[1],ux,l.y,C.mute);g.font=f13;contorno(g,l.t[0],ux-u,l.y,C.ink)}
  eti();g.font=f12;g.fillStyle=C.mute;g.textAlign='center';for(let t=Math.ceil(a/36e5)*36e5;t<z;t+=36e5){const h=Math.floor((t+Core.off(t))/36e5)%24,x=XT(t);if(h%(str?4:N*cw>760?2:3)||x<16||x>pw-14)continue;g.fillText(String(h).padStart(2,'0')+':00',x,H-9)}
  if(last!==null){const y=Math.max(12,Math.min(bot-4,Y(last)));g.fillStyle=C.ink;g.beginPath();g.roundRect(pw+2,y-10.5,ax-3,21,4);g.fill();g.fillStyle=C.fondo;g.font=`700 ${str?12:13}px ${F}`;g.textAlign='left';g.fillText(px(last,1),pw+(str?5:8),y+.5)}}

/* il filo della giornata: ogni cosa al suo orario, con quanto si è mosso l'oro nei 15 minuti dopo */
function filo(nP=5,nF=4){const d=oggiG(),z=now(),a=Core.at(d,-60),c=cfg(),P=[],FU=[],su=x=>x>0?'massimo':'minimo',fine=chiudeG();if(Core.weekend(z)||Core.mercato(z).chiuso){const m=Core.mercato(z);if(m.riapre)FU.push({t:m.riapre,n:'Riapre il mercato',k:'s',fut:1,g:1});}
  else{const add=(t,n,k,o={})=>{if(t<=z)P.push({t,n,k,r:k==='s'||k==='t'?null:reazione(t),...o});else FU.push({t,n,k,fut:1,...o})};
    add(Core.at(d,c.aE),'Apre Londra','s');if(apreNY(d)<fine)add(apreNY(d),'Apre Wall Street','s');add(fine,fine<Core.at(d,1380)?'Chiude in anticipo':z>Core.at(d,1080)&&new Date(d).getUTCDay()===5?'Chiude la settimana':'Pausa di un\'ora','s');
    for(const e of datiOggi(a,Core.at(d,1380)))if(e.am||e.k===2)add(e.t,e.n,'d',{am:e.am,w:e.k===2?4.6:1.5,sig:e.s});
    for(const e of SES?.events||[])if(e.end<=z)add(e.t,e.kind==='assorbita'||!e.out&&e.kind==='debole'?`Supera il ${su(e.dir)} dell'Asia e rientra`:`Rompe il ${su(e.dir)} dell'Asia`,'l',{w:4});
    if(LEV?.y&&A5.vivo){let h=0,l=0;for(let t=a;t<z&&!(h&&l);t+=P5){const b=Core.fascia(D5,t,t+P5);if(!b)continue;const q=ieriN(LEV.y,1),n=q==='Ieri'?'di ieri':`di ${q.toLowerCase()}`;if(!h&&b.h>LEV.y.hi){h=1;add(t,`Supera il massimo ${n}`,'l',{w:4})}if(!l&&b.l<LEV.y.lo){l=1;add(t,`Scende sotto il minimo ${n}`,'l',{w:4})}}}
    for(const v of SV)if(v.x.st==='scattato'&&v.x.fine<=z)add(v.x.fine,`Scatta ${v.s.n}, ${dirN(v.x.sd)}`,'p',{w:5});
    for(const t of trOggi())P.push({t:t.f,n:`Il tuo ${dirN(t.sd)}, chiuso alle ${hm(t.t)}`,k:'t',w:9,R:t.r});if(AP)P.push({t:AP.f,n:`Il tuo ${dirN(AP.sd)}, aperto`,k:'t',w:9,R:Rora()});
    for(const x of NZ)if(x.t>=a&&x.t<=z)P.push({t:x.t,n:x.n,k:'n',u:x.u,r:reazione(x.t),w:2+Math.min(2,Math.abs(reazione(x.t)?.v||0)/(giornoT()*.05))-(x.g==='Petrolio'||x.g==='Geopolitica'?.6:0)+(x.g==='Oro'?.5:0)})}
  P.sort((x,y)=>(y.w||.5)-(x.w||.5)||y.t-x.t);P.length=Math.min(P.length,nP);P.sort((x,y)=>x.t-y.t);FU.sort((x,y)=>x.t-y.t);
  // se oggi non esce più niente di pesante, dice quando tocca al prossimo
  if(!FU.some(e=>e.am>giornoT()*.2)){const e=datiOggi(Math.max(z,Core.at(d,1380)),z+12*864e5).find(e=>e.k===2&&e.am);if(e)FU.push({t:e.t,n:e.n,k:'d',fut:1,am:e.am,w:3,g:1,sig:e.s})}
  while(FU.length>nF){const i=FU.findIndex(e=>e.k==='s'&&e.n!=='Apre Wall Street');FU.splice(i<0?FU.length-2:i,1)}return[...P,...FU]}
const giornoT3=t=>{const g=Core.localDay(t),o=Core.localDay(now());return g===o?hm(t):g-o>12*864e5?new Date(g).toLocaleDateString('it-IT',{timeZone:'UTC',day:'numeric',month:'short'}):`${GSETT[new Date(g).getUTCDay()].slice(0,3)} ${new Date(g).getUTCDate()}`};
function filoH(L){const riga=e=>{const v=e.k==='t'?`<b data-v="${e.R>=0?'su':'giu'}">${erre1(e.R)}</b>`:e.fut?e.am?`<b>${e.am.toFixed(0)} $</b>`:'<b></b>':e.r?`<b data-v="${Math.abs(e.r.v)<.05?'':e.r.v>0?'su':'giu'}">${dollS(e.r.v)}</b>`:'<b></b>',t=`<i></i><span>${giornoT3(e.t)}</span><em>${esc(e.n)}</em>${v}`,c=`data-k="${e.k}"${e.fut?' data-f':''}${e.w>=3&&e.fut?' data-w':''}`;
    return`<li ${c}>${e.u?`<a href="${esc(e.u)}" target="_blank" rel="noopener noreferrer">${t}</a>`:e.sig&&USA[e.sig]?`<button type="button" data-u="${esc(e.sig)}">${t}</button>`:`<div>${t}</div>`}</li>`},i=L.findIndex(e=>e.fut);
  const P=(i<0?L:L.slice(0,i)).map(riga),FU=(i<0?[]:L.slice(i)).map(riga);return[...P,`<li class="ades"><span>Adesso, ${hm(now())}</span></li>`,...FU].join('')}

/* la frase in alto: cosa sta facendo il prezzo rispetto ai livelli di oggi */
function situazione(v){const z=now(),d=oggiG(),s=SES,fe=festaT(),mk=Core.mercato(z),pie=t=>[t[0],t[1]+(fe?` <b>${fe}</b>`:'')];if(Core.weekend(z)||mk.chiuso)return chiusoT();
  if(AP)return pie([`${Mai(dirN(AP.sd))} da ${px(AP.e,1)}`,`Allo stop mancano ${Math.abs(last-AP.s).toFixed(1)} $, all'obiettivo ${Math.abs(last-AP.g).toFixed(1)} $.`]);if(last===null)return['Un momento',annoT()||'Aspetto il prezzo.'];if(hist==='err'&&!A5.vivo)return pie(['Solo il prezzo dal vivo','Binance non manda lo storico a questa connessione: qui mancano livelli, setup e probabilità.']);
  if(v&&(v.x.st==='scattato'&&!v.finito||v.x.st==='aperto'))return pie(racconta(v));
  const q=A5.vivo?Core.giornata(D5,d):null,o=datiOggi(z,chiudeG()).filter(e=>e.k===2).sort((x,y)=>(y.am||0)-(x.am||0))[0],R=q?q.h-q.l:null,g=giornoT(),dopo=`${R===null?'':`Finora ${R.toFixed(0)} $ di range, su ${g.toFixed(0)} tipici. `}${o?`${o.t-z<36e5?`Tra ${lunga(o.t-z)} esce`:'Il dato che conta oggi è'} ${o.n} ${hm(o.t)==='00:00'?'':`alle ${hm(o.t)}`}.`:'Oggi non esce più nessun dato USA pesante.'}`;
  if(!s||s.hi===null)return pie(['Si prepara la giornata',s?.phase==='pre'?`La notte asiatica parte alle ${S.aS}. ${dopo}`:dopo]);const ap=Core.at(d,cfg().aE);
  if(z<ap){const n=s.hi-s.lo,m=KG().get(d)?.ma,k=m?n/m:null;return pie([`Notte ${k===null?`da ${n.toFixed(1)} $`:`${k<.7?'stretta':k>1.35?'larga':'normale'}, ${n.toFixed(1)} $`}`,`${m?`Di solito ${m.toFixed(0)} $. `:''}Londra apre tra ${lunga(ap-z)}.${o?` ${o.n} alle ${hm(o.t)}.`:''}`])}
  const y=LEV?.y,i=y?ieriN(y,1):'',iq=i==='Ieri'?'di ieri':`di ${i.toLowerCase()}`,vic=g*.06,e=s.events||[];let t;
  // da quanto è fuori: si torna indietro finché le candele chiudono dall'altra parte
  const da=(p,u)=>{if(!A5.vivo)return'';let k=0;for(let q=slot5()-P5;q>ap;q-=P5){const b=Core.fascia(D5,q,q+P5);if(!b||(b.c-p)*u<=0)break;k++}return k>=3?` da ${lunga(k*P5)}`:''};
  if(y&&last>y.hi&&y.hi>=s.hi)t=`Sopra il massimo ${iq}${da(y.hi,1)}`;else if(y&&last<y.lo&&y.lo<=s.lo)t=`Sotto il minimo ${iq}${da(y.lo,-1)}`;else if(last>s.hi)t=`Sopra il massimo dell'Asia${da(s.hi,1)}`;else if(last<s.lo)t=`Sotto il minimo dell'Asia${da(s.lo,-1)}`;
  else{const ro=q&&(q.h>s.hi+.05||q.l<s.lo-.05),l=s.hi-last<vic&&s.hi-last<last-s.lo?1:last-s.lo<vic?-1:0;t=ro?`Rientrato nel range dell'Asia${l?`, ma resta sul ${l>0?'massimo':'minimo'}`:''}`:l?`Vicino al ${l>0?'massimo':'minimo'} dell'Asia`:'Dentro il range dell\'Asia'}
  return pie([t,dopo])}
