import sys,random,time; sys.path.insert(0,"~/wt/mtg-control")
from tests.table.mtg_table import lay
from tests.ai.mtg.test_bounds import GROUND
from src.ai.mtg.bot import Bot
from src.ai.mtg.port import PORT
from src.ai.core.uncollected import uncollected
from src.table.patience import Patience
import resource
fly=["Deep-Cavern Bat"]*3+["Qarsi Revenant","Marang River Regent","Quantum Riddler"]
for you,foe in ((GROUND,GROUND),(GROUND+fly,GROUND+fly)):
    lands=["Forest"]*5+["Breeding Pool"]*4
    game,me,_=lay({"board":lands+you,"hand":["Ouroboroid","Quantum Riddler","Nature's Rhythm","Llanowar Elves","Craterhoof Behemoth"],"library":["Ouroboroid","Forest"]*10},{"board":lands+foe+["Ugin, Eye of the Storms"],"hand":["Ouroboroid","Get Lost","No More Lies"],"library":["Ouroboroid","Forest"]*10,"life":200})
    b=Bot(me,"hard",random.Random(1)); b.clock=Patience("hard"); T=time.monotonic(); n=0
    with uncollected():
        while (d:=PORT.decision(game)) is not None and d.seat==me and n<12:
            t=time.monotonic(); a=b.decide(game,d,PORT); print(len(you),d.kind,a.label[:60],"%.2f s"%(time.monotonic()-t)); PORT.apply(game,a); n+=1
    print("whole %.1f s, %d MB"%(time.monotonic()-T,resource.getrusage(resource.RUSAGE_SELF).ru_maxrss//1024))
