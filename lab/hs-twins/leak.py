"""Two true matches of Nine Fires that look the same to a seat, with other hidden cards: the lines and the sure win must be the same."""
import random, sys, time
sys.path.insert(0, sys.argv[1]); from src.table.games.hearthstone import GAME; from src.ai.hearthstone.port import deal, redeal, SEATS, HAND
from src.ai.hearthstone.bot import quick_turn; from src.ai.hearthstone.judge import judge; from src.cards.hearth.decks import CLASSES
from src.engine.hearthstone_core import Move
import src.table.games.hearthstone as M; M.Hearthstone._dealt = staticmethod(lambda game, seat, seed: game.copied())
part, secs = int(sys.argv[2]), float(sys.argv[3]); end = time.monotonic() + secs; rng = random.Random(part * 7919)
names = [c for c in sorted(CLASSES)]; n = bad = wins = traps = 0; inf = float('inf')
while time.monotonic() < end:
    a, b = rng.choice(('Hunter', 'Mage', 'Paladin')), rng.choice(('Hunter', 'Mage', 'Paladin')); game = deal(a, b, rng.randrange(10**6)); g = game.core
    while g.phase == "mulligan": g.do(Move("done"))
    for _ in range(rng.randrange(4, 12)):
        if g.over: break
        h = quick_turn(g, judge()); 
        if h.over: break
        if h.ask is None: h.do(Move("end"))
        g = game.core = h
    if g.over or g.ask is not None or g.phase != "main": continue
    me = g.seat; foe = 1 - me; seat = SEATS[me]
    twins = []
    for s in (1, 2):
        t = game.copied(); redeal(t.core, me, random.Random(rng.randrange(10**9))); twins.append(t)
    keys = lambda t: ([c.key for c in t.core.sides[foe].hand], [x.card.key for x in t.core.sides[foe].hearth], [c.key for c in t.core.sides[foe].deck], [c.key for c in t.core.sides[me].deck])
    down = lambda t: sorted(x.card.key for x in t.core.sides[foe].hearth)
    if down(twins[0]) == down(twins[1]): continue
    traps += [x.card.key for x in twins[0].core.sides[foe].hearth] != [x.card.key for x in twins[1].core.sides[foe].hearth]
    low = rng.random() < .5
    if low:
        for t in twins: t.core.sides[foe].life = min(t.core.sides[foe].life, 9) if hasattr(t.core.sides[foe], 'life') else t.core.sides[foe].life
    said = [([[(x.id, x.label) for x in l] for l in GAME.lines(t, seat, names[0], 1e9, 5)], [(x.id, x.label) for x in GAME.sure(t, seat, 1e9, 5)]) for t in twins]
    n += 1; wins += bool(said[0][1])
    if said[0] != said[1]:
        bad += 1
        if bad < 3: print("DIFFERENT", a, b, "seat", seat, keys(twins[0])[1], keys(twins[1])[1], [str(x)[:300] for x in said])
print(f"part {part}: {n} twins, {bad} different, {wins} with a sure win, {traps} with other face-down stones", flush=True)
