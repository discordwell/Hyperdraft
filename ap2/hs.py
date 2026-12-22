import sys, json; sys.path.insert(0,"~/wt/printed-mtg-2")
from src.ai.core import bench; from src.ai.core.bench import Caps
from src.ai.mtg import registry as R, port as P
R.CAPS=Caps(turns=12, decisions=R.CAPS.decisions)
log=[]
real=P.MTGPort.apply
def apply(self, game, a):
    n=len(game.state.event_log)
    log.append(("A",a.label,len(self.legal(game,self.decision(game)))))
    r=real(self,game,a)
    for e in game.state.event_log[n:]:
        o=game.state.objects.get(e.payload.get('object_id')) or game.state.objects.get(e.source)
        log.append((e.type.name,o.name if o else None))
    return r
P.MTGPort.apply=apply
r=bench.run(R,'random','random',1)
for x in log: print(x)
