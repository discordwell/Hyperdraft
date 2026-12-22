"""fast.py rounds [CONST=v,...] [--cards]: the quick player on both sides; thousands of matches."""
import sys, os, time, collections, random
sys.path.insert(0, os.environ.get("SEA", "/tmp/depths-sim/snap"))
import src.engine.depths_core as C, src.ai.depths.think as T
from src.cards.depths.fleets import FLEETS, CARDS
rounds = int(sys.argv[1]); sets = sys.argv[2] if len(sys.argv) > 2 and "=" in sys.argv[2] else ""
hull = 25
for kv in filter(None, sets.split(",")):
    k, v = kv.split("=")
    if k == "HULL": hull = int(v)
    else: setattr(C, k, int(v))
if hull != 25:
    for f in FLEETS.values(): object.__setattr__(f.flagship, "hull", hull)
def play(a, b, seed):
    sea = C.new_sea((FLEETS[a], FLEETS[b]), seed); used = [set(), set()]; st = collections.Counter()
    while sea.winner is None and sea.turn < 100:
        me = C.to_move(sea); listed = T.different(sea, C.moves(sea)) if sea.shot is None else C.moves(sea)
        now, best = T.value(sea, me) + 0.2, None
        for move in listed:
            if move.kind == "end": continue
            after = sea.copy(); C.do(after, move); worth = T.value(T.answered(after), me)
            if worth > now or sea.shot is not None and best is None: now, best = worth, move
        best = best or C.Move("end"); st[best.kind] += 1
        if best.kind in ("launch", "play"): used[me].add(next(h.card.name for h in sea.sides[me].hand if h.id == best.source))
        if best.kind == "fire": st["dark"] += best.dark; st["flag"] += best.targets[0][0] == "f"
        C.do(sea, best)
    return sea.winner, sea.turn, used, st
t = time.time(); names = list(FLEETS); won = collections.Counter(); pair = collections.defaultdict(lambda: [0, 0]); first = und = n = 0; turns = []; cards = collections.defaultdict(lambda: [0, 0]); st = collections.Counter(); g = collections.Counter()
for r in range(rounds):
    for i, (a, b) in enumerate((a, b) for a in names for b in names):
        w, tu, used, s = play(a, b, 7000 + r * 16 + i); n += 1; turns.append(tu); st.update(s)
        if w is None: und += 1; continue
        first += w == 0
        for side, k in ((0, a), (1, b)):
            g[k] += 1
            for c in used[side]: cards[k, c][w == side] += 1
        if a != b: won[(a, b)[w]] += 1; k = tuple(sorted((a, b))); pair[k][0] += (a, b)[w] == k[0]; pair[k][1] += 1
turns.sort(); T_ = sum(turns); per = n * 6 // 16
print(f"{sets or 'as it is'}: {n} matches {1000*(time.time()-t)/n:.0f} ms each; undecided {und}; first {100*first/n:.0f}%; rounds {turns[n//2]/2:.0f} p90 {turns[int(.9*n)]/2:.0f}; a turn: " + " ".join(f"{k} {st[k]/T_:.2f}" for k in ("launch","play","fire","dark","guard","look","dive","rise")) + f" flag {100*st['flag']/st['fire']:.0f}%")
print("  " + " ".join(f"{k} {100*won[k]/per:.0f}%" for k in names) + " | " + " ".join(f"{a[:4]}-{b[:4]} {100*x/y:.0f}" for (a, b), (x, y) in sorted(pair.items())))
if "--cards" in sys.argv:
    for k in names:
        rows = sorted(((w / max(1, l + w), c, (l + w) / g[k]) for (kk, c), (l, w) in cards.items() if kk == k), reverse=True)
        miss = [c.name for c, _ in FLEETS[k].list if (k, c.name) not in cards]
        print("   ", k, "; ".join(f"{c} {p:.2f}/{100*x:.0f}" for x, c, p in rows), "NEVER" if miss else "", miss or "")
