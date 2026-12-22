"""the moves of an audited match on some turns: seedlook.py SEED FROM TO"""
import sys,random,time; sys.path.insert(0,'.'); sys.path.insert(0,'scripts/cube'); sys.path.insert(0,'/tmp/dbs')
import play as P
from audit import show
from src.ai.draft.player import Player
from src.ai.draft.drafter import whole
from src.ai.draft.words import Words
from src.engine import draft_core as D
seed,a,b=map(int,sys.argv[1:4]); d=P.drafted(seed,14,2); g=D.new_game((whole(*d[seed%4][:2]),whole(*d[(seed+1)%4][:2])),seed)
ps=[Player(s,P.level_of('hard'),random.Random(seed*2+s),time.process_time) for s in (0,1)]
while g.over is None and g.turn<=b:
    s=g.ask.seat; m=ps[s].move(g)
    if g.turn>=a and (m!=D.PASS or g.ask.kind in('attack','block')): print(f"t{g.turn} {g.step} P{s} {g.ask.kind}: {Words(g,s).move(m)}   || P0 {show(g,0)} || P1 {show(g,1)}"[:560])
    g.log=[]; D.apply(g,m)
print('over',g.over,g.turn)
