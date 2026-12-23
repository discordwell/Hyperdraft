import re,numpy as np
def rd(p):
    o={};d=''
    for l in open(p):
        if l.startswith('=='): d=l.split()[1]
        m=re.match(r"  (.{32}) all +([-+.\d]+) \+-([\d.]+) +evens +([-+.\d]+) \+-([\d.]+)",l)
        if m: o[d,m[1].strip()]=[float(m[i]) for i in (2,3,4,5)]
    return o
import sys
for A,B in (('need_r3.txt','need_h.txt'),('need_r4.txt','need_h.txt'),('need_r4.txt','need_r3.txt')):
    a,b=rd(A),rd(B)
    for what,f in (('cards',lambda k:'(' not in k[1]),('numbers',lambda k:'(' in k[1])):
        K=[k for k in a if k in b and f(k)]
        if len(K)<5: continue
        for i,n in ((0,'all'),(2,'evens')):
            x=np.array([a[k][i] for k in K]);y=np.array([b[k][i] for k in K]);ex=np.array([a[k][i+1]/1.96 for k in K]);ey=np.array([b[k][i+1]/1.96 for k in K]);w=1/ey**2
            true=max((x**2).mean()-(ex**2).mean(),1e-3); s=(w*x*y).sum()/(w*x*x).sum(); rel=true/(x**2).mean()
            print(f'{B} on {A} {what} {n}: slope {s:.2f} +-{1.96/(w*x*x).sum()**.5:.2f}; {A} is {rel:.2f} signal, so true slope {s/rel if rel>.05 else float("nan"):.2f} +-{1.96/(w*x*x).sum()**.5/max(rel,.05):.2f} (n {len(K)})')
