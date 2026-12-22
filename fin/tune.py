"""tune.py level games rounds [RULE=val] : coordinate search on the weights by self-play on paired deals. Prints the best."""
import sys,random,time
import arena as A
from dataclasses import asdict,replace
import multiprocessing as mp
lev=sys.argv[1]; games=int(sys.argv[2]); limit=float(sys.argv[3]); rules={}
start=''
for a in sys.argv[4:]:
    if a.startswith('from='): start=a[5:]; continue
    k,v=a.split('='); rules[k.lower()]={'True':True,'False':False}.get(v,v)
def spec(d): return lev+':'+','.join(f'{k}={v:.4g}' for k,v in d.items())
cur=asdict(A.W.WEIGHTS)
if start: cur.update({k:float(v) for k,v in (x.split('=') for x in start.split(','))})
names=list(A.F.DECKS); pairs=[(x,y) for x in names for y in names]
r=random.Random(5); step={k:1.35 for k in cur}; t=time.time(); seed=50000
with mp.Pool(int(__import__("os").environ.get("P","3"))) as pool:
    keys=list(cur); n=0
    while time.time()-t<limit:
        k=keys[n%len(keys)]; n+=1
        if step[k]<1.08: continue
        up=r.random()<.5; done=False
        for sgn in ((1,-1) if up else (-1,1)):
            c=dict(cur); c[k]=cur[k]*step[k]**sgn
            seed+=games
            jobs=[(seed+g,*r.choice(pairs),spec(c),spec(cur),sw,rules) for g in range(games//2) for sw in (0,1)]
            res=pool.map(A.job,jobs,chunksize=2)
            win=sum((.5 if w is None else (w==0)==(not sw)) for _,_,sw,w,_,_ in res)/len(res)
            if win>.53:
                cur=c; print(f"{time.time()-t:.0f}s {k} -> {c[k]:.3g} ({win:.3f})",flush=True); done=True; break
        if not done: step[k]=step[k]**.6
print('BEST',','.join(f'{k}={v:.3g}' for k,v in cur.items()))
