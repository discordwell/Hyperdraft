"""python fit.py OUT.json RIDGE START.json files...   logistic fit of judge.json's numbers, held to START"""
import sys,json,numpy as np
SCALE=20.0
out,ridge,start=sys.argv[1],float(sys.argv[2]),json.load(open(sys.argv[3]))
G=[json.loads(l) for f in sys.argv[4:] for l in open(f)]; print(len(G),'matches')
names=sorted({k for g in G for _,f in g['rows'] for k in f}); ix={k:i for i,k in enumerate(names)}
n=sum(len(g['rows']) for g in G); X=np.zeros((n,len(names)),np.float32); y=np.zeros(n); wt=np.zeros(n); grp=np.zeros(n,int); T=np.zeros(n); k=0
for gi,g in enumerate(G):
    for t,f in g['rows']:
        for a,b in f.items(): X[k,ix[a]]=b
        y[k]=g['win']; wt[k]=1; grp[k]=gi; T[k]=t; k+=1
w0=np.array([start.get(a,0.0) for a in names])/SCALE
sd=np.sqrt((X**2).mean(0))+1e-6
test=grp%5==0; tr=~test
def fit(mask,ridge):
    A=X[mask]/sd; b=y[mask]; m0=w0*sd; w=m0.copy(); lam=ridge*np.ones(len(w))
    for it in range(25):
        p=1/(1+np.exp(-np.clip(A@w,-30,30))); g=A.T@(p-b)+lam*(w-m0); h=np.maximum(p*(1-p),1e-4); H=(A*h[:,None]).T@A+np.diag(lam); d=np.linalg.solve(H,g); w-=d
        if abs(d).max()<1e-5: break
    return w/sd
def loss(w,mask): p=1/(1+np.exp(-np.clip(X[mask]@w,-30,30))); p=np.clip(p,1e-4,1-1e-4); return -(y[mask]*np.log(p)+(1-y[mask])*np.log(1-p)).mean()
w=fit(tr,ridge); print('held out: start',round(loss(w0,test),4),'fitted',round(loss(w,test),4),'even',round(np.log(2),4),'| by turn',{f'{a}-{b}':(round(loss(w0,test&(T>=a)&(T<b)),3),round(loss(w,test&(T>=a)&(T<b)),3)) for a,b in ((1,4),(4,7),(7,10),(10,14),(14,40))})
w=fit(np.ones(n,bool),ridge); W={a:round(float(b*SCALE),3) for a,b in zip(names,w)}
json.dump({k:v for k,v in W.items() if not k.startswith('deck.')},open(out,'w'),indent=0,sort_keys=True)
print({k:v for k,v in W.items() if '.' not in k}); print({k:v for k,v in W.items() if k.startswith('deck.')})
for pre in ('on.','hand.','yard.'):
    r=sorted(((v,k[len(pre):]) for k,v in W.items() if k.startswith(pre)),reverse=True); print(pre,'top',[(k,round(v,1)) for v,k in r[:8]],'low',[(k,round(v,1)) for v,k in r[-8:]])
