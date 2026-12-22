"""wins.py lane lanes seconds GENDIR: for every turn of the recorded matches: was there a sure win at its start? One line for each turn that was looked at."""
from judge import *
import glob
lane,lanes,secs,src=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]; end=time.time()+secs
ms=sorted((json.loads(l) for f in glob.glob(src+"/?") for l in open(f) if l.startswith("{")),key=lambda m:m["k"])
uncollected().__enter__()
for m in ms[lane::lanes]:
    if time.time()>end: break
    if m["bad"]: continue
    w=None; at=0; t0=time.time(); turns=looked=0
    for T,s,i in m["turns"]:
        if w is None: w=Watched(m["seed"],m["a"],m["b"])
        for aid in m["log"][at:i]:
            r=w.apply(aid)
            if not r.ok: raise RuntimeError(f"{m['k']} {aid} {r.reason}")
        at=i; seat=w.seats[s]; turns+=1
        if not near(w.g,seat): continue
        looked+=1; t=time.time()
        with counted(Counter(1<<25)): j=Judge(w.g,seat); f=j.search()
        won=m["win"]==s and m["T"]==T
        if f or won: print(json.dumps(dict(k=m["k"],T=T,s=s,i=i,won=won,sure=bool(f),line=f and f[0][0],at=f and f[0][1],m=f and f[0][2],first=j.first,best=j.best,nodes=j.nodes,dry=j.dry,sec=round(time.time()-t,1))),flush=True)
        del j,f; gc.collect()
    print(json.dumps(dict(done=m["k"],turns=turns,looked=looked,sec=round(time.time()-t0,1),mb=mb())),flush=True)
    del w; gc.collect()
print(json.dumps(dict(end=1)))
