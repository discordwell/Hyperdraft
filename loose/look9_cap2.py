import sys, random, time, logging; sys.path.insert(0, sys.argv[1])
from src.table.game import Setup, table_game
from src.table.match import Match
caps = []
class H(logging.Handler):
    def emit(self, r):
        if "iteration cap" in r.getMessage():
            f = sys._getframe(); s = []
            while f: s.append(f"{f.f_code.co_filename.split('/')[-1]}:{f.f_lineno}:{f.f_code.co_name}"); f = f.f_back
            caps.append(" < ".join(s[6:22]))
logging.getLogger().addHandler(H())
R = table_game("mtg"); end = time.monotonic() + 100
rng = random.Random(1); ids = [d.id for d in R.decks()]; n = 0
while time.monotonic() < end:
    setup = Setup("mtg", (rng.choice(ids), rng.choice(ids)), 0, "regular", rng.getrandbits(20), guest=1)
    m = Match("0" * 16, setup); n += 1
    while m.ended is None and len(m.log) < 150 and time.monotonic() < end:
        ok = [x for x in m.legal(m.mover) if not x.disabled_reason and x.kind not in R.asides] or [x for x in m.legal(m.mover) if not x.disabled_reason]
        if len(ok) > 1 and rng.random() < .5: rng.getrandbits(20)
        good = [x for x in ok if x.kind == "land"] or [x for x in ok if x.kind == "cast"] if rng.random() < .75 else []
        a = rng.choice(good or ok); t = time.monotonic(); caps.clear(); m.act(a.id, m.mover); t = time.monotonic() - t
        if t > 1 or caps:
            g = m.game; print("ACT", a.id, a.label, round(t, 1), "s caps", len(caps), setup.decks, "turn", g.state.turn_number, "table", sorted(g.state.objects[o].name for o in g.state.zones["battlefield"].objects)[:30], caps[:1]); sys.stdout.flush()
print(n, "matches")
