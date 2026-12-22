import sys
src,k,T=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); sys.argv=['x']
from judge import *
from src.ai.mtg import win
import glob
m=next(m for f in glob.glob(src+"/?") for l in open(f) if l.startswith("{") and (m:=json.loads(l))["k"]==k); s,i=next((s,i) for t,s,i in m["turns"] if t==T); w=again(m,i); seat=w.seats[s]
b=bot(seat,"hard",1,False); eye=W.Eye.of(w.g,seat)
with counted(Counter(1<<25)),uncollected():
    world=b._world(w.g); print("short",win.short(world,seat)[0],"hope",win._hope(world,eye))
    orig=win._steps
    print([a.label for a in orig(world,eye)])
    for n in (60,90,200,400,1000):
        t=time.perf_counter(); f=win.line(world,eye,n,6,lambda w,c,e:b._selections(w,c,e,14),BB._shape,lambda:False); print(n,round(time.perf_counter()-t,2),[(a.label if a.kind!="choose" else [names(w.g,x) for x in P.selection(a.id)]) for _,a in f])
        if f: break
