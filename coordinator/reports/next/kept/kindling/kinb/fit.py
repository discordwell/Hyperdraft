"""fit.py files... : logistic fit of who wins from the turn-start features; held-out loss against the hand-made judge"""
import sys,json,random,collections,numpy as np
ridge=float(sys.argv[1]); out=sys.argv[-1]
L=[[g for g in map(json.loads,open(p)) if g['won'] is not None] for p in sys.argv[2:-1]]
random.Random(1).shuffle(L[-1]); held=L[-1][:len(L[-1])//5]; games=[g for l in L[:-1] for g in l]+L[-1][len(held):]; cut=len(games); games+=held
cnt=collections.Counter(k for g in games for _,f,_ in g['rows'] for k in f); names=sorted(k for k,v in cnt.items() if v>=60); idx={k:i for i,k in enumerate(names)}
def mat(gs):
    X=[];y=[];J=[];W=[]
    for g in gs:
        for w,f,j in g['rows']:
            v=np.zeros(len(names)+1,np.float32); v[-1]=1
            for k,a in f.items():
                if k in idx: v[idx[k]]=a
            X.append(v); y.append(1.0 if g['won']==w else 0.0); J.append(j)
    return np.array(X),np.array(y),np.array(J)
X,y,J=mat(games[:cut]); Xt,yt,Jt=mat(games[cut:])
mu=X.mean(0); sd=X.std(0)+1e-6; mu[-1]=0; sd[-1]=1
Z=(X-mu)/sd; Zt=(Xt-mu)/sd; w=np.zeros(Z.shape[1])
def nll(p,y): p=np.clip(p,1e-5,1-1e-5); return -(y*np.log(p)+(1-y)*np.log(1-p)).mean()
sg=lambda z:1/(1+np.exp(-np.clip(z,-40,40)))
R=np.full(Z.shape[1],ridge*len(y)/1000); R[-1]=0
for i,k in enumerate(names):
    if 'form_' in k or 'left_' in k: R[i]*=4
for it in range(12):
    p=sg(Z@w); g=Z.T@(p-y)+R*w; H=(Z*(p*(1-p))[:,None]).T@Z+np.diag(R+1e-6); w-=np.linalg.solve(H,g)
best=min((nll(sg(Jt/s+b),yt),s,b) for s in (.8,1,1.3,14,28,75) for b in (-.3,0,.3,.6))
p=sg(Zt@w); print('rows',len(y),'features',len(names),'held-out loss: hand judge %.4f (scale %d, mover %.1f)'%best,'fit %.4f'%nll(p,yt),'named right %.3f vs %.3f'%(((p>.5)==(yt>.5)).mean(),((Jt>0)==(yt>.5)).mean()))
W=w/sd; c=W[-1]-(W[:-1]*mu[:-1]).sum()
json.dump(dict(w={k:round(float(W[i]),4) for k,i in idx.items()},c=round(float(c),4)),open(out,'w'),indent=0)
g=collections.OrderedDict()
for k in sorted(names,key=lambda k:(k[1:],k[0])): g.setdefault(k[1:],{})[k[0]]=round(float(W[idx[k]]),2)
print(' | '.join(f"{k} {v.get('m','')}/{v.get('f','')}" for k,v in g.items()))
