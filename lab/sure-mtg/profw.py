import sys
src,every=sys.argv[1],int(sys.argv[2]); sys.argv=['x']
from judge import *
from src.ai.mtg import win, bot as B
import glob,cProfile,pstats
pr=cProfile.Profile(); n=0; t0=time.time(); asked=0
for m in sorted((m for f in glob.glob(src+"/?") for l in open(f) if l.startswith("{") and (m:=json.loads(l))),key=lambda m:m["k"]):
    for T,s,i in m["turns"]:
        n+=1
        if n%every: continue
        w=again(m,i); seat=w.seats[s]; b=bot(seat,"hard",1,False); eye=W.Eye.of(w.g,seat)
        with counted(Counter(1<<25)),uncollected():
            world=b._world(w.g); t=time.perf_counter(); f=b._line(world,eye); 
            if time.perf_counter()-t<.1 or f: continue
            asked+=1; pr.runcall(b._line,world,eye)
    if time.time()-t0>60: break
print("searches",asked); pstats.Stats(pr).sort_stats("cumulative").print_stats(45)
