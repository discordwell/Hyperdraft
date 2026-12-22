import sys
gen,k,T=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); what=sys.argv[4]; sys.argv=['x']
from judge import *
from src.ai.mtg import win
import glob,cProfile,pstats
m=next(m for f in glob.glob(gen+"/?") for l in open(f) if l.startswith("{") and (m:=json.loads(l))["k"]==k); s,i=next((s,i) for t,s,i in m["turns"] if t==T); w=again(m,i); seat=w.seats[s]
b=bot(seat,"hard",1,False); eye=W.Eye.of(w.g,seat); print(told(w.g,seat)[:1200])
with counted(Counter(1<<25)),uncollected():
    world=b._world(w.g); go={"win":lambda:b._line(world,eye),"out":lambda:b._line(world,eye,lacks=win.exposed,hope=lambda *_:win.FAR),"search":lambda:b._search(world,eye)}[what]
    t=time.perf_counter(); go(); print(round(time.perf_counter()-t,2)); pr=cProfile.Profile(); pr.runcall(go); pstats.Stats(pr).sort_stats("cumulative").print_stats(int(28))
