import json,sys,glob,time,numpy as np
exec(open('/tmp/sdepths/mlp.py').read().split("def loss")[0].replace("X/=np.maximum(sd,.05)","SD=np.maximum(sd,.05); J=None"))
names=[k for k,i in sorted(index.items(),key=lambda t:t[1])]; names=[k for k,q in zip(names,keep) if q]
w=json.load(open('~/wt/strong-depths/src/ai/depths/judge.json')); lin=np.array([w.get(k,0) for k in names],np.float32)
off=X@lin; X/=SD; Xt,Xa=X[test],X[~test]; Ot,Oa=off[test],off[~test]
def loss(z,y): return float(np.mean(np.logaddexp(0,z)-y*z)), float(100*np.mean((z>0)==(y>0)))
print('the judge itself',loss(Ot,yt),'scaled .8',loss(.8*Ot,yt),'.9',loss(.9*Ot,yt),flush=True)
def train(H,wd,epochs=24,lr=1e-3,bs=512,seed=0,use=True):
    r=np.random.default_rng(seed); d=X.shape[1]; s=1.0 if use else 0.0
    P=[r.normal(0,1/np.sqrt(d),(d,H)).astype(np.float32),np.zeros(H,np.float32),r.normal(0,.05,H).astype(np.float32),np.zeros(1,np.float32)]
    M=[np.zeros_like(p) for p in P]; V=[np.zeros_like(p) for p in P]; t=0
    f=lambda x,o: np.maximum(x@P[0]+P[1],0)@P[2]+P[3]+s*o
    for e in range(epochs):
        o=r.permutation(len(ya)); step=lr*(1-e/epochs)+1e-5
        for i in range(0,len(o),bs):
            b=o[i:i+bs]; x=Xa[b]; a=np.maximum(x@P[0]+P[1],0); z=a@P[2]+P[3]+s*Oa[b]; g=(1/(1+np.exp(-z))-ya[b])/len(b)
            ga=np.outer(g,P[2])*(a>0); G=[x.T@ga,ga.sum(0),a.T@g,np.array([g.sum()],np.float32)]; t+=1
            for p,gr,m,v in zip(P,G,M,V):
                m+=.1*(gr-m); v+=.001*(gr*gr-v); p-=step*((m/(1-.9**t))/(np.sqrt(v/(1-.999**t))+1e-8)+wd*p)
    return P,f(Xt,Ot)
if __name__=='__main__':
    for H,wd in ((8,.2),(16,.2),(16,.5),(16,1.0),(32,.5),(32,1.),(64,1.),(64,2.)):
        t=time.time(); z=[train(H,wd,seed=q)[1] for q in (0,1)]; print(H,wd,'held out',*('%.4f right %.1f'%loss(q,yt) for q in z),'both %.4f'%loss((z[0]+z[1])/2,yt)[0],'%.0f s'%(time.time()-t),flush=True)
