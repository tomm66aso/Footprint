// Da tick a candele al minuto sul prezzo medio tra domanda e offerta: minuto UTC, apertura, massimo, minimo, chiusura, numero di tick.
// gcc -O3 tick.c -o tick && zcat *.csv.gz | ./tick > m1_2023.csv
// Righe accettate: "2023-01-02 23:00:04.270,ask,bid,..." oppure "1640995200245,ask,bid,..." (millisecondi)
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
static long giorni(int y,int m,int d){y-=m<=2;long e=(y>=0?y:y-399)/400;unsigned a=y-e*400,b=(153*(m+(m>2?-3:9))+2)/5+d-1,c=a*365+a/4-a/100+b;return e*146097+(long)c-719468;}
static inline int c2(const char*s){return(s[0]-48)*10+s[1]-48;}
int main(){static char L[256];long cur=-1,n=0,dis=0;double o=0,h=0,l=0,c=0;
 while(fgets(L,256,stdin)){if(L[0]<48||L[0]>57)continue;
  long t=L[4]=='-'?giorni(c2(L)*100+c2(L+2),c2(L+5),c2(L+8))*1440+c2(L+11)*60+c2(L+14):atoll(L)/60000;char*e,*p=strchr(L,',')+1;double a=strtod(p,&e),b=strtod(e+1,0),m=(a+b)/2;
  if(t<cur){dis++;continue;}
  if(t!=cur){if(cur>=0)printf("%ld,%.3f,%.3f,%.3f,%.3f,%ld\n",cur,o,h,l,c,n);cur=t;o=h=l=c=m;n=1;}else{if(m>h)h=m;if(m<l)l=m;c=m;n++;}}
 if(cur>=0)printf("%ld,%.3f,%.3f,%.3f,%.3f,%ld\n",cur,o,h,l,c,n);if(dis)fprintf(stderr,"fuori ordine %ld\n",dis);return 0;}
