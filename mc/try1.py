import sys,time; sys.path.insert(0,'~/wt/minecraft')
from src.ai.minecraft import registry as R
from src.ai.minecraft.port import PORT
import collections
m=R.build_match(5,"builder","raider",R.BOTS["regular"](1,"builder"),R.BOTS["regular"](2,"raider"))
g=m.game; t=time.time(); n=0
while PORT.outcome(g) is None and n<400:
    d=PORT.decision(g); L=PORT.legal(g,d)
    dup=[k for k,v in collections.Counter(a.label for a in L).items() if v>1]
    if dup: print("DUP",dup)
    a=m.bots[d.seat].decide(g,d,PORT); n+=1
    if n in (30,31): print(*[x.label+("  -- "+x.disabled_reason if x.disabled_reason else "") for x in L],sep="\n   ")
    assert PORT.apply(g,a).ok
    print(g.world.turn,d.seat,a.label)
print(PORT.outcome(g),time.time()-t)
