"""ratings from who won and the order the decks lay in (nothing of the play leaks in): rfit2.py OUT PRIOR_SD LINES..."""
import sys,json; sys.path.insert(0,'.')
import numpy as np, scipy.sparse as sp
from scipy.optimize import minimize
from src.cards.cube import CUBE
old=json.load(open('src/ai/draft/ratings.json')); POINT=0.2
ix={n:i for i,n in enumerate(CUBE)}; n0=len(ix)
R=[];C=[];X=[];y=[];r=0;seen=np.zeros(n0)
for p in sys.argv[3:]:
    for l in open(p):
        m=json.loads(l)
        if m['won'] not in(0,1): continue
        k=m['turns']//2; hs=[]
        for s,g in((0,1.),(1,-1.)):
            o=m['order'][s]; h=len(o)-20; hs.append(h)
            for n in o[:h+k]:
                if n in ix: R.append(r);C.append(ix[n]);X.append(g);seen[ix[n]]+=1
                elif s in(0,1) and n not in('Plains','Island','Swamp','Mountain','Forest'): pass
        R+=[r,r];C+=[n0,n0+1];X+=[hs[0]-hs[1],1.0];y.append(m['won']==0);r+=1
A=sp.csr_matrix((X,(R,C)),shape=(r,n0+2)); y=np.array(y,float); rng=np.random.default_rng(1).permutation(r)
def vec(d): return np.array([(d.get(n,3)-3)*POINT for n in CUBE]+[.2,0.])
def fit(A,y,x0,sd):
    s=np.array([sd*POINT]*n0+[1,1])
    def f(x):
        z=A@x; p=1/(1+np.exp(-z)); d=(x-x0)/s; return (np.logaddexp(0,z)-y*z).sum()+.5*(d*d).sum(), A.T@(p-y)+d/s
    return minimize(f,x0,jac=True,method='L-BFGS-B').x
def ll(x,A,y):
    z=A@x; b=0
    return round((np.logaddexp(0,z)-y*z).mean(),4),round(((z>0)==(y>0)).mean(),3)
if sys.argv[1]=='cv':
    import os
    for name,d in [('now',old)]+[(q,json.load(open(q))) for q in ('/tmp/dbs/ratings0.json','/tmp/dbs/ratings2.json','/tmp/dbs/ratings3.json') if os.path.exists(q)]:
        print(name,'as it is',ll(vec(d),A,y))
    for sd in (.2,.4,.6,.8,1.2):
        o=[]
        for k in range(5):
            t=np.zeros(r,bool); t[rng[k::5]]=True; x=fit(A[~t],y[~t],vec(old),sd); o.append(ll(x,A[t],y[t]))
        print('sd',sd,'held out',np.mean(o,0).round(4))
else:
    x=fit(A,y,vec(old),float(sys.argv[2])); v=3+x[:n0]/POINT; v=np.clip(v-v.mean()+3.2,.5,6.5); new={n:round(float(v[i]),2) for n,i in ix.items()}
    json.dump(dict(sorted(new.items())),open(sys.argv[1],'w'),indent=0,ensure_ascii=False)
    o=sorted(CUBE,key=lambda n:-new[n]); print(r,'best',[(n,new[n],old[n]) for n in o[:35]]); print('worst',[(n,new[n],old[n],int(seen[ix[n]])) for n in o[-45:]]); print('sd',v.std())
