import sys; sys.path.insert(0,'~/wt/strong-mtg')
from src.ai.mtg import registry as R
from src.ai.mtg.port import PORT
from src.engine.types import ZoneType
n=0
for seed in range(12):
    g=R.deal(seed,"simic_ouroboroid_netdeck","azorius_simulacrum_netdeck"); PORT.start(g)
    for o in g.state.objects.values():
        if o.name=="Marang River Regent": n+=1; print(seed,o.zone.name,len(o.state.activated_abilities or []),end=" ; ")
print()
