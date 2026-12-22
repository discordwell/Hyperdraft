"""decide.py GENDIR k T: one main decision at that turn's start, by its parts"""
import sys
src,k,T=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); sys.argv=['x']
from judge import *
from src.ai.mtg import win
import glob,cProfile,pstats
m=next(m for f in glob.glob(src+"/?") for l in open(f) if l.startswith("{") and (m:=json.loads(l))["k"]==k); s,i=next((s,i) for t,s,i in m["turns"] if t==T); w=again(m,i); seat=w.seats[s]
b=bot(seat,"hard",1,False); eye=W.Eye.of(w.g,seat); print(told(w.g,seat)[:1500])
with counted(Counter(1<<25)),uncollected():
    world=b._world(w.g); t=time.perf_counter(); n=b._search(world,eye); print("search",round(time.perf_counter()-t,2),"spent",b.spent,"value",round(n.value,1),[a.label for _,a in n.line])
    print("short",win.short(world,seat)[0],"after",win.short(n.world,seat)[0],"hope",round(win._hope(world,eye),1)); t=time.perf_counter(); f=b._line(world,eye); print("win",round(time.perf_counter()-t,2),[a.label for _,a in f])
    t=time.perf_counter(); f=b._line(world,eye,lacks=win.exposed,hope=lambda *_:win.FAR); print("out",round(win.exposed(world,seat)[0],1),round(time.perf_counter()-t,2),[a.label for _,a in f])
    for go in (lambda: b._search(world,eye),lambda: b._line(world,eye)):
        b.spent=0; pr=cProfile.Profile(); pr.runcall(go); pstats.Stats(pr).sort_stats("cumulative").print_stats(26)
