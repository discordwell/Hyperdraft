import sys; sys.path.insert(0,'$LEAD/reports/hearthstone')
from sim import *
import cProfile,pstats
def run():
    n=0
    for s in range(3):
        play(CLASSES[s],CLASSES[s+4],s,[B.Bot(0,'hard',random.Random(1)),B.Bot(1,'hard',random.Random(2))])
t=time.time(); run(); print('plain',time.time()-t)
p=cProfile.Profile(); p.runcall(run); pstats.Stats(p).sort_stats('tottime').print_stats(22)
