"""Prepara lo storico delle candele: oro-m15.bin.gz (dal 2012) e m1/AAAA-MM.bin.gz (dal 2021).
   python3 prepara.py XAUUSDm15.csv cartella_m1 cartella_uscita
XAUUSDm15.csv: github.com/ejtraderLabs/historical-data (Apache 2.0), fino al 4 marzo 2022. L'orologio di quel file è l'ora
dell'Europa orientale: controllato settimana per settimana contro i tick di Dukascopy, 2013-2022. (Fino al 24 dicembre 2026
qui c'era "New York + 7": sbagliava di un'ora nelle 3-4 settimane l'anno in cui Europa e USA cambiano l'ora in date diverse.)
cartella_m1/m1_AAAA.csv: candele al minuto fatte con tick.c dai tick di Dukascopy (minuto UTC, apertura, massimo, minimo, chiusura, tick).
Tutto esce in UTC, prezzi in centesimi. Il volume è il numero di variazioni di prezzo."""
import sys,gzip,struct,os,numpy as np,pandas as pd
FINE=pd.Timestamp('2025-12-12');CUCITURA=pd.Timestamp('2022-03-05')
def scrivi(u,o,h,l,c,v,da,passo,magia,file):
    i=((u-da)//(passo*60000)).astype(int);assert (np.diff(i)>0).all() and i[0]>=0
    n=int(i[-1]+1);o,h,l,c=[np.rint(x).astype(np.int64) for x in(o,h,l,c)];h=np.maximum(h,np.maximum(o,c));l=np.minimum(l,np.minimum(o,c));p=np.r_[o[0],c[:-1]]
    zz=lambda x:np.where(x>=0,2*x,-2*x-1);A=[zz(o-p),zz(c-o),h-np.maximum(o,c),np.minimum(o,c)-l];assert max(a.max() for a in A)<65536
    bit=np.zeros(n,np.uint8);bit[i]=1
    # byte bassi e alti separati: si comprime meglio
    B=magia+struct.pack('<IIId',n,len(i),int(o[0]),float(da))+np.packbits(bit,bitorder='little').tobytes()
    for a in A:B+=(a&255).astype(np.uint8).tobytes()+(a>>8).astype(np.uint8).tobytes()
    B+=np.minimum(255,np.rint(16*np.log2(1+v))).astype(np.uint8).tobytes();G=gzip.compress(B,9,mtime=0);open(file,'wb').write(G);return len(i),len(G)
ms=lambda t:((t-pd.Timestamp('1970-01-01'))//pd.Timedelta('1ms')).values.astype(np.int64)
if __name__=='__main__':
    e=pd.read_csv(sys.argv[1]);t=pd.to_datetime(e.Date).dt.tz_localize('Europe/Athens',ambiguous='NaT',nonexistent='NaT').dt.tz_convert('UTC').dt.tz_localize(None)
    e=e.assign(t=t)[t.notna()&(t<CUCITURA)].drop_duplicates('t').sort_values('t');e=e[['t','open','high','low','close','tick_volume']].set_axis(list('tohlcv'),axis=1)
    M=pd.concat([pd.read_csv(f'{sys.argv[2]}/m1_{a}.csv',names=['m',*'ohlcv']) for a in range(2021,2026)]);M['t']=pd.to_datetime(M.m*60,unit='s');M=M[M.t<FINE].reset_index(drop=True)
    for k in'ohlc':M[k]*=100
    q=M[M.t>=CUCITURA];q=q.groupby(q.t.dt.floor('15min')).agg(o=('o','first'),h=('h','max'),l=('l','min'),c=('c','last'),v=('v','sum')).reset_index()
    T=pd.concat([e,q]).reset_index(drop=True);u=ms(T.t);da=int(u[0]//86400000*86400000)
    n,b=scrivi(u,*[T[k].values for k in'ohlcv'],da,15,b'XAU1',f'{sys.argv[3]}/oro-m15.bin.gz');print('M15',n,'candele',T.t.iloc[0],T.t.iloc[-1],b//1000,'kB')
    os.makedirs(f'{sys.argv[3]}/m1',exist_ok=True);tot=0
    for p,g in M.groupby(M.t.dt.to_period('M')):
        n,b=scrivi(ms(g.t),*[g[k].values for k in'ohlcv'],int(p.start_time.value//10**6),1,b'XAM1',f'{sys.argv[3]}/m1/{p}.bin.gz');tot+=b
    print('M1',len(M),'candele,',M.t.dt.to_period('M').nunique(),'mesi,',tot//1000,'kB')
    if len(sys.argv)>4:T.to_pickle(sys.argv[4])
