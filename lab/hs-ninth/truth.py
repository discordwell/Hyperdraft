"""The sword (and the flame beside it) against a search through every order of blows, power and the one card out of the fire, by the rules."""
import sys, os, random, collections
sys.path.insert(0, os.getcwd()); sys.path.insert(0, os.path.dirname(__file__))
from speed import positions
from src.engine.hearthstone_core import *
from src.table.games import hearthstone as H
from src.ai.hearthstone.win import _unknown
CAP = 6000
def look(g):
    return tuple((s.life, s.armor, s.mana, s.power_used, s.tended, s.swings, s.hero_atk, tuple(s.blade), s.hurt, s.hero_frozen, tuple((m.id, m.key, m.atk, m.hp, m.kw, m.temp, m.sick, m.swings, m.frozen) for m in s.board), tuple(x.card.id for x in s.hearth), tuple(c.id for c in s.hand)) for s in g.sides) + (g.ask.ids if g.ask else (),)
def best(w, seat, fire):
    foe = 1 - seat; hurt = w.sides[seat].hurt; own = {x.card.id for x in w.sides[foe].hearth if not x.down}
    w = w.clone(); w.sides[foe].hand = w.sides[foe].hand[:9]
    seen, stack, top, line = set(), [(w, ())], 0, ()
    while stack and len(seen) < CAP:
        g, how = stack.pop(); k = look(g)
        if k in seen: continue
        seen.add(k); n = g.sides[seat].hurt - hurt
        if n > top: top, line = n, how
        if g.over or g.seat != foe: continue
        for m in g.legal():
            if m.kind in ("end", "burn"): continue
            if m.kind == "take" and (not fire or m.src not in own): continue
            if m.kind == "play" and m.src not in own: continue
            if m.kind == "pick" and any(c.id == m.src and _unknown(c) for c in g.ask.cards): continue
            x = H._surely(g, m)
            if x is not None: stack.append((x, how + ((m.kind, CARDS[next((c.key for s in g.sides for c in [*s.board, *s.hand, *(y.card for y in s.hearth)] if c.id == m.src), "Mage")].name if m.kind != "power" else "", m.target == g.sides[seat].hero_id),)))
    return top, len(seen) >= CAP, line
if __name__ == "__main__":
    n = wrong = big = 0; off = collections.Counter()
    for i, g in enumerate(positions(int(sys.argv[1]))):
        if i % 5 or g.core.phase != "main": continue
        for seat in (0, 1):
            w = H._strikers(g.core, seat, seat)
            if w is None: continue
            t = H._most(w, seat); f = H._fire(w, seat, t)
            a, ca, la = best(w, seat, False)
            if len(sys.argv) > 2: b, cb, lb = best(w, seat, True)
            else: b, cb, lb = t + f[0], False, ()
            n += 1; big += ca or cb
            full = w.sides[seat].life + w.sides[seat].armor; whole = t + f[0]
            t, a, b, whole = (min(full, x) for x in (t, a, b, whole)); f = (whole - t, f[1])
            if a != t or (b != t + f[0] and not (cb and b < t + f[0])):
                wrong += 1; off[(a - t > 0) - (a - t < 0), (b - t - f[0] > 0) - (b - t - f[0] < 0)] += 1
                if wrong <= 25: print(f"seat {seat} active {g.core.active} {w.sides[1-seat].cls} on {w.sides[seat].cls}: sword {t} true {a} {'(cut)' if ca else ''} | with fire {t + f[0]} true {b} {'(cut)' if cb else ''}\n   {la if a != t else lb}\n   them {[(m.key, w.attack_of(1-seat, m), m.hp, m.sick) for m in w.sides[1-seat].board]} me {[(m.key, m.hp, m.kw) for m in w.sides[seat].board]}")
    print(n, "positions,", wrong, "wrong", dict(off), big, "cut short")
