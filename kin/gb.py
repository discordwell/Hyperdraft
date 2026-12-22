import sys; sys.path.insert(0,'/tmp/kin')
from abl import *
def pol(v):
    def pick(st,rng):
        Q.GB=v
        try: return Q.pick(st,rng)
        finally: Q.GB=1.0
    return pick
print(os.path.basename(ROOT),[(v,round(duel(pol(v),720),3)) for v in (-9,-2,-.5,3,9)],flush=True)
