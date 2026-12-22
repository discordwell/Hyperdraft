import sys, random, time, itertools; sys.path.insert(0, sys.argv[1])
from types import SimpleNamespace
from src.table.game import Setup, table_game
from src.table.match import Match
from src.ai.mtg import advice
import src.table.games.mtg as M
if sys.argv[3] == "late":
    n = itertools.count(0, 10); advice.time = SimpleNamespace(monotonic=lambda: next(n))
caps = []
import logging, traceback
class H(logging.Handler):
    def emit(self, r):
        if "iteration cap" in r.getMessage():
            f = sys._getframe(); s = []
            while f: s.append(f"{f.f_code.co_filename.split('/')[-1]}:{f.f_lineno}:{f.f_code.co_name}"); f = f.f_back
            caps.append(" < ".join(s[6:26]))
logging.getLogger().addHandler(H())
R = table_game("mtg"); rng = random.Random(int(sys.argv[2])); ids = [d.id for d in R.decks()]; end = time.monotonic() + 70; seen = empty = 0
while time.monotonic() < end:
    m = Match("0" * 16, Setup("mtg", (rng.choice(ids), rng.choice(ids)), 0, "regular", rng.getrandbits(20), guest=1))
    while m.ended is None and len(m.log) < 150 and time.monotonic() < end:
        ok = [x for x in m.legal(m.mover) if not x.disabled_reason and x.kind not in R.asides] or [x for x in m.legal(m.mover) if not x.disabled_reason]
        if len(ok) > 1 and rng.random() < .5:
            s = m.mover; dk = m.setup.decks[m.seats.index(s)]; seed = rng.getrandbits(20)
            t0 = time.monotonic(); caps.clear(); got = R.lines(m.game, s, dk, 0.09, seed); seen += 1
            if caps or time.monotonic() - t0 > 2:
                g = m.game; bf = [g.state.objects[o].name for o in g.state.zones["battlefield"].objects]
                print("SLOW", round(time.monotonic() - t0, 1), "s caps", len(caps), "turn", g.state.turn_number, R.port.decision(g).kind, len(bf), sorted(set(bf))[:40], [[a.label for a in l] for l in got][:3]); print(caps[0] if caps else "")
            if not got:
                empty += 1
                w = advice.ways(m.game, s, dk, 0.09, seed, 7)
                if empty < 6: print("EMPTY", R.port.decision(m.game).kind, [[(k, a.id, a.label) for k, a in x] for x in w][:2], [x.id for x in ok][:8])
        good = [x for x in ok if x.kind == "land"] or [x for x in ok if x.kind == "cast"] if rng.random() < .75 else []
        m.act(rng.choice(good or ok).id, m.mover)
print(sys.argv[3], seen, "asked", empty, "without a line")
