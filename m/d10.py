import sys; sys.path.insert(0,'.')
from tests.table.mtg_table import *
from src.ai.mtg.bot import *
import src.table.games.mtg as G
m = table({"life":14,"board":["Swamp","Forest","Restless Cottage","Llanowar Elves","Sentinel of the Nameless City","Qarsi Revenant"],"hand":["Swamp"]},{"life":11,"board":["Mountain"]*4+["Burnout Bashtronaut","Hired Claw","Sunspine Lynx"]})
def do(t):
    a=next((x for x in m.legal() if x.label.startswith(t)),None)
    if not a: print([x.label for x in m.legal()]); raise SystemExit
    r=m.act(a.id); assert r is None, r
do("Attack them with Sentinel"); do("Attack them with Qarsi"); do("Declare the attack")
for _ in range(12):
    if m.now.mover in m.bots: m.foe_step(); continue
    L=[x.label for x in m.legal()]; print('MINE', L[:6]);
    if any(s.kind=='damage' for s in m.steps): break
    do(next(x for x in L if x.startswith(('Go on','Damage','Let'))) if any(x.startswith(('Go on','Damage','Let')) for x in L) else L[-1])
for s in m.steps[1:]:
    b=s.board; c=b["combat"]; print(s.by, s.kind, repr(s.label), '|', b["step"], c and (c["stage"], len(c["lanes"])), b["foe"]["life"], b["you"]["life"], {x["name"]:x.get("damage") for x in b["cards"].values() if x.get("damage")}, [x.get('kind') for x in s.beats])
