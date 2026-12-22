import sys; sys.path.insert(0,'.')
from tests.table.mtg_table import *
import inspect
m = table({"life":14,"board":["Swamp","Forest","Restless Cottage","Llanowar Elves","Sentinel of the Nameless City","Qarsi Revenant"],"hand":["Swamp"]},{"life":11,"board":["Mountain"]*4+["Burnout Bashtronaut","Hired Claw","Sunspine Lynx"]}, bot=lambda: Passer([]))
def do(t):
    a=next(x for x in m.legal() if x.label.startswith(t)); r=m.act(a.id); assert r is None, r
do("Attack them with Sentinel"); do("Attack them with Qarsi"); do("Declare the attack")
for s in m.steps[1:]:
    c=s.board["combat"]; print(s.n if hasattr(s,'n') else '', s.kind, s.label, '|', s.board["step"], c and (c["stage"], len(c["lanes"]), c["result"]))
