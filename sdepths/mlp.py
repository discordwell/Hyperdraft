import json,sys,glob,time,numpy as np
rng=np.random.default_rng(0)
index={}; at=[];much=[];starts=[0];won=[]
for part in sorted(glob.glob('/tmp/depthsbal-data/d4/*')):
    for line in open(part):
        try: y,row=json.loads(line)
        except ValueError: continue
        won.append(y)
        for k,x in row.items(): at.append(index.setdefault(k,len(index))); much.append(x)
        starts.append(len(at))
n=len(won); X=np.zeros((n,len(index)),np.float32); rows=np.repeat(np.arange(n),np.diff(starts)); X[rows,at]=much; y=np.array(won,np.float32)
keep=(X!=0).sum(0)>=200; X=X[:,keep]; sd=X.std(0)+1e-6; X/=np.maximum(sd,.05)
test=np.arange(n)%5000>=4500; Xt,yt=X[test],y[test]; Xa,ya=X[~test],y[~test]; print(n,X.shape,'load',flush=True)
def loss(z,y): return float(np.mean(np.logaddexp(0,z)-y*z)), float(100*np.mean((z>0)==(y>0)))
def train(H,wd,epochs=25,lr=1e-3,bs=512):
    d=X.shape[1]
    if H: P=[rng.normal(0,1/np.sqrt(d),(d,H)).astype(np.float32),np.zeros(H,np.float32),rng.normal(0,.1,H).astype(np.float32),np.zeros(1,np.float32),np.zeros(d,np.float32)]
    else: P=[np.zeros(1,np.float32),np.zeros(d,np.float32)]
    M=[np.zeros_like(p) for p in P]; V=[np.zeros_like(p) for p in P]; t=0; best=9
    def fwd(x):
        if not H: return x@P[1]+P[0]
        return np.maximum(x@P[0]+P[1],0)@P[2]+P[3]+x@P[4]
    for e in range(epochs):
        o=rng.permutation(len(ya)); step=lr*(1-e/epochs)+1e-5
        for i in range(0,len(o),bs):
            b=o[i:i+bs]; x=Xa[b]
            if H:
                a=np.maximum(x@P[0]+P[1],0); z=a@P[2]+P[3]+x@P[4]; g=(1/(1+np.exp(-z))-ya[b])/len(b)
                ga=np.outer(g,P[2])*(a>0); G=[x.T@ga,ga.sum(0),a.T@g,np.array([g.sum()],np.float32),x.T@g]
            else: z=x@P[1]+P[0]; g=(1/(1+np.exp(-z))-ya[b])/len(b); G=[np.array([g.sum()],np.float32),x.T@g]
            t+=1
            for p,gr,m,v in zip(P,G,M,V):
                m+=.1*(gr-m); v+=.001*(gr*gr-v); p-=step*((m/(1-.9**t))/(np.sqrt(v/(1-.999**t))+1e-8)+wd*p)
        if e%4==3 or e==epochs-1: l=loss(fwd(Xt),yt); best=min(best,l[0]); print(H,wd,'epoch',e+1,'held out %.4f right %.1f; learned %.4f'%(*l,loss(fwd(Xa[:20000]),ya[:20000])[0]),flush=True)
    return best
for H,wd in ((0,0.01),(16,.05),(32,.2),(32,.5)): t=time.time(); train(H,wd); print('%.0f s'%(time.time()-t))
