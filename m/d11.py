import sys; sys.path.insert(0,'.')
from tests.table.mtg_table import *
seen=[]
class B(Passer):
    def decide(s,g,d,port):
        if d.kind=='block':
            L=port.legal(g,d); seen.extend(a.label for a in L); return max(L,key=lambda a:len(a.blocks))
        return super().decide(g,d,port)
m = table({"life":14,"board":["Swamp","Forest","Restless Cottage","Llanowar Elves","Sentinel of the Nameless City","Qarsi Revenant"],"hand":["Swamp"]},{"life":11,"board":["Mountain"]*4+["Burnout Bashtronaut","Hired Claw","Sunspine Lynx"]}, bot=lambda:B([]))
for t in ("Attack them with Sentinel","Attack them with Qarsi","Declare the attack"): do(m,t)
print(seen[-6:]); print([a.label for a in m.legal()][:6])
