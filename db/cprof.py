import sys,time,random,cProfile,pstats; sys.path.insert(0,'.'); sys.path.insert(0,'scripts/cube')
import play as P
from src.ai.draft import quick
from src.ai.draft.drafter import whole
from src.engine import draft_core as D
gs=[]
for seed in range(4):
    d=P.drafted(seed,14,2); lists=(whole(*d[0][:2]),whole(*d[1][:2]))
    for k in range(6):
        g=D.new_game(lists,seed*100+k); g.log=None; gs.append((g,k))
def go():
    for g,k in gs: quick.play_out(g,0,random.Random(k))
pr=cProfile.Profile(); pr.runcall(go); pstats.Stats(pr).sort_stats('cumtime').print_stats(45)
