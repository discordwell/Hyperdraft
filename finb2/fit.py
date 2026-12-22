"""fit.py TO ridge files... : logistic regression, shrunk towards a scaled prior; keeps every 10th block of matches out"""
import sys,json,numpy as np
from scipy.optimize import minimize
from scipy.sparse import csr_matrix
to,ridges,files=sys.argv[1],[float(x) for x in sys.argv[2].split(',')],sys.argv[3:]
w0=json.load(open('/tmp/finb2/prior.json')); index={}; at=[];much=[];starts=[0];won=[]
for k in w0: index.setdefault(k,len(index))
for p in files:
    for line in open(p):
        y,row=json.loads(line); won.append(y)
        for k,x in row.items(): at.append(index.setdefault(k,len(index))); much.append(x)
        starts.append(len(at))
n=len(won); X=csr_matrix((np.array(much,float),np.array(at),np.array(starts)),shape=(n,len(index))); y=np.array(won,float)
P=np.zeros(len(index)); 
for k,v in w0.items(): P[index[k]]=v
N=X.shape[1]; free=np.array([k.startswith(('~','me.','foe.','turn','late.turn')) for k in index]); 
test=np.arange(n)%5000>=4500
def fit(ridge,A,b):
    R=np.where(free,3.0,ridge); pz=A@P
    def f(v):
        a,w=v[0],v[1:]; z=A@w+a*pz; p=1/(1+np.exp(-np.clip(z,-40,40)))
        g=p-b
        return float(np.sum(np.logaddexp(0,z)-b*z)+.5*np.sum(R*w*w)), np.concatenate([[g@pz],A.T@g+R*w])
    v=minimize(f,np.concatenate([[1.0],np.zeros(N)]),jac=True,method='L-BFGS-B',options=dict(maxiter=400)).x
    return v[0],v[1:]+v[0]*P
best=None
if '-x' not in to:
  for r in ridges:
    a,w=fit(r,X[~test],y[~test]); z=X[test]@w; l=np.mean(np.logaddexp(0,z)-y[test]*z); ztr=X[~test]@w
    print(f'{n} pos, ridge {r}: scale {a:.2f} held-out {l:.4f} right {100*np.mean((z>0)==(y[test]>0)):.1f}; learned from {np.mean(np.logaddexp(0,ztr)-y[~test]*ztr):.4f}')
    if best is None or l<best[0]: best=(l,r)
r=best[1] if best else ridges[0]
a,w=fit(r,X,y)
json.dump({k:round(float(w[i]),4) for k,i in sorted(index.items()) if abs(w[i])>=5e-4 and k[0]!='~'},open(f'/tmp/finb2/j/{to}.json','w'),indent=0)
print('kept ridge',r,'scale',round(a,2))
