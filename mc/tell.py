import sys; sys.path.insert(0,'~/wt/minecraft')
from src.table.match import Match
from src.table.game import Setup
from src.table.guest import *
from src.table import telling
m=Match("0"*16,Setup("minecraft",("horrors","builder"),0,"hard",int(sys.argv[1])))
import random
bot=m.rules.bot("p1","horrors","hard",3); n=0
while m.ended is None and n<int(sys.argv[2]):
    if m.foe_step(): continue
    d=m.rules.port.decision(m.game); a=bot.decide(m.game,d,m.rules.port); assert m.act(a.id) is None; n+=1
b=m.board(); print(m.rules.tell(b)); print(telling.listed(m.legal())); print(*telling.texts(b,set()),sep="\n")
print([ (s.by,s.label) for s in m.steps[-12:]]); print(m.steps[-1].beats, m.steps[-2].beats)
