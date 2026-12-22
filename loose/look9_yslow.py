import sys, time, random, threading; sys.path.insert(0, sys.argv[1])
from src.table.game import Setup, table_game
from src.table.guest import Guest, Seat
from src.table.match import Match
from src.table import thinking
from src.ai.yugioh import sense; from src.ai.yugioh.port import move_id
R = table_game("yugioh"); rng = random.Random(int(sys.argv[2])); ids = [d.id for d in R.decks()]; end = time.monotonic() + float(sys.argv[3])
worst = {"think": (0,), "lines": (0,), "report": (0,)}; w = [0.0]; stop = []
def beat():
    while not stop: b = time.monotonic(); time.sleep(.005); w[0] = max(w[0], time.monotonic() - b)
threading.Thread(target=beat, daemon=True).start(); n = 0
real = type(R).lines
def lines(self, *a):
    t = time.monotonic(); r = real(self, *a); e = time.monotonic() - t; worst["lines"] = max(worst["lines"], (round(e - a[3], 2), round(a[3], 2), len(r))); return r
type(R).lines = lines
while time.monotonic() < end:
    a, b = rng.choice(ids), rng.choice(ids); me = rng.randint(0, 1)
    m = Match("0" * 16, Setup("yugioh", (a, b), 1 - me, "regular", rng.getrandbits(20), guest=me)); c = Seat(m, Guest("BCDF-2345")); stopat = rng.randint(0, 120)
    if rng.random() < .3: m.game.duel.lp[:] = [rng.randint(500, 3000), rng.randint(500, 3000)]
    while m.ended is None and (len(m.log) < stopat or not c.mine or not c.worth_thinking()):
        ok = [x.id for x in m.legal(m.mover) if not x.disabled_reason]; q = move_id(sense.quick(m.game.duel, rng)); m.act(q if q in ok else rng.choice(ok), m.mover)
    if m.ended: continue
    t = time.monotonic(); c.report(); worst["report"] = max(worst["report"], (round(time.monotonic() - t, 2),))
    here = rng.choice([x for x in m.legal(c.seat) if not x.disabled_reason]); own = [tuple(m.ahead([here.id], c.seat)["moves"])] * (rng.random() < .5); own = [o for o in own if o]
    t = time.monotonic(); thinking.think(c, 4.0, own); worst["think"] = max(worst["think"], (round(time.monotonic() - t, 2), len(m.log))); n += 1
print(n, "looks of 4 s; longest", worst, "another thread waited at most", round(w[0], 2))
