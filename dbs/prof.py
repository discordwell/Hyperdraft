import sys,time,random; sys.path.insert(0,'.'); sys.path.insert(0,'scripts/cube')
import play as P
from src.ai.draft import quick
from src.ai.draft.player import Player
from src.ai.draft.drafter import whole
from src.engine import draft_core as D
t0=time.time(); n=0; T=0; mv=0
for seed in range(6):
    d=P.drafted(seed,14,2); lists=(whole(*d[0][:2]),whole(*d[1][:2]))
    for k in range(40):
        g=D.new_game(lists,seed*100+k); g.log=None
        t=time.process_time(); quick.play_out(g,0,random.Random(k)); T+=time.process_time()-t; n+=1; mv+=g.turn
    print(seed,'ms a match',round(1000*T/n,1),'turns',mv/n); T=n=mv=0
