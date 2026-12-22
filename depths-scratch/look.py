import sys; sys.path.insert(0,'~/wt/depths')
import random
from src.table.match import Match
from src.table.game import Setup
from src.table import telling
from src.table.guest import *
m=Match("x",Setup("depths",("silent","carrier"),0,"regular",3))
b=m.rules.bot(m.you,"silent","regular",1)
for i in range(int(sys.argv[1])):
    if m.bot_to_move: m.foe_step(); continue
    if m.mover is None: break
    m.act(b.decide(m.game,m.rules.port.decision(m.game),m.rules.port).id)
print(m.rules.tell(m.board()))
print(telling.listed(m.legal()))
for line in m.rules.lines(m.game,m.you,"silent",3,1): print([a.label for a in line])
a=[a for a in m.legal() if not a.disabled_reason][0]
print(telling.changes(m.board(), m.preview(a.id)["board"]))
print(m.rules.unseen(m.game,m.you,"p2"))
for s in m.steps[-12:]: print(s.by, s.label)
