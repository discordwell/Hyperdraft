import sys,time; sys.path.insert(0,'~/wt/kin'); sys.path.insert(0,'/tmp/kin3')
from stranger import *
from src.ai.kindling.win import winning
g=new_game(("fen","tent"),248889810); s=g.st
for m in log[:log.index("feed:b39:b9")]: C.do(s,{move_id(x):x for x in C.moves(s)}[m])
s1=s.copy()
for n in (500,2000,5000,20000):
    t=time.time(); l=winning(s1,n); print(n,l and [move_id(x) for x in l],round(time.time()-t,2))
print(len(C.moves(s1)),[c.name for _,c in s1.sides[1].hand],[b.form.name for b in s1.sides[1].beings()],[x.candles for x in s1.sides],[g[1].name for q in s1.sides for g in q.ghosts],[(b.form.name,b.hurt) for b in s1.sides[0].beings()])
print(C.__file__)
import cProfile,pstats
p=cProfile.Profile(); p.enable(); winning(s1,20000); p.disable(); pstats.Stats(p).sort_stats('tottime').print_stats(12)
