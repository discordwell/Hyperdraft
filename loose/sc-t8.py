import sys, os; sys.path.insert(0, os.path.expanduser('~/lab/strong-clankers')); from guest import *
from src.ai.clankers.port import deal_hidden
from src.ai.clankers import bot as B
m, ch = open_('forge', 'mirth', 11); bots(m); R = m.rules
s = m.game.state; me = 0; print(s.turn, s.phase, [s.names[x].name for x in s.seats[0].hand])
lines = R.lines(m.game, ch.seat, ch.deck, 1.2, 5); print([[a.id for a in l] for l in lines])
b = B.Bot(ch.seat, B.HARD, random.Random(1))
for line in lines:
    w = C.clone(s); w.log = None; deal_hidden(w, me, random.Random(3)); b._play(w, [x.id for x in line]); print('after line', w.turn, w.phase, C.to_move(w), [w.names[x].name for x in w.seats[0].hand], w.seen)
    n = 0; bots_ = [B.Bot(q, B.QUICKEST, random.Random(1), sees=True) for q in C.SEATS]
    while (who := C.to_move(w)) is not None and w.turn < 4:
        mv = bots_[who[0]].move(w); print('  ', w.turn, who, mv); C.do(w, mv); n += 1
print(ch.make([telling.short(x.id) for x in lines[0]])); bots(m); s = m.game.state
print(s.turn, s.phase, C.to_move(s), s.seats[0].compute, [(s.names[x].name, s.names[x].cost) for x in s.seats[0].hand]); print([(a.id, a.disabled_reason) for a in m.legal(ch.seat)])
