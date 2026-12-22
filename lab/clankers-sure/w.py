import base,sys,json,time
from base import *
from src.ai.clankers import exact as X
import gen
r=gen.one(int(sys.argv[1])); N=int(sys.argv[2])
for u in r['turns']:
    s=up(u['start']); me=u['seat']; w=X.sight(s,me); e=X.Exact(me,N); t=time.time(); got=e.solve(w); dt=time.time()-t
    end=u['end']; won=end['phase']=='over' and end['winner']==me
    print(u['turn'],C.SEATS[me],'foe life',s.seats[1-me].life,'->',end['seats'][1-me]['life'],'WON' if won else '','| exact',got,'opened',e.opened,'short' if e.short else '',round(dt,2))
