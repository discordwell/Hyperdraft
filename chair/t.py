import sys; sys.path.insert(0,"/tmp/chair"); sys.argv=["x"]
from fin_probe import *
m=R.build_match(1,"Bull Run","Bear Raid",R.BOTS["hard"](1,"a"),R.BOTS["hard"](2,"b"))
from src.ai.finance.search import Level
import cProfile,pstats
for lv in (Level(2,60,0,0,1),Level(1,20,0,0,1),Level(1,8,0,0,1)):
    LEVELS["regular"]=lv; t=time.process_time(); w=[playout(m.game.copy(),s) for s in range(4)]; print(lv,(time.process_time()-t)/4,w,flush=True)
LEVELS["regular"]=Level(2,60,0,0,1)
p=cProfile.Profile(); p.enable(); playout(m.game.copy(),5); p.disable(); pstats.Stats(p).sort_stats("tottime").print_stats(14)
