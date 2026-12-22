"""recall.py GENDIR WINDIR n [every]: how many of the judge's sure wins that need a move ``win.line`` finds within n positions, and what a look that finds nothing costs (at every so-many-th other turn)"""
import sys
src,wd,n=sys.argv[1],sys.argv[2],int(sys.argv[3]); every=int(sys.argv[4]) if len(sys.argv)>4 else 12; sys.argv=['x']
from judge import *
from src.ai.mtg import win
import glob
ms={m["k"]:m for f in glob.glob(src+"/?") for l in open(f) if l.startswith("{") for m in [json.loads(l)]}
R=[r for f in glob.glob(wd+"/?") for l in open(f) if l.startswith("{") for r in [json.loads(l)]]; S={(r["k"],r["T"]):r for r in R if r.get("sure") and not any("Map" in l[1] for l in r["line"])}; done={r["done"] for r in R if "done" in r}
got=need=0; ts=[]; cold=[]; c=0
for k in sorted(done):
    m=ms[k]; w=None; at=0
    for T,s,i in m["turns"]:
        r=S.get((k,T)); c+=1
        if r is None and c%every or r is not None and r["first"]>=0: continue
        w=w or Watched(m["seed"],m["a"],m["b"])
        for aid in m["log"][at:i]: w.apply(aid)
        at=i; seat=w.seats[s]; b=bot(seat,"hard",1,False); eye=W.Eye.of(w.g,seat)
        with counted(Counter(1<<25)),uncollected():
            world=b._world(w.g); t=time.perf_counter(); f=win.line(world,eye,n,6,lambda w,q,e:b._selections(w,q,e,14),BB._shape,lambda:False); t=time.perf_counter()-t
            if r is None: cold.append((round(t,2),k,T)); continue
            need+=1; got+=bool(f); ts.append(round(t,2))
            if not f: print("missed",k,T,"short",win.short(world,seat)[0],"hope",round(win._hope(world,eye)),"| judge",r["nodes"]," ; ".join(l[1] for l in r["line"])[:300],r["at"],round(t,2),flush=True)
        gc.collect()
print("found",got,"of",need,"time",sorted(ts)); cold.sort(); print("elsewhere",len(cold),"turns, looked past the first bound",sum(x[0]>.02 for x in cold),"mean",round(sum(x[0] for x in cold)/max(1,len(cold)),3),"slowest",cold[-8:])
