import sys; sys.path.insert(0,'/tmp/kin')
from abl import *
def pol(v):
    def pick(st,rng):
        Q.DEVOUR=v
        try: return Q.pick(st,rng)
        finally: Q.DEVOUR=0
    return pick
for v in (1,2,6,-2,12): 
    Q.STAT[:]=[0,0]; print(v,round(duel(pol(v),600),3),Q.STAT)
