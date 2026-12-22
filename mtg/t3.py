import sys; sys.path.insert(0,'~/wt/mtg')
from tests.table.mtg_table import *
m = table({"board": ["Swamp"] * 2+["Doomsday Excruciator"], "hand": ["Requiting Hex"]}, {"board": ["Mountain"]*4+["Soulstone Sanctuary"]}, bot=lambda: Passer(["Soulstone Sanctuary"]), active="foe")
from tests.table.mtg_table import *
print(labels(m)[:8], names(m,'foe','creatures'))
do(m,"End turn") if any(l.startswith("End turn") for l in labels(m)) else None
b=m.board(); print(b['step'],b['active'],labels(m)[:8])
m = table({"board": ["Swamp"] * 2+["Doomsday Excruciator"], "hand": ["Requiting Hex"]}, {"board": ["Llanowar Elves"]+["Soulstone Sanctuary"]})
from src.ai.mtg.port import PORT
g=m.game if hasattr(m,'game') else None
print([k for k in vars(m) if 'game' in k or 'world' in k])
