import sys,time,random; sys.path.insert(0,'.'); sys.path.insert(0,'scripts/cube')
import play as P
from src.ai.draft import quick
from src.ai.draft.drafter import whole
from src.ai.draft.words import Words
from src.engine import draft_core as D
d=P.drafted(5,14,2); lists=(whole(*d[0][:2]),whole(*d[1][:2])); print(lists)
g=D.new_game(lists,503); g.log=None; t=0
while g.over is None and g.turn<16:
    m=quick.move(g,random)
    if g.turn!=t: t=g.turn; print('---',t,g.life,[len(h) for h in g.hand],[g.obj[i].card.name for i in g.bf if not g.obj[i].card.land])
    if m!=D.PASS: print(g.ask.kind,g.ask.seat,Words(g,g.ask.seat).move(m))
    D.apply(g,m)
