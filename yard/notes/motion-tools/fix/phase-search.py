import numpy as np
P=3800; RISE=0.027; NOD=0.008
def series(a,b,n,T):
    t=np.arange(0,T,16.0)
    per=P*(0.9+0.2*((n+1)*a%1))
    ph=((n+1)*b%1)*per
    turn=((t+ph)/per)%1*2*np.pi
    rise=RISE*-0.5*np.cos(turn); nod=NOD*-0.5*np.cos(turn-0.25*2*np.pi)
    return rise+nod
def worst(a,b,N=8):
    w6=-1;w30=-1
    for T,acc in ((6000,'6'),(30000,'30')):
        S=[series(a,b,n,T) for n in range(N)]
        C=np.corrcoef(np.array(S))
        np.fill_diagonal(C,-9)
        m=C.max()
        if T==6000: w6=m
        else: w30=m
    return w6,w30
print('current',worst(0.5226234,0.6180339887498949))
best=None
rng=np.random.default_rng(1)
for a in np.linspace(0.01,0.99,99):
  for b in np.linspace(0.01,0.99,99):
    w6,w30=worst(a,b)
    sc=max(w6,w30)
    if best is None or sc<best[0]: best=(sc,a,b,w6,w30)
print(best)
def worstN(a,b,Ns=(5,7,9,10)):
    S6=[series(a,b,n,6000) for n in range(max(Ns))]
    S30=[series(a,b,n,30000) for n in range(max(Ns))]
    out=-1
    for S in (S6,S30):
        C=np.corrcoef(np.array(S)); np.fill_diagonal(C,-9)
        out=max(out,C.max())
    return out
best=None
for a in np.linspace(0.3,0.7,81):
  for b in np.linspace(0.3,0.8,101):
    sc=worstN(a,b)
    if best is None or sc<best[0]: best=(sc,a,b)
print('10 figs',best)
a,b=best[1],best[2]
for N in (3,5,7,8,10): print(N, worst(a,b,N))
print('---- fine for N<=8')
best=None
for a in np.linspace(0.40,0.60,81):
  for b in np.linspace(0.45,0.70,101):
    sc=max(max(worst(a,b,N)) for N in (8,))
    if best is None or sc<best[0]: best=(sc,a,b)
print(best)
a,b=best[1],best[2]
for N in (2,3,4,5,6,7,8,9): print(N, worst(a,b,N))
