import sys; sys.path.insert(0,'$LEAD/reports/hearthstone')
from sim import *
import cProfile,pstats
def go():
    for i,(a,b) in enumerate([('Mage','Warrior'),('Hunter','Paladin'),('Rogue','Priest'),('Shaman','Druid'),('Warlock','Mage')]):
        t=time.time(); bots=[B.Bot(0,FAST,random.Random(i)),B.Bot(1,FAST,random.Random(i+9))]
        g=play(a,b,i,bots); print(a,b,g.winner,g.turn,g.cause,[ (s.life,len(s.hearth),len(s.hand)) for s in g.sides],round(time.time()-t,2))
p=cProfile.Profile(); p.runcall(go); pstats.Stats(p).sort_stats('tottime').print_stats(18)
