"""deaths.py lane lanes seconds GENDIR: for every turn of the recorded matches: what the other side had in plain sight at the start of its next turn, whether that
was death, whether doing nothing would have been, and a line that is not. A turn that began with a sure win is left out."""
from judge import *
import glob
lane,lanes,secs,src=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]; end=time.time()+secs
ms=sorted((json.loads(l) for f in glob.glob(src+"/?") for l in open(f) if l.startswith("{")),key=lambda m:m["k"])
uncollected().__enter__()
for m in ms[lane::lanes]:
    if time.time()>end: break
    if m["bad"]: continue
    w=Watched(m["seed"],m["a"],m["b"]); at=0; t0=time.time(); turns=looked=0; nxt={t:i for t,_,i in m["turns"]}
    for T,s,i in m["turns"]:
        for aid in m["log"][at:i]: w.apply(aid)
        at=i; seat=w.seats[s]; foe=w.seats[1-s]; turns+=1
        if T+1 not in nxt: continue
        x=fork(w.g)
        with counted(Counter(w.ids.n)):
            for aid in m["log"][i:nxt[T+1]]: PORT.apply(x,Action(aid,"","x"))
        if not near(w.g,foe,False) and not near(x,foe,False): continue
        looked+=1; t=time.time()
        with counted(Counter(1<<25)):
            real=dead(x,seat); it=averts(w.g,seat); idle=next(it)
            if real is None and idle is None: del x; continue
            sure=Judge(w.g,seat).search(most=200,secs=8) if near(w.g,seat) else []
            line=None if sure else next(it) if idle is not None else []
        print(json.dumps(dict(k=m["k"],T=T,s=s,i=i,real=real,idle=idle,sure=bool(sure),averted=line is not None,line=line,sec=round(time.time()-t,1),lost=m["win"]==1-s and m["T"]==T+1)),flush=True)
        del x,sure; gc.collect()
    print(json.dumps(dict(done=m["k"],turns=turns,looked=looked,sec=round(time.time()-t0,1),mb=mb())),flush=True)
    del w; gc.collect()
print(json.dumps(dict(end=1)))
