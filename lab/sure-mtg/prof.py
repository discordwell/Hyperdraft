import sys
src,k,T,n=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]); sys.argv=['x']
from judge import *
from src.ai.mtg import win
import glob,cProfile,pstats
m=next(m for f in glob.glob(src+"/?") for l in open(f) if l.startswith("{") and (m:=json.loads(l))["k"]==k); s,i=next((s,i) for t,s,i in m["turns"] if t==T); w=again(m,i); seat=w.seats[s]
b=bot(seat,"hard",1,False); eye=W.Eye.of(w.g,seat)
with counted(Counter(1<<25)),uncollected():
    world=b._world(w.g); print(told(w.g,seat)); print("short",win.short(world,seat)[0],"hope",win._hope(world,eye)); go=lambda: win.line(world,eye,n,6,lambda w,c,e:b._selections(w,c,e,14),BB._shape,lambda:False)
    t=time.perf_counter(); f=go(); print(round(time.perf_counter()-t,2),bool(f)); pr=cProfile.Profile(); pr.runcall(go); pstats.Stats(pr).sort_stats("cumulative").print_stats(38)
