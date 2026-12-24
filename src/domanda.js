/* ---- domande scritte a parole: dalla frase alle condizioni, dalle condizioni ai casi passati ----
   Do.leggi(testo)      -> {q: condizioni, C: pezzi riconosciuti [{a,z,n}], no: parole non capite}
   Do.giorni(D,c,K,z)   -> le giornate di uno storico, con i prezzi ogni quarto d'ora
   Do.cerca(q,G,...)    -> i casi: da quando la situazione si verifica fino all'ora di uscita
   Do.conto(L,q)        -> quante volte sale, media, confronto con un giorno qualunque
   Misure in centesimi di una giornata tipica di allora, così gli anni si possono sommare. */
const Do=(()=>{
  const{MIN,DAY}=Core,Q=15*MIN,ACC={'à':'a','á':'a','è':'e','é':'e','ì':'i','í':'i','ò':'o','ó':'o','ù':'u','ú':'u','’':"'",'‘':"'",'`':"'",'´':"'",'“':'"','”':'"','−':'-','–':'-'};
  const piana=t=>[...String(t).toLowerCase()].map(c=>ACC[c]??(c.length===1?c:' ')).join('');
  const NUM={un:1,una:1,uno:1,due:2,tre:3,quattro:4,cinque:5,sei:6,sette:7,otto:8,dieci:10},nu=s=>NUM[s]??parseFloat(String(s).replace(',','.')),NUMR='(\\d+|un|una|uno|due|tre|quattro|cinque|sei|sette|otto|dieci)';
  const H="(\\d{1,2})(?:[:.](\\d{2}))?(?!\\d)",ore=(h,m)=>{const v=+h*60+(+m||0);return v<1440&&+(m||0)<60?v:null},hh=m=>`${String(Math.floor(m/60)).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`;
  const LIV={asia:/(?:dell'|l'|nell'|dall'|della |la |dalla )?\s*(?:\basia\b|asiatic\w+|\bnotte\b|notturn\w+|overnight)/,ieri:/(?:di |da )?\bieri\b|(?:del |il )?(?:giorno|giornata) (?:prima|precedente)/,sett:/(?:della |la )?settimana (?:scorsa|precedente|prima)|settimanal\w+/,ora1:/(?:della |la )?prima ora(?: di londra)?/};
  const NL={asia:['il massimo dell\'Asia','il minimo dell\'Asia','il range dell\'Asia'],ieri:['il massimo di ieri','il minimo di ieri','il range di ieri'],sett:['il massimo della settimana scorsa','il minimo della settimana scorsa','il range della settimana scorsa'],ora1:['il massimo della prima ora','il minimo della prima ora','il range della prima ora']},nl=(l,x)=>NL[l][x>0?0:x<0?1:2];
  const DATI=[['ISM servizi',/ism (?:dei )?servizi/],['ISM',/\bism\b(?: manifattur\w+)?/],['ADP',/\badp\b/],['PCE',/(?:inflazione )?\bpce\b/],['PPI',/\bppi\b|prezzi alla produzione/],['CPI',/\bcpi\b|inflazione/],['NFP',/\bnfp\b|non-? ?farm(?: payrolls?)?|payrolls?|occupazione/],['Fed',/\bfed\b|\bfomc\b|federal reserve/],['PIL',/\bpil\b|\bgdp\b/],['Vendite',/vendite al dettaglio|retail sales/],['Sussidi',/sussidi(?: di disoccupazione)?|jobless claims|\bclaims\b/],['JOLTS',/\bjolts\b|posti vacanti/],['Durevoli',/beni durevoli/],['Michigan',/michigan/]];
  const ND={NFP:'occupazione USA',CPI:'inflazione USA',PCE:'PCE',PPI:'prezzi alla produzione',Fed:'Fed',ISM:'ISM manifattura','ISM servizi':'ISM servizi',ADP:'ADP',PIL:'PIL USA',Vendite:'vendite al dettaglio',Sussidi:'sussidi',JOLTS:'JOLTS',Durevoli:'beni durevoli',Michigan:'fiducia Michigan'};
  const GG=[['lunedi',1],['martedi',2],['mercoledi',3],['giovedi',4],['venerdi',5]],GN=['','Lunedì','Martedì','Mercoledì','Giovedì','Venerdì'],MM=['gennaio','febbraio','marzo','aprile','maggio','giugno','luglio','agosto','settembre','ottobre','novembre','dicembre'];
  const SUG='(rialz\\w+|ribass\\w+|salit\\w|sces\\w|positiv\\w|negativ\\w|verd[ei]|ross[aei]|su|giu|sale|scende|sal\\w+a|scendeva)',verso=s=>/^(rialz|salit|sal|positiv|verd|su$)/.test(s)?1:-1,VN=v=>v>0?'in rialzo':'in ribasso';
  const VUOTE=new Set("a ad ai al alla alle allo agli all anche ancora che chi ci col come con cosa cui da dai dal dalla dalle dallo del della delle dei degli dell di dopo e ed era essere fa fare ha hanno i il in invece l la le lo ma mi momento nei nel nella nelle nell non o oppure ora per piu poi pero prima qual quale quando quante quanto quel quella quelle quelli questa questo se sempre si sia solo solito sono sta stata stato stesso su sua suo tra fra un una uno va vista volta volte è e' gia molto media giorno giorni giornata giornate caso casi oggi adesso succede successo oro prezzo gold xau xauusd mercato situazione candela sessione range fine inizio probabilita possibilita quindi allora fino entro verso circa era erano viene vengono stamattina entrambi dato dati usa giu sale scende salito sceso finisce finita finito andata andato chiude continua prosegue comportamento comporta reagisce statistica statistiche percentuale spesso capita tipico movimento".split(' '));

  function leggi(testo){
    const t0=String(testo),t=piana(t0);let m=t;const q={},C=[],no=[];
    const copri=(a,z)=>{m=m.slice(0,a)+'\u0001'.repeat(z-a)+m.slice(z)};
    const negato=a=>/\b(?:non|senza|mai)\s+(?:(?:ha|e|si|viene)\s+)?$/.exec(t.slice(0,a));
    // cerca un modo di dire: f riceve il pezzo trovato e restituisce il nome della condizione, oppure null
    const prendi=(re,f,tutti=false)=>{const r=new RegExp(re.source,'g');let x;while((x=r.exec(m))){if(!x[0]){r.lastIndex++;continue}const s=x[0].length-x[0].trimStart().length,a=x.index+s,z=x.index+x[0].trimEnd().length,g=negato(a);
      if(g){no.push(t0.slice(a-g[0].length,z).trim());copri(a-g[0].length,z);continue}const n=f(x,a,z);if(n===null)continue;copri(a,z);if(n)C.push({a,z,n});if(!tutti)return true}return false};
    const zitto=re=>{const r=new RegExp(re.source,'g');let x;while((x=r.exec(m))){if(!x[0]){r.lastIndex++;continue}copri(x.index,x.index+x[0].length)}};
    // la domanda vera e propria non è una condizione
    zitto(/\b(?:quante volte|quanto spesso|che probabilita c'e che|probabilita che)\s+(?:poi\s+)?(?:l'oro |il prezzo )?(?:sale|scende|continua|prosegue|torna indietro|chiude (?:in rialzo|in ribasso|su|giu|positivo|negativo)|e salito|e sceso)\b/);
    zitto(/\b(?:sale o scende|scende o sale|su o giu|continua o torna indietro|continua o no|sale o no|rialzo o ribasso)\b/);zitto(/\b(?:poi |allora |l'oro |il prezzo )?(?:sale|scende|continua|prosegue|risale|torna indietro)\s*\?/);
    // orari
    const fine=v=>{if(v===null||q.fine!==undefined||q.dur)return null;q.fine=v;return`Fino alle ${hh(v)}`};
    prendi(new RegExp(`\\b(?:tra|fra) (?:le|l'|la)\\s?${H} e (?:le|l'|la)\\s?${H}`),x=>{const a=ore(x[1],x[2]),z=ore(x[3],x[4]);if(a===null||z===null||a>=z)return null;q.da=a;q.a=z;return`Tra le ${hh(a)} e le ${hh(z)}`});
    prendi(new RegExp(`\\bdalle\\s${H} (?:fino )?alle\\s${H}`),x=>{const a=ore(x[1],x[2]),z=ore(x[3],x[4]);if(a===null||z===null||a>=z||q.da!==undefined)return null;q.da=a;q.a=z;return`Tra le ${hh(a)} e le ${hh(z)}`});
    prendi(new RegExp(`\\bfino (?:alle|all'|a)\\s?${H}`),x=>fine(ore(x[1],x[2])));prendi(/\b(?:fino )?a (?:fine giornata|fine giorno|fine seduta)\b/,()=>{if(q.fine!==undefined)return null;q.fine=1320;return'Fino alle 22:00'});
    prendi(new RegExp(`\\b(?:nelle|per le|nelle prossime|le) ${NUMR} ore (?:dopo|successive|seguenti)|\\b(?:dopo|per|entro|nelle prossime) ${NUMR} or[ae]\\b|\\b${NUMR} ore dopo\\b|\\bnell'ora (?:dopo|successiva)|\\bdopo un'ora\\b`),x=>{const v=nu(x[1]||x[2]||x[3]||1);if(!(v>0&&v<=20)||q.fine!==undefined)return null;q.dur=v*60;return v===1?'Un\'ora dopo':`${v} ore dopo`});
    prendi(/\b(?:nei|dopo|per|entro) (\d+) minuti\b(?: dopo| successivi)?/,x=>{const v=Math.round(+x[1]/15)*15;if(v<15||v>1200||q.fine!==undefined||q.dur)return null;q.dur=v;return`${v} minuti dopo`});
    const oraIn=(re,k,f)=>prendi(new RegExp(`${re}\\s?${H}`),x=>{const v=ore(x[1],x[2]);if(v===null||q[k]!==undefined||q.ora!==undefined)return null;q[k]=v;return f(hh(v))});
    oraIn("\\bdopo (?:le|l')",'da',h=>`Dopo le ${h}`);oraIn("\\bprima (?:delle|dell'|della)",'a',h=>`Prima delle ${h}`);oraIn("\\bentro (?:le|l')",'entro',h=>`Entro le ${h}`);oraIn('\\bdalle','da',h=>`Dalle ${h}`);oraIn("\\b(?:alle ore|alle|all'|ore|verso le)",'ora',h=>`Alle ${h}`);
    prendi(/\b(?:a )?mezzogiorno\b/,()=>{if(q.ora!==undefined)return null;q.ora=720;return'Alle 12:00'});
    prendi(/\b(?:(?:all'|l'|dopo l')?apertura (?:di |della )?(?:wall street|new york|ny|borsa americana|usa|americana)|(?:a |di |quando apre )?(?:wall street|new york)(?: apre)?|sessione (?:americana|di new york))\b/,()=>{q.ses='ny';return'New York'});
    prendi(/\b(?:(?:all'|l'|dopo l')?apertura (?:di londra|europea)|sessione (?:di londra|europea)|(?:a |di |quando apre )?londra(?: apre)?)\b/,()=>{q.ses='londra';return'Londra'});
    prendi(/\b(?:in |di |nel |la |al )?(?:mattinata|mattina|mattino)\b/,()=>{if(q.ses||q.da!==undefined||q.ora!==undefined)return null;q.ses='mattina';return'Mattina'});prendi(/\b(?:nel |di |il )?pomeriggio\b/,()=>{if(q.ses||q.da!==undefined||q.ora!==undefined)return null;q.ses='pomeriggio';return'Pomeriggio'});
    // dati USA
    for(const[s,re]of DATI)if(prendi(new RegExp(`\\b(?:(prima|dopo) (?:di |del |della |dell'|dei |il |la |l'|i |gli |lo )?|(?:(?:nei |nel |il |i |un |in un )?giorn[oi] |venerdi )(?:di |del |della |dell'|dei |delle |con |con il |con la |con l')?)?(?:dat[oi] (?:sull'|sulla |di |del |della |dell')?)?(?:${re.source})(?: usa| americana)?(?: (sopra|sotto|migliore|peggiore|piu alt[oa]|piu bass[oa]|superiore|inferiore) (?:alle |delle |le |del |al )?(?:attes[ea]|prevision[ei]|previsto))?`),x=>{if(q.dato)return null;const e=x.at(-1),su=e?/sopra|migliore|alt|super/.test(e)?1:-1:0;q.dato={s,e:su,q:x[1]||''};return`${x[1]==='dopo'?'Dopo: ':x[1]==='prima'?'Prima di: ':'Giorno di '}${ND[s]}${su?su>0?', sopra le attese':', sotto le attese':''}`}))break;
    // la notte asiatica
    const NOT="(?:la |l'|una |con (?:la |l'|una )?)?(?:notte|nottata|asia|sessione asiatica|range (?:asiatico|dell'asia|notturno|della notte))",AGG='(strett\\w|piccol\\w|compress\\w|cort\\w|tranquill\\w|larg\\w|ampi\\w|moss\\w|volatil\\w|normal\\w)',nt=x=>{if(q.notte)return null;q.notte=/^(strett|picc|compr|cort|tranq)/.test(x[1])?'stretta':/^norm/.test(x[1])?'normale':'larga';return`Notte ${q.notte}`};
    prendi(new RegExp(`\\b${NOT} (?:e |era |e stata |molto |piuttosto |abbastanza )*${AGG}(?:(?: e| in)+ ${SUG}\\b)?`),x=>{const n=nt(x);if(n&&x[2]&&!q.nv){q.nv=verso(x[2]);return`${n} e ${VN(q.nv)}`}return n});prendi(new RegExp(`\\b${AGG} (?:la notte|l'asia|asia|notte)`),nt);
    prendi(new RegExp(`\\b${NOT} (?:e |era |e stata |chiude |ha chiuso |in )*${SUG}\\b`),x=>{if(q.nv)return null;q.nv=verso(x[1]);return`Notte ${VN(q.nv)}`});
    // cosa fa il prezzo su un livello: si guarda una frase alla volta
    const FAL=/fals[aeo] (?:rottur\w|break\w*)|fake ?out|sweep\w*|spazzat\w+|presa di liquidita/,RIE=/(?:e |poi |ma )*(?:rientr\w+|torna dentro|richiude (?:dentro|sotto|sopra)|ci ripensa|viene respint\w)/,RIT=/(?:e |poi |ma )*(?:lo |la )?(?:ri-?test\w*|torna a toccar\w+|ritorna a toccar\w+|pull ?back)/,ROT=/\bromp\w*|\brott[aeio]\b|\brottur\w*|\bbreak\w*|\bbuca\w*|\bsfond\w*|\bsuper[ao]\w*|\bchiud\w+ (?:sopra|sotto|oltre|fuori)|\besce (?:sopra|sotto|dal|da)/,TOC=/\btocc\w+|\btesta\b|\barriva (?:al|sul|a)\b|\braggiung\w+|\bprende\b/;
    const SU=/\bmassim\w+|\bmax\b|\bal rialzo\b|\brialzist\w+|\bverso l'alto\b|\bsopra\b|\bin su\b/,GIU=/\bminim\w+|\bmin\b(?!ut)|\bal ribasso\b|\bribassist\w+|\bverso il basso\b|\bsotto\b|\bin giu\b/;
    for(const f of[...t.matchAll(/[^,;.?!]+/g)]){let a=f.index,z=a+f[0].length;const s=()=>m.slice(a,z);if(q.ev)break;
      const F=FAL.exec(s()),T=RIT.exec(s()),R=ROT.exec(s()),O=TOC.exec(s());let I=RIE.exec(s());if(!F&&!T&&!R&&!O)continue;
      // "rompe il massimo, poi rientra": il ripensamento può stare nella frase dopo
      if(R&&!I&&!T&&!F){const p=/^[,;]\s*(?:e |poi |ma )*(?:rientr\w+|torna dentro|richiude (?:dentro|sotto|sopra)|ritest\w*|torna a toccar\w+)/.exec(m.slice(z));if(p){z+=p[0].length}}
      const S=s(),mod=F||(I=RIE.exec(S))?'falsa':RIT.exec(S)?'ritest':R?'rottura':'tocca',P=[F||R||O||T,mod==='falsa'?I:mod==='ritest'?RIT.exec(S):null].filter(Boolean).map(x=>[a+x.index,a+x.index+x[0].length]);
      let u=S;for(const x of[mod==='falsa'?I:null].filter(Boolean))u=u.slice(0,x.index)+' '.repeat(x[0].length)+u.slice(x.index+x[0].length);
      const A=SU.exec(u),B=GIU.exec(u);let liv='asia',L=null;for(const k of['ora1','sett','ieri','asia']){L=LIV[k].exec(u);if(L){liv=k;break}}const X=/\brange\b|\bestrem\w+/.exec(u);
      if(!A&&!B&&!L&&!X)continue;for(const x of[A,B,L,X])if(x)P.push([a+x.index,a+x.index+x[0].length]);const p=Math.min(...P.map(x=>x[0])),e=Math.max(...P.map(x=>x[1])),g=negato(p);
      if(g){no.push(t0.slice(p-g[0].length,e).trim());copri(p-g[0].length,e);continue}
      const lato=A&&!B?1:B&&!A?-1:0;q.ev={mod,liv,lato};copri(p,e);C.push({a:p,z:e,n:nomeEv(q.ev)})}
    // dove sta il prezzo
    for(let i=0;i<3;i++)prendi(new RegExp(`\\b(?:e |sta |resta |siamo |si trova |ancora |con il prezzo )*(sopra|sotto|dentro|oltre|fuori (?:da|dal|dall'))\\s*(?:il |lo |la |l'|al |alla |i |nel )?(?:(massimo|max|minimo|min)\\b)?\\s*(?:(range)\\b)?\\s*(?:(${LIV.sett.source})|(${LIV.ieri.source})|(${LIV.asia.source})|((?:l'|all'|dell')?apertura(?: di giornata| delle 23)?|il prezzo delle 23(?::00)?))?`),x=>{
      const liv=x[4]?'sett':x[5]?'ieri':x[7]?'apertura':x[6]||x[2]||x[3]?'asia':null;if(!liv)return null;const r=x[1].startsWith('fuori')?'fuori':x[1]==='dentro'?'dentro':x[1]==='sotto'?'sotto':'sopra',e=x[2]?/^ma/.test(x[2])?1:-1:r==='sotto'?-1:1;(q.pos??=[]).push({liv,r,e});
      return liv==='apertura'?`${r==='sotto'?'Sotto':'Sopra'} il prezzo delle 23:00`:r==='dentro'?`Dentro ${nl(liv,0)}`:r==='fuori'?`Fuori da${nl(liv,0).slice(1)}`.replace('dal range','dal range'):`${r==='sotto'?'Sotto':'Sopra'} ${nl(liv,e)}`});
    // i giorni prima
    prendi(new RegExp(`\\b(?:dopo |con )?(?:gli ultimi )?${NUMR} (?:giorni|giornate|sedute|candele)(?: di fila| consecutiv\\w| di seguito)?(?: tutt[ei])?(?: in| di)? ${SUG}\\b(?: di fila| consecutiv\\w| di seguito)?`),x=>{const n=nu(x[1]);if(!(n>1&&n<8)||q.serie)return null;q.serie={n,u:verso(x[2])};return`${n} giorni di fila ${VN(q.serie.u)}`});
    const IER="(?:dopo (?:un |una )?(?:giorno|giornata)|ieri|(?:il |la )?(?:giorno|giornata) (?:prima|precedente))";
    prendi(new RegExp(`\\b${IER} (?:(?:e |era |e stat[ao] |una |giornata |un giorno |molto |con range |con un range )*)(larg\\w|ampi\\w|strett\\w|piccol\\w|moss\\w|tranquill\\w)(?: e (?:in )?${SUG}\\b)?`),x=>{if(q.il)return null;q.il=/^(larg|amp|moss)/.test(x[1])?'larga':'stretta';if(x[2])q.ieri=verso(x[2]);return`Ieri giornata ${q.il}${x[2]?` e ${VN(q.ieri)}`:''}`});
    prendi(new RegExp(`\\b${IER} (?:(?:e |era |e stat[ao] |ha |l'oro |chius[oa] |chiude |in |di )*)(fort[ei] |gross[oa] |nett[oa] )?${SUG}\\b( fort[ei]| molto| nett[oa])?`),x=>{if(q.ieri)return null;q.ieri=verso(x[2]);q.if=!!(x[1]||x[3]);return`Ieri ${q.if?'in forte '+(q.ieri>0?'rialzo':'ribasso'):VN(q.ieri)}`});
    prendi(new RegExp(`\\bsettimana (?:scorsa|precedente) (?:in |chiusa in |e )*${SUG}\\b`),x=>{if(q.sett)return null;q.sett=verso(x[1]);return`Settimana scorsa ${VN(q.sett)}`});
    // quanto si è già mosso oggi
    prendi(new RegExp(`\\b(?:(?:l'oro |il prezzo |gia |ha |e |sta |oggi |quando |quasi )*)(salit\\w|sale|guadagna\\w*|su|pers[oa]|perde|sces[oa]|scende|giu|rialz\\w+|ribass\\w+)\\s*(?:di |del |dell'|dello )?(?:almeno |oltre |piu di |circa )*\\s*(\\d+(?:[.,]\\d+)?)\\s*(\\$|dollari|usd|%|per ?cento)`),x=>{if(q.mov)return null;const v=nu(x[2]),pc=/%|cento/.test(x[3]);if(!(v>0))return null;q.mov={u:/^(sal|guad|su|rialz)/.test(x[1])?1:-1,[pc?'pc':'usd']:v};return`${q.mov.u>0?'Sale':'Scende'} di ${String(v).replace('.',',')}${pc?'%':' $'} dalle 23:00`});
    prendi(/\b(?:oggi |l'oro |il prezzo |sta |e |gia |ancora )*(in rialzo|positivo|in ribasso|negativo|salendo|scendendo)\b/,x=>{if(q.mov)return null;q.mov={u:/rialzo|positivo|salendo/.test(x[1])?1:-1};return`${q.mov.u>0?'Sopra':'Sotto'} il prezzo delle 23:00`});
    // calendario
    for(const[n,k]of GG)prendi(new RegExp(`\\b(?:(?:di |il |i |ogni |tutti i |un )?${n}(?:'|\\b))`),()=>{(q.g??=[]).push(k);return GN[k]});for(const[n,k]of[['lun',1],['mar',2],['mer',3],['gio',4],['ven',5]])prendi(new RegExp(`\\b${n}\\b`),()=>{(q.g??=[]).push(k);return GN[k]});
    MM.forEach((n,k)=>prendi(new RegExp(`\\b(?:a |ad |in |di |nel mese di )?${n}\\b`),()=>{(q.me??=[]).push(k);return n[0].toUpperCase()+n.slice(1)}));
    prendi(/\b(?:a |ultimi giorni del |gli ultimi giorni del |fine del )?(?:fine )?mese\b/,(x,a)=>{const b=t.slice(a,a+x[0].length);if(/ultimi|fine/.test(b)){q.pm='fine';return'Ultimi 3 giorni del mese'}return null});prendi(/\b(?:a |ad )?inizio (?:del )?mese\b|\b(?:i )?primi giorni del mese\b/,()=>{q.pm='inizio';return'Primi 3 giorni del mese'});
    // quello che resta e non è una parola qualunque va detto a chi ha scritto
    let r='';const via=()=>{if(r.trim())no.push(r.trim());r=''};for(const x of m.matchAll(/[a-z0-9$%'"+-]+|[^a-z0-9$%'"+-]+/g)){if(/^[^a-z0-9$%'"+-]+$/.test(x[0])){if(/[,;.?!\u0001]/.test(x[0]))via();else if(r)r+=' ';continue}const w=x[0].replace(/^['"+-]+|['"+-]+$/g,'').split("'").filter(Boolean),ok=w.every(y=>VUOTE.has(y)||y.length<2&&!/\d/.test(y));if(ok)via();else r+=t0.slice(x.index,x.index+x[0].length)}via();
    C.sort((a,b)=>a.a-b.a);if(q.entro!==undefined){if(q.ev&&q.a===undefined)q.a=q.entro;else if(q.fine===undefined)q.fine=q.entro;delete q.entro}if(q.mov&&q.da===1380){delete q.da;C.splice(C.findIndex(c=>c.n.startsWith('Dalle 23')),1)}
    return{q,C,no:[...new Set(no)],vuota:!C.length}}
  const nomeEv=e=>{const l=nl(e.liv,e.lato);return e.mod==='falsa'?e.lato?`Supera ${l} e rientra`:`Esce da${l.slice(1)} e rientra`:e.mod==='ritest'?e.lato?`Rompe ${l} e lo ritesta`:`Rompe ${l} e lo ritesta`:e.mod==='tocca'?e.lato?`Tocca ${l}`:`Tocca un estremo de${l.slice(1)}`:`Rompe ${l}`};

  /* le giornate: prezzi a ogni quarto d'ora dalle 23:00 (0) alle 23:00 dopo (96), riempiti in avanti */
  function giornata(D,d,c,ora=Infinity){const a=Core.at(d,-60),P=new Float64Array(97),z=Math.min(ora,a+96*Q),n=Math.floor((z-a)/Q);let l=0,o=0,h=-Infinity,b=Infinity,pieni=0;const k=Q/D.w,i0=(a-D.da)/D.w;
    for(let j=0;j<n;j++){let v=0;for(let i=i0+j*k,e=i+k;i<e;i++){if(i<0||i>=D.n||!D.c[i])continue;if(!o){o=D.o[i]/100;l=o;for(let y=0;y<=j;y++)P[y]=o}l=D.c[i]/100;h=Math.max(h,D.h[i]/100);b=Math.min(b,D.l[i]/100);v=1}pieni+=v;P[j+1]=l}
    if(!o)return null;const A=Core.fascia(D,Core.at(d,c.aS),Math.min(z,Core.at(d,c.aE)));return{D,d,t0:a,P,n,o,h,l:b,z:P[n],pieni,A,w:new Date(d).getUTCDay(),mo:new Date(d).getUTCMonth(),anno:new Date(d).getUTCFullYear()}}
  function giorni(D,c,K,fino){const G=Core.feriali(D,0,fino),L=[];for(const d of G){const x=giornata(D,d,c);if(!x||x.pieni<80)continue;lega(x,L.at(-1),K.get(d));L.push(x)}
    // posizione nel mese, contata sui giorni di borsa
    const M=new Map();for(const x of L){const k=x.anno*12+x.mo;(M.get(k)||M.set(k,[]).get(k)).push(x)}for(const V of M.values())V.forEach((x,i)=>{x.im=i;x.fm=V.length-1-i});return{D,c,K,L,base:new Map()}}
  function lega(x,y,k){x.ie=y||null;x.mg=k?.mg||null;x.ma=k?.ma||null;x.v=Math.sign(x.z-x.o);let n=1;if(y&&x.v&&y.v===x.v)n=y.fila+1;x.fila=n;return x}
  const iq=m=>(m+60)%1440/15,FINE=1320;
  // quando comincia il conto per questa giornata: quarto d'ora di partenza e verso, oppure null se la situazione non c'è
  function momento(q,x,G,dt,tipico,ora=Infinity){const c=G.c,D=x.D,y=x.ie;if(!x.mg)return null;
    if(q.g&&!q.g.includes(x.w)||q.me&&!q.me.includes(x.mo)||q.pm==='fine'&&!(x.fm<3)||q.pm==='inizio'&&!(x.im<3))return null;
    if(q.ieri||q.serie||q.il){if(!y||!y.mg)return null;if(q.ieri&&(y.v!==q.ieri||q.if&&Math.abs(y.z-y.o)<y.mg*.5))return null;if(q.serie&&(y.v!==q.serie.u||y.fila<q.serie.n))return null;if(q.il){const r=(y.h-y.l)/y.mg;if(q.il==='larga'?r<=1.35:r>=.7)return null}}
    if(q.sett){const A=Core.livello(D,'sett',x.d,c)?.A;if(!A||Math.sign(A.c-A.o)!==q.sett)return null}
    let u=null;if(q.dato){u=dt?.get(x.d);if(!u||q.dato.e&&u.e!==q.dato.e)return null}
    const ses=q.ses,ny=()=>{const t=Core.ny(x.d,570);return Math.round((t-x.t0)/MIN)-60},W=ses==='ny'?[ny(),ny()+180]:ses==='londra'?[c.aE,c.lE]:ses==='mattina'?[c.aE,720]:ses==='pomeriggio'?[840,1080]:null;
    const LP=(q.pos||[]).map(p=>p.liv==='apertura'||p.liv==='asia'?null:Core.livello(D,p.liv,x.d,c)?.A||0),sta=j=>(q.pos||[]).every((p,i)=>{const v=x.P[j];if(p.liv==='apertura')return(v-x.o)*(p.r==='sotto'?-1:1)>0;const A=p.liv==='asia'?x.A:LP[i];if(!A)return false;const dentro=v<=A.h&&v>=A.l;return p.r==='dentro'?dentro:p.r==='fuori'?!dentro:p.r==='sotto'?v<(p.e>0?A.h:A.l):v>(p.e>0?A.h:A.l)});
    let s=null,sd=1,lev=null;const notte=q.notte||q.nv||(q.pos||[]).some(p=>p.liv==='asia');
    if(q.ev){let da=q.da??(q.ora??W?.[0]??c.aE),a=q.a??(q.ora!==undefined?q.ora+60:q.da!==undefined?Math.max(q.da+60,1050):W?.[1]??1050);if(u&&q.dato.q==='dopo')da=Math.max(da,u.s*15-60);if(u&&q.dato.q==='prima')a=Math.min(a,u.s*15-60);if(q.ev.liv==='asia')da=Math.max(da,c.aE);if(q.ev.liv==='ora1')da=Math.max(da,c.aE+60);if(a<=da)return null;
      if(q.ev.mod==='tocca'){const A=Core.livello(D,q.ev.liv,x.d,c)?.A;if(!A)return null;for(let t=Core.at(x.d,da);t<Core.at(x.d,a);t+=Q){if(t+Q>ora)return null;const b=Core.fascia(D,t,t+Q);if(!b)continue;const h=b.h>=A.h&&q.ev.lato>=0,l=b.l<=A.l&&q.ev.lato<=0;if(h&&l)return null;if(h||l){s=(t+Q-x.t0)/Q;sd=h?1:-1;lev=h?A.h:A.l;break}}if(s===null)return null}
      else{const e=Core.evento(D,{liv:q.ev.liv,mod:q.ev.mod,lato:q.ev.lato,tf:15,en:q.ev.mod==='ritest'?8:4,da,a,sl:1,rr:2,mg:0},x.d,c,ora,G.K);if(e.st!=='scattato')return null;s=(e.fine-x.t0)/Q;sd=e.sd;lev=e.lev}}
    else{const sogl=q.mov&&(q.mov.usd||q.mov.pc)?q.mov.pc?x.o*q.mov.pc/100:q.mov.usd/tipico*x.mg:0;
      if(sogl&&q.ora===undefined){const da=Math.max(1,iq(q.da??W?.[0]??1395)),a=iq(q.a??W?.[1]??1200);for(let j=da;j<=a&&j<=x.n;j++)if((x.P[j]-x.o)*q.mov.u>=sogl){s=j;break}if(s===null)return null}
      else if(q.pos&&q.ora===undefined&&q.da===undefined&&!W&&!u){for(let j=iq(c.aE);j<=iq(1050)&&j<=x.n;j++)if(sta(j)){s=j;break}if(s===null)return null}
      else if(q.ora!==undefined)s=iq(q.ora);else if(q.da!==undefined)s=iq(q.da);else if(W)s=iq(W[0]);else if(u)s=q.dato.q==='prima'?iq(c.aE):u.s+(q.dato.q==='dopo'?1:0);else s=notte||q.pos||q.mov?iq(c.aE):0;
      s=Math.round(s);if(notte&&s<iq(c.aE))return null;
      if(q.mov&&(sogl?(x.P[s]-x.o)*q.mov.u<sogl:(x.P[s]-x.o)*q.mov.u<=0))return null}
    if(q.notte||q.nv){if(!x.A||!x.ma)return null;const r=(x.A.h-x.A.l)/x.ma,k=r<.7?'stretta':r>1.35?'larga':'normale';if(q.notte&&k!==q.notte||q.nv&&Math.sign(x.A.c-x.A.o)!==q.nv)return null}
    if(q.pos&&!sta(s))return null;
    let z=q.dur?s+q.dur/15:q.fine!==undefined?iq(q.fine)||96:u&&q.dato.q==='prima'&&!q.ev?u.s:!q.ev&&q.a!==undefined?iq(q.a)||96:iq(FINE);z=Math.min(96,Math.round(z));if(z<=s||s<0||x.t0+s*Q>ora)return null;return{s,z,sd,lev}}
  // le date delle uscite: dallo storico sono scritte come differenze tra un giorno e l'altro
  const uscite10=L=>{const M=new Map();let g=0;for(let i=0;i<(L||[]).length;i+=2){g+=L[i];M.set(g*DAY,{s:Math.floor(L[i+1]/3),e:L[i+1]%3-1})}return M},usciteT=T=>new Map((T||[]).map(t=>{const d=Core.trade(t);return[d,{s:Math.round((t-Core.at(d,-60))/Q),e:null}]}));
  // com'è andata in un giorno qualunque, dalla stessa ora alla stessa ora
  function base(G,s,z){const k=s*100+z;let b=G.base.get(k);if(!b){let n=0,u=0,m=0;for(const x of G.L){if(!x.mg||x.n<z)continue;const r=x.P[z]-x.P[s];n++;u+=r>0;m+=r/x.mg*100}b={n,su:n?u/n:.5,m:n?m/n:0};G.base.set(k,b)}return b}
  const orientata=q=>!!(q.ev&&!q.ev.lato);
  function cerca(q,G,dt,tipico){const L=[],ori=orientata(q);for(const x of G.L){const m=momento(q,x,G,dt,tipico);if(!m||x.n<m.z)continue;const e=x.P[m.s],f=Core.fascia(x.D,x.t0+m.s*Q,x.t0+m.z*Q);if(!f)continue;const u=ori?m.sd:1,k=100/x.mg,b=base(G,m.s,m.z);
      const h=(f.h-e)*k,l=(e-f.l)*k;L.push({d:x.d,nd:!!x.D.nd,mg:x.mg,t:x.t0+m.s*Q,anno:x.anno,s:m.s,z:m.z,sd:m.sd,u,r:(x.P[m.z]-e)*u*k,su:Math.max(0,u>0?h:l),giu:Math.max(0,u>0?l:h),bs:u>0?b.su:1-b.su,bm:b.m*u,tor:m.lev===null||q.ev.mod==='tocca'?null:m.sd>0?f.l<=m.lev:f.h>=m.lev,p:Array.from({length:m.z-m.s+1},(_,j)=>(x.P[m.s+j]-e)*u*k)})}return L}
  const media=L=>L.reduce((a,b)=>a+b,0)/(L.length||1),quant=(V,p)=>{const S=[...V].sort((a,b)=>a-b),i=(S.length-1)*p,j=Math.floor(i);return S.length?S[j]+(S[Math.min(S.length-1,j+1)]-S[j])*(i-j):0};
  function parte(L){const n=L.length;if(!n)return{n:0};const m=media(L.map(x=>x.r)),D=L.map(x=>x.r-x.bm),dm=media(D),sd=Math.sqrt(media(D.map(v=>(v-dm)**2))*n/Math.max(1,n-1)),se=sd/Math.sqrt(n);return{n,su:L.filter(x=>x.r>0).length/n,m,bs:media(L.map(x=>x.bs)),bm:media(L.map(x=>x.bm)),dm,se,t:se?dm/se:0}}
  /* il giudizio: chiaro solo se la differenza supera il caso e resta dalla stessa parte in tutte le metà degli anni */
  function conto(L,q){const T=parte(L),A=parte(L.filter(x=>x.nd&&x.anno<=2018)),B=parte(L.filter(x=>x.nd&&x.anno>2018)),C=parte(L.filter(x=>!x.nd));if(!T.n)return{T,A,B,C,k:'niente'};
    const g=Math.sign(T.dm),reg=[A,B].filter(p=>p.n>=15),tiene=reg.length===2&&reg.every(p=>Math.sign(p.dm)===g)&&!(C.n>=20&&Math.sign(C.dm)!==g&&Math.abs(C.t)>1),k=T.n<30?'pochi':Math.abs(T.t)<1.96?'caso':Math.abs(T.t)>=2.58&&tiene?'chiaro':'indizio';
    const n=Math.max(1,Math.round(quant(L.map(x=>x.z-x.s),.5))),V=L.map(x=>{const p=x.p.slice(0,n+1);while(p.length<=n)p.push(p.at(-1));return p}),qq=[.25,.5,.75].map(p=>Array.from({length:n+1},(_,j)=>quant(V.map(v=>v[j]),p)));
    const S1=new Set(L.map(x=>x.s)),Z1=new Set(L.map(x=>x.z));
    // fino a 60 percorsi, presi a distanza regolare: sempre gli stessi per la stessa domanda
    const passo=Math.max(1,V.length/60),c=[];for(let i=0;i<V.length&&c.length<60;i+=passo)c.push(L[Math.floor(i)].p.slice(0,n+1));
    return{T,A,B,C,k,tiene,fan:{n,q:qq,c,s:S1.size===1?L[0].s:null,z:Z1.size===1?L[0].z:null},su:quant(L.map(x=>x.su),.5),giu:quant(L.map(x=>x.giu),.5),tor:L[0].tor===null?null:media(L.map(x=>x.tor?1:0))}}
  // oggi, fin dove è arrivato: serve a disegnarlo sopra i casi
  function oggi(q,D,d,c,K,ieri,dt,tipico,ora){const x=giornata(D,d,c,ora);if(!x)return null;lega(x,ieri,K.get(d));const G={c,K};x.im=x.fm=99;if(q.pm)return null;const m=momento(q,x,G,dt,tipico,ora);return m&&{t:x.t0+m.s*Q,s:m.s,z:m.z,sd:m.sd,u:orientata(q)?m.sd:1,e:x.P[m.s],lev:m.lev}}
  // le condizioni che riguardano la giornata, non l'orario: senza queste il confronto è con lo zero
  const filtri=q=>['ev','g','me','pm','notte','nv','ieri','serie','il','sett','dato','pos','mov'].some(k=>q[k]!==undefined);
  return{leggi,giorni,giornata,momento,cerca,conto,oggi,uscite10,usciteT,base,filtri,orientata,nl,nomeEv,ND,hh,iq,FINE}})();
