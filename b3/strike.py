import sys,os,time,random
sys.path.insert(0,os.getcwd()); sys.path.insert(0, os.path.expanduser('$LEAD/reports/bounds/3'))
import draft_places as P
from tests.draft.scene import Scene
from src.ai.draft import combat as C
from src.engine import draft_core as D
top={}
def note(what,t0,key):
    t=round(time.process_time()-t0,2)
    if t>top.get(what,(0,))[0]: top[what]=(t,key)
for n in (8,12,16):
  top.clear()
  for seed in range(12):
    g=Scene(mine=P.bodies(random.Random(seed).choice(["RW","UB","WG","BR"]), n, seed), theirs=P.bodies(random.Random(seed).choice(["UG","RG","WB"]), n, seed+50), life=10+seed*2, their_life=10+seed*3).g
    att=C.units(g,D.can_attack(g,0)); able=C.ready_blockers(g,1); home=C.ready_blockers(g,0); back=(C.next_attackers(g,1),home)
    t=time.process_time(); C.strike(att,able,g.life[1],g.life[0],back,(),40); note('strike40',t,seed)
    t=time.process_time(); C.strike(att,able,g.life[1],g.life[0],None,(),14); note('strike14',t,seed)
    t=time.process_time(); C.best_blocks(att,able,g.life[1],g.life[0]); note('best_blocks',t,seed)
    t=time.process_time(); C.most_stopped(att,able); note('most_stopped',t,seed)
    g.att=[u.id for u in att]; g.blk={i:[] for i in g.att}
    t=time.process_time(); C.defence(g); note('defence',t,seed)
  print(n,'a side',top)
