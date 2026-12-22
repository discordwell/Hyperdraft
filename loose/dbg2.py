import sys
sys.argv=['x']; sys.path.insert(0,'~/lab/sure-mtg')
from judge import *
from src.ai.mtg import win
import src.ai.mtg.win as WN, heapq
m=next(m for f in "012" for l in open("/tmp/sure-mtg/g1/"+f) for m in [json.loads(l)] if m["k"]==21); s,i=next((s,i) for t,s,i in m["turns"] if t==16); w=again(m,i); seat=w.seats[s]
b=bot(seat,"hard",1,False); eye=W.Eye.of(w.g,seat)
src=open(WN.__file__).read().replace("                missing, _ = lacks(child, seat)\n","                missing, _ = lacks(child, seat); print(nodes,[x[1].label or x[1].id for x in steps],waiting,missing)\n")
exec(compile(src,WN.__file__,"exec"),WN.__dict__)
with counted(Counter(1<<25)),uncollected():
    world=b._world(w.g); WN.line(world,eye,60,6,lambda w,c,e:b._selections(w,c,e,14),BB._shape,lambda:False,lacks=WN.exposed,hope=lambda *_:WN.FAR)
