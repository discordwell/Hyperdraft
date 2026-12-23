import os,sys,time,cProfile,pstats,random
sys.path.insert(0,os.getcwd()); sys.path.insert(0, os.path.expanduser('$LEAD/reports/bounds/3'))
import full_boards as F
from src.table.patience import Patience,on_the_clock
seed,at=int(sys.argv[1]),int(sys.argv[2])
g,port,bots,pair=F.draft(random.Random(seed))
for k in range(at+1):
    d=port.decision(g); on_the_clock(bots[d.seat],Patience("hard"))
    if k==at:
        p=cProfile.Profile(); t=time.process_time(); p.enable()
    a=bots[d.seat].decide(g,d,port)
    if k==at:
        p.disable(); print(seed,d.kind,round(time.process_time()-t,1),a.id[:80])
        s=pstats.Stats(p); s.sort_stats('cumtime').print_stats(28); s.sort_stats('tottime').print_stats(8); s.print_callers('best_blocks|most_stopped')
    if d.kind=="attack" and seed%2: a=max(port.legal(g,d),key=lambda m:len(m.id))
    port.apply(g,a)
