# Prepara storia/oro-m15.bin.gz da XAUUSDm15.csv (github.com/ejtraderLabs/historical-data, licenza Apache 2.0)
# uso: python3 prepara.py XAUUSDm15.csv oro-m15.bin.gz
# Orari del file di partenza: ora del server, New York + 7. Qui diventano UTC. Prezzi in centesimi.
import sys,gzip,struct,numpy as np,pandas as pd
d=pd.read_csv(sys.argv[1]);t=pd.to_datetime(d.Date)-pd.Timedelta(hours=7)
ny=t.dt.tz_localize('America/New_York',ambiguous='NaT',nonexistent='NaT');ok=ny.notna().values;d=d[ok]
u=(ny[ok].dt.tz_convert('UTC').dt.tz_localize(None)-pd.Timestamp('1970-01-01'))//pd.Timedelta('1ms')
Q=900000;da=int(u.iloc[0]//86400000*86400000);i=((u.values-da)//Q).astype(int);assert (np.diff(i)>0).all()
n=int(i[-1]+1);o,h,l,c=[np.rint(d[k].values).astype(np.int64) for k in('open','high','low','close')]
h=np.maximum(h,np.maximum(o,c));l=np.minimum(l,np.minimum(o,c));p=np.r_[o[0],c[:-1]]
zz=lambda x:np.where(x>=0,2*x,-2*x-1);A=[zz(o-p),zz(c-o),h-np.maximum(o,c),np.minimum(o,c)-l];assert max(a.max() for a in A)<65536
bit=np.zeros(n,np.uint8);bit[i]=1
# byte bassi e alti separati: si comprime meglio
B=b'XAU1'+struct.pack('<IIId',n,len(i),int(o[0]),float(da))+np.packbits(bit,bitorder='little').tobytes()
for a in A:B+=(a&255).astype(np.uint8).tobytes()+(a>>8).astype(np.uint8).tobytes()
B+=np.minimum(255,np.rint(16*np.log2(1+d.tick_volume.values))).astype(np.uint8).tobytes()
open(sys.argv[2],'wb').write(gzip.compress(B,9,mtime=0));print(n,'posti',len(i),'candele',pd.Timestamp(da,unit='ms'),len(B)//1000,'kB ->',len(gzip.compress(B,9))//1000,'kB')
