"""Every claimed number played out by hand: all blows at the hero, then (or before) the card out of the fire. Only where no Taunt stands before the hero."""
import sys, os, random, collections; sys.path.insert(0, os.getcwd())
from src.table.games import hearthstone as H
from src.ai.hearthstone import registry
from src.ai.hearthstone.port import deal, PORT, SEATS
from src.ai.hearthstone.win import veiled
from src.engine.hearthstone_core import Move, END, TAUNT
def blows(g, me):
    foe = 1 - me
    for _ in range(20):
        hits = [m for m in g.legal() if m.kind == 'attack' and m.target == g.sides[me].hero_id] if g.ask is None else [m for m in g.legal() if m.kind == 'pick'][:1]
        if not hits or g.over: return
        g.do(hits[0])
def most(g, me):
    """the best of: card first or last, any target, any answer"""
    best = 0
    def answered(n):
        if n.over or n.ask is None or n.ask.seat == me: return [n]
        out = []
        for p in n.legal():
            x = n.clone(); x.do(p); out += answered(x) if len(out) < 200 else []
        return out
    for first in (True, False):
        w = g.clone()
        if not first: blows(w, me)
        for t in [m for m in w.legal() if m.kind == 'take']:
            n = w.clone(); n.do(t)
            for p in [m for m in n.legal() if m.kind == 'play' and m.src == t.src]:
                x = n.clone(); x.do(p)
                for y in answered(x):
                    if first: blows(y, me)
                    best = max(best, y.sides[me].hurt)
    return best
ok, off = 0, []
for k in range(int(sys.argv[1])):
    r = random.Random(1000 + k); a, b = r.choice(registry.CLASSES), r.choice(registry.CLASSES); game = deal(a, b, k)
    for _ in range(400):
        d = PORT.decision(game)
        if d is None: break
        g = game.core; me = g.active
        if g.ask is None and g.phase == 'main' and r.random() < .3:
            w, _ = veiled(g, me); s = w.sides[me]; s.hearth = [x._replace(down=False) for x in s.hearth]; s.life = 500; w.do(END); w.sides[1 - me].hand = w.sides[1 - me].hand[:7]; s.hurt = 0
            if not any(m.kw & TAUNT for m in s.board):
                sword, (fire, by) = H._threat(w, me), H._fire(w, me)
                y = w.clone(); blows(y, me); alone = y.sides[me].hurt
                got = max(alone, most(w, me)); 
                if got == sword + fire: ok += 1
                else: off.append((k, sword, fire, alone, got, by and next(x.card.d.name for x in w.sides[1 - me].hearth if str(x.card.id) == by), [x.card.d.name for x in w.sides[1 - me].hearth if not x.down]))
        acts = PORT.legal(game, d)
        if r.random() < .5 and len(acts) > 1: acts = [x for x in acts if x.kind != 'end'] or acts
        PORT.apply(game, r.choice(acts))
print('just as said', ok, 'otherwise', len(off)); [print(x) for x in off[:25]]
