import sys; sys.path.insert(0,'~/wt/mtg-balance')
from tests.table.mtg_table import lay
from src.ai.mtg import port as P
from src.ai.mtg.port import PORT
from src.ai.mtg.bot import Bot
import random
g,me,foe=lay({"life":15,"hand":["Steam Vents"],"board":["Gran-Gran","Stormchaser's Talent"]+["Island"]*3,"graveyard":["Combustion Technique"]},{"life":17,"board":["Ouroboroid"]+["Forest"]*3})
for a in P.priority_actions(g,me): print(a.id[:80],a.kind,a.label[:90],a.disabled_reason)
b=Bot(me,"hard",random.Random(1))
while (d:=PORT.decision(g)) and d.seat==me and d.kind in("main","choice","target"):
    a=b.decide(g,d,PORT); print(d.kind,a.label); 
    if a.id=="pass": break
    PORT.apply(g,a)
print(g.state.players[me].life)
