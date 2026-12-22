import sys,os; sys.path.insert(0,os.getcwd())
from tests.table.mtg_table import *
from src.ai.core.fork import fork
from src.ai.mtg import port as P
class Hitter(Passer):
    def decide(self, game, d, port):
        if d.kind=="attack": return max(port.legal(game,d), key=lambda a: len(a.attackers))
        return super().decide(game,d,port)
m=table({"board":["Llanowar Elves","Llanowar Elves","Mountain","Promising Vein","Forest"],"hand":["Shock"]},{"board":["Badgermole Cub", "Llanowar Elves"]},active="foe",bot=Hitter)
while m.ask()!="block": print(m.ask(), m.board()["step"]); m.act("pass"); foe_moves(m)
print(m.ask(), P.MTGPort.decision(m.rules.hand,m.game))
for a in m.legal():
    r=m._port(m.you).apply(fork(m.game),a)
    if a.kind!="stop": print(a.kind,a.id,a.label,a.disabled_reason,r.ok,r.reason)
g=[a for a in m.legal() if a.kind=="guard"][0]; print(m.act(g.id)); 
do(m,"Declare the blocks")
for s in m.steps: print(s.by,s.kind,s.label)
print(m.board()["you"]["life"], names(m,"you","graveyard"))
