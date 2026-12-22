"""effects.py FILE... : matches where each swap was made or not by chance; every swap's effect fitted together with the opponents' and the first seat's (logistic, shrunk)"""
import sys,math,collections; sys.path.insert(0,'/tmp/mtgb'); from fit import load
import numpy as np
R=[r for r in load(sys.argv[1:]) if r['win'] is not None]; names=[]; ix={}
def col(k):
    if k not in ix: ix[k]=len(names); names.append(k)
    return ix[k]
rows=[]
for r in R:
    x={}; col('first'); x[col('first')]=1.0
    for d,sg,on in ((r['a'],1,r['on'][0]),(r['b'],-1,r['on'][1])):
        x[col(d)]=x.get(col(d),0)+sg
        for s in on: x[col(f'{d}:{s}')]=sg
    rows.append((x,float(r['win']==0)))
X=np.zeros((len(rows),len(names))); y=np.array([w for _,w in rows])
for i,(x,_) in enumerate(rows):
    for j,v in x.items(): X[i,j]=v
pr=np.array([1/0.35**2 if ':' in n else 1/1.0 for n in names]); b=np.zeros(len(names))
for _ in range(50):
    p=1/(1+np.exp(-X@b)); H=X.T@(X*(p*(1-p))[:,None])+np.diag(pr); b+=np.linalg.solve(H,X.T@(y-p)-pr*b)
se=np.sqrt(np.diag(np.linalg.inv(H)))
print(len(R),'matches'); C=collections.Counter()
for n,v,e in sorted(zip(names,b,se)):
    if ':' in n:
        d,s=n.split(':'); on=[r for r in R for i in (0,1) if (r['a'],r['b'])[i]==d and s in r['on'][i]]; off=[r for r in R for i in (0,1) if (r['a'],r['b'])[i]==d and s not in r['on'][i]]
        w=lambda L: f"{sum((r['a'],r['b'])[r['win']]==d for r in L)}/{len(L)}"
        print(f"  {n:18} {25*v:+5.1f} points (+-{25*1.96*e:.0f})   with {w(on)} = {100*eval(w(on)) if on else 0:.0f}  without {w(off)} = {100*eval(w(off)) if off else 0:.0f}")
    else: print(f"{n:8} {v:+.2f}")
