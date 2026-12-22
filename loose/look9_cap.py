import sys, random, time, traceback; sys.path.insert(0, sys.argv[1])
from src.table.game import Setup, table_game
from src.table.match import Match
from src.ai.mtg import port as P
R = table_game("mtg"); rng = random.Random(2); ids = [d.id for d in R.decks()]; end = time.monotonic() + 80
hits = [0]; real = P._close_window
cap = [0]
import builtins; op = builtins.print
def pr(*a, **k):
    if a and "iteration cap" in str(a[0]): cap[0] += 1; return
    op(*a, **k)
builtins.print = pr
import logging
class H(logging.Handler):
    def emit(self, r):
        if "iteration cap" in r.getMessage(): cap[0] += 1
logging.getLogger().addHandler(H())
slow = []
while time.monotonic() < end:
    m = Match("0" * 16, Setup("mtg", (rng.choice(ids), rng.choice(ids)), 0, "regular", rng.getrandbits(20), guest=1))
    while m.ended is None and len(m.log) < 150 and time.monotonic() < end:
        ok = [x for x in m.legal(m.mover) if not x.disabled_reason and x.kind not in R.asides] or [x for x in m.legal(m.mover) if not x.disabled_reason]
        if len(ok) > 1 and rng.random() < .5:
            s = m.mover; dk = m.setup.decks[m.seats.index(s)]; seed = rng.getrandbits(20); c0 = cap[0]
            t = time.monotonic(); R.lines(m.game, s, dk, 0.09, seed); e1 = time.monotonic() - t; c1 = cap[0]
            t = time.monotonic(); R.try_line(m.game, s, (ok[0],), seed); e2 = time.monotonic() - t
            if e1 > 1.5 or e2 > 1 or cap[0] > c0: slow.append((round(e1, 1), c1 - c0, round(e2, 1), cap[0] - c1, m.game.state.turn_number, m.setup.decks, len(m.game.state.zones["battlefield"].objects)))
        good = [x for x in ok if x.kind == "land"] or [x for x in ok if x.kind == "cast"] if rng.random() < .75 else []
        m.act(rng.choice(good or ok).id, m.mover)
op(len(slow), "slow:"); [op(x) for x in sorted(slow, key=lambda x: -max(x[0], x[2]))[:8]]
