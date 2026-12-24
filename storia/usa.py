"""Come ha reagito l'oro ai dati USA dal 2012 al 2022: scrive i percorsi caso per caso e il riassunto per src/usa.js.
   python3 storia/usa.py XAUUSDm15.csv events.csv storia/usa.json
XAUUSDm15.csv: github.com/ejtraderLabs/historical-data. events.csv: github.com/epsoft/dataset-forexfactory (attese e dati usciti, orari di New York).
Unità: centesimi del range tipico dei 20 giorni prima. Sopra e sotto: rispetto alle attese."""
import sys,re,json,random,warnings
import numpy as np,pandas as pd
warnings.filterwarnings('ignore');np.seterr(all='ignore');random.seed(7)
def carica():
    d=pd.read_csv(sys.argv[1]);t=pd.to_datetime(d.Date)-pd.Timedelta(hours=7)
    ny=t.dt.tz_localize('America/New_York',ambiguous='NaT',nonexistent='NaT');ok=ny.notna();d=d[ok];ro=ny[ok].dt.tz_convert('Europe/Rome')
    lo=ro.dt.tz_localize(None)+pd.Timedelta(hours=1)          # giornata dalle 23 alle 23
    day=lo.dt.normalize();s=(lo.dt.hour*4+lo.dt.minute//15).values;days=np.array(sorted(day.unique()));ix={v:i for i,v in enumerate(days)};di=np.array([ix[v] for v in day.values])
    A={k:np.full((len(days),96),np.nan) for k in'ohlcv'}
    for k,c in zip('ohlcv',['open','high','low','close','tick_volume']):A[k][di,s]=d[c].values/(100 if k!='v' else 1)
    n=np.isfinite(A['c']).sum(1);w=pd.DatetimeIndex(days).dayofweek.values;ok=(n>=80)&(w<5);A={k:v[ok] for k,v in A.items()};days=days[ok]
    # chiusura riempita in avanti nel giorno
    C=pd.DataFrame(A['c']).ffill(axis=1).values;A['C']=C
    A['H']=np.nanmax(A['h'],1);A['L']=np.nanmin(A['l'],1);A['R']=A['H']-A['L'];A['O']=np.array([r[np.isfinite(r)][0] for r in A['o']]);A['Z']=C[:,-1]
    A['adr']=pd.Series(A['R']).rolling(20,min_periods=10).median().shift(1).values
    return A,pd.DatetimeIndex(days)
S=lambda h,m=0:((h+1)%24)*4+m//15        # quarto d'ora che INIZIA alle h:m italiane
A,G=carica();adr=A['adr'];ix={d.date():i for i,d in enumerate(G)};yr=G.year.values
d=pd.read_csv(sys.argv[2],dtype=str,encoding='utf-8',encoding_errors='replace');d.columns=[c.strip() for c in d.columns]
d=d[d.Currency=='USD'].copy()
def num(s):
    if not isinstance(s,str):return np.nan
    m=re.match(r'^\s*([<>]?)(-?[\d.,]+)\s*([KMBT%]?)',s)
    if not m:return np.nan
    v=float(m[2].replace(',',''));return v*{'K':1e3,'M':1e6,'B':1e9,'T':1e12}.get(m[3],1)
d['a']=d.actual.map(num);d['f']=d.forcast.map(num);d['p']=d.previous.map(num)
t=pd.to_datetime(d.timeofevent,format='%y/%m/%d %H:%M',errors='coerce');d['t']=t
d=d[t.notna()&(t>='2012-05-01')&(t<'2022-03-04')]
ro=d.t.dt.tz_localize('America/New_York',ambiguous='NaT',nonexistent='NaT').dt.tz_convert('Europe/Rome');lo=ro.dt.tz_localize(None)+pd.Timedelta(hours=1)
d['i']=[ix.get(x.date()) if pd.notna(x) else None for x in lo];d['s']=lo.dt.hour*4+lo.dt.minute//15
T=d.title.str.strip()
E=[('NFP',['Non-Farm Employment Change']),('CPI',['Core CPI m/m','CPI m/m']),('PCE',['Core PCE Price Index m/m']),('Vendite',['Core Retail Sales m/m','Retail Sales m/m']),('PIL',['Advance GDP q/q','Prelim GDP q/q','Final GDP q/q']),('PPI',['PPI m/m','Core PPI m/m']),('ISM',['ISM Manufacturing PMI']),('ISM servizi',['ISM Services PMI','ISM Non-Manufacturing PMI']),('ADP',['ADP Non-Farm Employment Change']),('Sussidi',['Unemployment Claims']),('Fiducia',['CB Consumer Confidence']),('Michigan',['Prelim UoM Consumer Sentiment','Revised UoM Consumer Sentiment']),('JOLTS',['JOLTS Job Openings']),('Durevoli',['Core Durable Goods Orders m/m']),('ECI',['Employment Cost Index q/q']),('Fed',['Federal Funds Rate']),('Verbali',['FOMC Meeting Minutes'])]
F22=S(22);SOMMA={};CASI={};GIORNI={}
def giro(i,s):
    L=F22-s;return [(A['C'][i,s-1+j]-A['C'][i,s-1])/adr[i]*100 for j in range(L+1)]
for k,N in E:
    X={}                                            # un solo segno per uscita: vale la prima misura che sorprende
    for n in N:
        q=d[(T==n)&d.i.notna()]
        for a,f,i,s in zip(q.a,q.f,q.i,q.s):
            i,s=int(i),int(s)
            if not np.isfinite(adr[i]) or s<2 or s>=F22 or not np.isfinite(A['C'][i,s-1]) or not np.isfinite(A['h'][i,s]):continue
            c=X.setdefault((i,s),0)
            if c==0 and np.isfinite(a) and np.isfinite(f):X[(i,s)]=float(np.sign(a-f))
    if len(X)<20:print(k,'pochi',len(X));continue
    am=np.median([(A['h'][i,s]-A['l'][i,s])/adr[i] for i,s in X])*100
    ss=sorted({s for _,s in X},key=lambda s:-sum(1 for x in X if x[1]==s));s0=ss[0];no=np.nanmedian((A['h'][20:,s0]-A['l'][20:,s0])/adr[20:])*100
    r={'n':len(X),'am':round(am,1),'no':round(float(no),1),'s':int(s0)}
    # in quali giornate e a che ora è uscito: [giorni dall'uscita prima, quarto d'ora * 3 + verso della sorpresa + 1]
    g0=0;GIORNI[k]=[]
    for (i,s),v in sorted(X.items()):g=int(G[i].value//86400000000000);GIORNI[k]+=[g-g0,s*3+int(v)+1];g0=g
    if k in('Fed','Verbali'):                       # niente sopra e sotto: tutti i casi insieme
        P=[giro(*x) for x in X if x[1]==s0 or abs(x[1]-s0)==4];L=F22-s0+1;P=[(p+[p[-1]]*L)[:L] for p in P];M=np.array(P);Q=random.sample(P,min(60,len(P)))
        CASI[k]={'tutti':{'n':len(P),'q':[[round(float(np.percentile(M[:,j],p))) for j in range(L)] for p in(25,50,75)],'c':[[round(v) for v in p] for p in Q]}}
    else:
        CASI[k]={}
        for nome,g in(('su',1),('giu',-1)):
            P=[giro(*x) for x,v in X.items() if v==g and x[1]==s0 or v==g and abs(x[1]-s0)==4];L=F22-s0+1;P=[(p+[p[-1]]*L)[:L] for p in P]
            m=np.array([p[1] for p in P]);z=np.array([p[-1] for p in P]);M=np.array(P)
            r[nome]=[len(P),round(float((m>0).mean()*100)),round(float(m.mean()),1),round(float((z>0).mean()*100)),round(float(z.mean()),1)]
            Q=random.sample(P,min(60,len(P)))
            CASI[k][nome]={'q':[[round(float(np.percentile(M[:,j],p))) for j in range(L)] for p in(25,50,75)],'c':[[round(v) for v in p] for p in Q]}
        # dopo la prima candela continua?
        a=[(np.sign(p[1]),p[-1]-p[1]) for p in[giro(*x) for x,v in X.items() if v] if abs(p[1])>15];r['co']=[len(a),round(float(np.mean([u*w>0 for u,w in a])*100))] if len(a)>=20 else None
    SOMMA[k]=r
CASI['_giorni']=GIORNI
json.dump(CASI,open(sys.argv[3],'w'),separators=(',',':'))
# questa riga va in src/usa.js
print(json.dumps({k:[v['n'],v['am'],v['no'],v.get('su') or 0,v.get('giu') or 0,v.get('co') or 0] for k,v in SOMMA.items()},ensure_ascii=False,separators=(',',':')))
