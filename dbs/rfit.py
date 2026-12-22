"""ratings from who won and drew what: rfit.py OUT PRIOR_SD(points) LINES..."""
import sys,json,math; sys.path.insert(0,'.')
import numpy as np, scipy.sparse as sp
from scipy.optimize import minimize
from src.cards.cube import CUBE
old=json.load(open('src/ai/draft/ratings.json')); POINT=0.2
ix={n:i for i,n in enumerate(CUBE)}; n0=len(ix); x0=np.array([(old[n]-3)*POINT for n in CUBE]+[0,0.0]); sd=np.array([float(sys.argv[2])*POINT]*n0+[1,1])
R=[];C=[];X=[];y=[];r=0;seen=np.zeros(n0)
for p in sys.argv[3:]:
    for l in open(p):
        m=json.loads(l)
        if m['won'] not in(0,1): continue
        for s,g in((0,1.),(1,-1.)):
            for n in m['dealt'][s]:
                if n in ix: R.append(r);C.append(ix[n]);X.append(g);seen[ix[n]]+=1
        R+= [r,r];C+=[n0,n0+1];X+=[len(m['dealt'][0])-len(m['dealt'][1]),1.0]; y.append(m['won']==0); r+=1
A=sp.csr_matrix((X,(R,C)),shape=(r,n0+2)); y=np.array(y,float); t=np.arange(r)%10==0; tr=~t
def f(x,A,y):
    z=A@x; p=1/(1+np.exp(-z)); d=(x-x0)/sd; return (np.logaddexp(0,z)-y*z).sum()+.5*(d*d).sum(), A.T@(p-y)+d/sd
def ll(x): z=A[t]@x; return round((np.logaddexp(0,z)-y[t]*z).mean(),4),round(((z>0)==(y[t]>0)).mean(),3)
x=minimize(f,x0,args=(A[tr],y[tr]),jac=True,method='L-BFGS-B').x
print(r,'matches; test loss old',ll(x0),'new',ll(x)); x=minimize(f,x0,args=(A,y),jac=True,method='L-BFGS-B').x
v=3+x[:n0]/POINT; v=v-v.mean()+3.2; v=np.clip(v,.5,6.5); new={n:round(float(v[i]),2) for n,i in ix.items()}
json.dump(dict(sorted(new.items())),open(sys.argv[1],'w'),indent=0,ensure_ascii=False)
o=sorted(CUBE,key=lambda n:-new[n]); print('best',[(n,new[n],old[n]) for n in o[:30]]); print('worst',[(n,new[n],old[n],int(seen[ix[n]])) for n in o[-45:]]); print('sd new',v.std(),'old',np.std(list(old.values())))
