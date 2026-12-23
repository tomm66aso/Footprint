/* ---- pezzi di disegno comuni ai grafici della dashboard e dei setup ---- */
function telaF(c){const W=c.clientWidth,H=c.clientHeight,d=Math.min(3,devicePixelRatio||1);if(!W||!H)return null;if(c.width!==Math.round(W*d)||c.height!==Math.round(H*d)){c.width=Math.round(W*d);c.height=Math.round(H*d)}const g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,W,H);g.textBaseline='middle';return{g,W,H}}
function candeleG(g,V,X,Y,cw){V.forEach((k,i)=>{if(!k)return;const x=X(i)+cw/2,w=Math.max(1,cw*.66),u=k.c>=k.o,y=Y(Math.max(k.o,k.c));g.fillStyle=u?C.buy:C.sell;g.fillRect(x-.65,Y(k.h),1.3,Math.max(1,Y(k.l)-Y(k.h)));g.fillRect(x-w/2,y,w,Math.max(1.3,Y(Math.min(k.o,k.c))-y))})}
// livelli: riga sottile e nome sopra se è un massimo, sotto se è un minimo; i nomi vicini si spostano
function livelliG(g,Y,pw,top,bot,L){const P=[];g.font=`600 12.5px ${F}`;g.textAlign='left';for(const[p,n,q]of L){const y=Y(p);if(y<top-4||y>bot+2)continue;g.fillStyle=C.linea;g.fillRect(0,Math.round(y),pw,1);let t=y+(/min/.test(n)?10:-9);if(P.some(v=>Math.abs(v-t)<14))t=y+(/min/.test(n)?-9:10);if(P.some(v=>Math.abs(v-t)<14))continue;P.push(t);contorno(g,q?`${n} ${q}`:n,2,t,C.ink)}}
const contorno=(g,t,x,y,f)=>{g.lineWidth=4;g.lineJoin='round';g.strokeStyle=C.fondo;g.strokeText(t,x,y);g.fillStyle=f;g.fillText(t,x,y)};
// stop e obiettivo di un trade
function boxG(g,x0,x1,Y,e,s,o,no,ns='Stop'){const w=x1-x0;g.fillStyle=`rgba(${C.sellA},.22)`;g.fillRect(x0,Math.min(Y(s),Y(e)),w,Math.abs(Y(s)-Y(e)));g.fillStyle=`rgba(${C.mioA},.2)`;g.fillRect(x0,Math.min(Y(o),Y(e)),w,Math.abs(Y(o)-Y(e)));g.fillStyle=C.mio;g.fillRect(x0,Y(o)-1,w,2);
  g.font=`600 12.5px ${F}`;g.textAlign='right';contorno(g,ns,x1-6,Y(s)+(s>e?-9:10),C.ink);contorno(g,no,x1-6,Y(o)+(o>e?-10:11),C.ink);g.textAlign='left'}
