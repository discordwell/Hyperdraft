import sys, random, time; sys.path.insert(0, sys.argv[1])
from collections import Counter
from src.table.game import Setup, table_game
from src.table.guest import Guest, Seat
from src.table.match import Match
G = sys.argv[2]; R = table_game(G); rng = random.Random(3); ids = [d.id for d in R.decks()]; end = time.monotonic() + 25; n = Counter()
while time.monotonic() < end:
    a, b = rng.choice(ids), rng.choice(ids)
    if R.seat_for(a) is not None and (R.seat_for(a), R.seat_for(b)) != (0, 1): continue
    me = rng.randint(0, 1); m = Match("0" * 16, Setup(G, (a, b), 1 - me, "regular", rng.getrandbits(20), guest=me)); c = Seat(m, Guest("BCDF-2345")); at = 0
    while m.ended is None and len(m.log) < 250:
        ok = [x for x in m.legal(m.mover) if not x.disabled_reason]
        if c.mine:
            if c.rest:
                st = m.seen[c.seat]; last = st[-1]
                if last.by == "foe" and last.kind in R.lets: n[tuple((s.by, s.kind) for s in st[at:])] += 1
                c.rest = []
            good = [x for x in ok if x.kind not in ("end", "pass")] or ok
            c.make([rng.choice(good).id, "never"]) ; at = len(m.seen[c.seat])
        else: m.act(rng.choice(ok).id, m.mover)
print(G, R.lets, n.most_common(12))
