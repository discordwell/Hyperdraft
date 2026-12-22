"""print what a guest sees at a few points of a match"""
import sys; sys.path.insert(0,'~/wt/scp')
import random
from src.table.match import Match
from src.table.game import Setup
from src.table import telling
from src.table.guest import Seat, Guest, new_code
m=Match('1'*16, Setup('scp',('corridor','serpent'),0,'regular',int(sys.argv[1]),{},1)); r=random.Random(int(sys.argv[1]))
print(m.seats, m.mover)
from src.ai.scp import quick
want=int(sys.argv[2])
for i in range(want):
    if m.ended: break
    s=m.game.site; mv=quick.pick(s,r); a=next(x for x in m.legal(m.mover) if x.id==m.rules.hand.action(s,mv).id); print(m.mover, a.label, '|', m.rules.heard(m.game,a)); e=m.act(a.id,m.mover); assert e is None,e
b=m.board(seat=m.mover)
print(m.rules.tell(b)); print(telling.listed(m.legal(m.mover)))
for l in m.rules.lines(m.game,m.mover,'x',5,1): print(' > ','; '.join(a.label for a in l))
