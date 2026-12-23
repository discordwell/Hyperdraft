import random, sys
sys.path.insert(0, "."); sys.path.insert(0, "~/wt/mend2-scp")
from tests.table.test_match import enabled, _Random
from src.table.game import Setup, table_game
from src.table.match import Match
from src.engine import faults
rules = table_game("scp"); decks = [d.id for d in rules.decks()]
for legal in (False, True):
    broke, played = [], 0
    for seed in range(1, 26 if not legal else 200):
        rng = random.Random(seed); a, b = rng.choice(decks), rng.choice(decks)
        seat = rules.seat_for(a)
        if legal and seat == rules.seat_for(b): continue
        m = Match("0" * 16, Setup("scp", (a, b) if seat == 0 else (b, a), seat, "regular", seed)); played += 1
        m.bots = {p: _Random(seed) for p in m.bots}
        for _ in range(80):
            while m.foe_step(): pass
            if m.ended is not None: break
            m.act(rng.choice(enabled(m)).id)
        if m.faults: broke.append((seed, m.setup.decks, m.faults[0]))
    print("decks of two sides" if legal else "as the script dealt them", played, "matches, broke:", broke)
