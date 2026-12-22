import sys; sys.path.insert(0,'.')
from tests.table.mtg_table import lay
from src.ai.mtg import combat as C, worth as W
from src.ai.mtg.port import PORT
from src.ai.mtg.bot import Bot
import random
g,me,foe=lay({"life":10,"board":["Gran-Gran",("Hired Claw",{}),"Monument to Endurance"]+["Island"]*7},{"life":23,"board":["Ouroboroid","Llanowar Elves"]+["Swamp"]*6},active="foe",at="main1")
bots={foe:Bot(foe,"hard",random.Random(1)),me:Bot(me,"hard",random.Random(1))}
n=0
while (d:=PORT.decision(g)) and n<30 and d.kind!="block":
    a=bots[d.seat].decide(g,d,PORT); print(d.kind,a.label); PORT.apply(g,a); n+=1
print(d, g.turn_manager.step, [ (e) for e in g.stack.items][:3] if hasattr(g,"stack") else "")
sn=C.snapshot_of(g,foe); 
for u in sn.units: print(u)
att=tuple((a.attacker_id,a.defending_player_id) for a in g.combat_manager.combat_state.attackers)
for b in C.plan_blocks(sn,att,W.SCORE),: print(b)
print(bots[me].decide(g,d,PORT).label, W.life_value(10),W.life_value(6),W.life_value(2))
