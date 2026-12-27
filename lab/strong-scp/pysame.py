"""pysame.py TREE   what SLY thieves do at 7 of 9 with an unread two-point monster: break in more often than THIEF"""
import sys, random; sys.path.insert(0, sys.argv[1])
from src.ai.scp import registry as R, quick
from src.table.games.scp import SLY
from src.engine.scp_core import *
n=0; got={'plain':0,'sly':0}; runs={'plain':0,'sly':0}
for k in range(400):
    s=R.build_match(k,*R.pairings()[k%16],lambda s:None,lambda s:None).game.site; r=random.Random(k)
    while s.over is None:
        if s.to_move()==(1,'main') and s.score[1] in (7,8) and s.acts==3:
            n+=1
            for name,t in (('plain',quick.THIEF),('sly',SLY)):
                for z in range(10):
                    w=s.clone(); turn=w.turn; q=random.Random(z)
                    while w.over is None and w.turn==turn: w.do(quick.pick(w,q,quick.GUARD,t))
                    got[name]+=w.over is not None and w.over[0]==1; runs[name]+=w.over is not None and w.over[0]==0
        s.do(quick.pick(s,r))
print(n,'turns; steal the match',{k:v/n/10 for k,v in got.items()},'burn out',{k:v/n/10 for k,v in runs.items()})
