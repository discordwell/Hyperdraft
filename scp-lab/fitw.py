"""fit.py n out.json : play n matches with the quick player (jittered), fit value weights by logistic regression"""
import sys, json, math, random
sys.path.insert(0,'~/scp-lab')
import qk
from qk import *
from src.ai.scp import value as V
def sgd(X,Y,epochs=12,lr=.12,l2=1e-4,seed=1,start=None):
    r=random.Random(seed); d=len(X[0]); w=list(start or [0]*d); idx=list(range(len(X)))
    for e in range(epochs):
        r.shuffle(idx); a=lr/(1+e*.6)
        for i in idx:
            x=X[i]; z=0
            for p,q in zip(w,x): z+=p*q
            g=Y[i]-1/(1+math.exp(-max(-30,min(30,z))))
            w=[p+a*(g*q-l2*p) for p,q in zip(w,x)]
    return w
def data_quick(n,seed=0,gp=None,tp=None):
    r=random.Random(seed); D=([],[]); T=([],[])
    def jit(p): return {a:v+r.gauss(0,.25*(abs(v)*.6+.2)) for a,v in p.items()}
    for i in range(n):
        g=SITES[i%4]; h=CREWS[i//4%4]; s=C.deal((g.boss,list(g.cards)),(h.boss,list(h.cards)),seed*100003+i,FRONT)
        gg,tt=jit(gp or Q.GUARD),jit(tp or Q.THIEF); seen=[]; last=1
        while s.over is None:
            s.do(Q.pick(s,r,gg,tt))
            if s.turn!=last and s.over is None and s.run is None and not s.asks: last=s.turn; seen.append((s.seat,V.facts(s)))
        for seat,f in seen: D[seat].append(f); T[seat].append(1.0 if s.over[0]==0 else 0.0)
    return D,T
def loss(X,Y,w):
    t=0
    for x,y in zip(X,Y):
        z=sum(p*q for p,q in zip(w,x)); q=1/(1+math.exp(-max(-30,min(30,z)))); q=min(max(q,1e-4),1-1e-4); t-=y*math.log(q)+(1-y)*math.log(1-q)
    return t/len(X)
def save(W,path): json.dump({n:{k:round(v,3) for k,v in zip(V.NAMES,w)} for n,w in zip(('guards','thieves'),W)},open(path,'w'),indent=1)
if __name__=='__main__':
    n=int(sys.argv[1]); D,T=data_quick(n,1); E,U=data_quick(n//6,2); W=[]
    for side in (0,1):
        w=sgd(D[side],T[side]); W.append(w); m=sum(T[side])/len(T[side])
        print(side,len(D[side]),'loss',round(loss(E[side],U[side],w),3),'against',round(-(m*math.log(m)+(1-m)*math.log(1-m)),3)); print({k:round(v,2) for k,v in zip(V.NAMES,w)})
    save(W,sys.argv[2])
