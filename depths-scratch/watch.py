"""watch.py deckA deckB seed [levelA levelB]: one match move by move."""
import sys, time, random
sys.path.insert(0, "~/wt/depths"); sys.path.insert(0, "/tmp/depths-scratch/lib")
from src.ai.depths.registry import BOTS
from src.ai.depths.port import PORT, new_game, words
from src.cards.depths.fleets import FLEETS
from src.engine import depths_core as C
a, b, seed = sys.argv[1], sys.argv[2], int(sys.argv[3])
la, lb = (sys.argv[4:6] + ["hard", "hard"])[:2] if len(sys.argv) > 5 else ("hard", "hard")
g = new_game((FLEETS[a], FLEETS[b]), seed)
bots = {"p1": BOTS[la](seed, a)("p1"), "p2": BOTS[lb](seed + 1, b)("p2")}
turn = 0; slow = {"p1": [], "p2": []}
def show():
    s = g.sea
    for i in (0, 1):
        side = s.sides[i]
        w = "; ".join(f"{C.DEPTH_NAMES[d][:5]}: " + ", ".join(f"{x.card.name} {s.power(x)}/{x.left}{'' if s.seen(x) else ' dark'}" for x in s.of(i) if x.depth == d) for d in range(5) if any(x.depth == d for x in s.of(i)))
        print(f"   {'AB'[i]} T{side.torpedoes} S{side.sonar} hand[{', '.join(h.card.name for h in side.hand)}] {w}")
while True:
    d = PORT.decision(g)
    if d is None: break
    if g.sea.turn != turn:
        turn = g.sea.turn; print(f"\n-- turn {turn} (round {g.sea.round}, light {C.DEPTH_NAMES[g.sea.light]}) {'AB'[g.sea.active]} = {[a, b][g.sea.active]}"); show()
    t = time.time(); m = bots[d.seat].decide(g, d, PORT); slow[d.seat].append(time.time() - t)
    print(f"  {'A' if d.seat == 'p1' else 'B'}: {m.label}")
    r = PORT.apply(g, m); assert r.ok
    if turn > 60: break
print(PORT.outcome(g)); print({k: (round(max(v), 2), round(sum(v) / g.sea.turn * 2, 2)) for k, v in slow.items()})
