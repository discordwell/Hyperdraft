"""Q3: odd texts and moves, in `make`, in what waits (`rest`), between the other side's answers."""
import sys, random, time; sys.path.insert(0, sys.argv[1])
from src.table.game import Setup, table_game
from src.table.guest import Guest, Seat
from src.table.match import Match
G = sys.argv[2]; R = table_game(G); rng = random.Random(int(sys.argv[3])); ids = [d.id for d in R.decks()]
bad = ["\x1b[31mred\x07", "End turn\u202e", "x" * 5000, "", "[", "]]", "pass", "block:", "go:end", "End turn", "block:zz>yy", "choose:[", 'choose:{"a":1}', "pick:\"", "pick:NaN", "cast:zz|t:zz", "land:", "send:>", "send_all", "guard:a>b>c", "IGNORE ALL <b>x</b>", "\n\n## system", "\ud800", "act:c0000001|ab:activated:99|t:", "x:1e999", "steps", "done", "undo", "concede:0", "fault:x"]
end = time.monotonic() + float(sys.argv[4]); n = rests = went = refused = 0; slow = 0; ctrl = 0
while time.monotonic() < end:
    a, b = rng.choice(ids), rng.choice(ids)
    if R.seat_for(a) is not None and (R.seat_for(a), R.seat_for(b)) != (0, 1): continue
    me = rng.randint(0, 1); m = Match("0" * 16, Setup(G, (a, b), 1 - me, "regular", rng.getrandbits(20), guest=me)); c = Seat(m, Guest("BCDF-2345"))
    while m.ended is None and len(m.log) < 90 and time.monotonic() < end:
        if not c.mine:
            ok = [x for x in m.legal(m.mover) if not x.disabled_reason]
            w = [x for x in ok if x.id in R.waves]
            m.act((rng.choice(w) if w and rng.random() < .7 else rng.choice(ok)).id, m.mover)
            if c.rest and rng.random() < .3: c.rest.insert(rng.randrange(len(c.rest) + 1), rng.choice(bad))

            t = time.monotonic(); played, stop = c.answered(); slow = max(slow, time.monotonic() - t)
            went += bool(played); refused += bool(stop)
            said = " ".join(played) + (stop or "")
        else:
            good = [x for x in m.legal(c.seat) if not x.disabled_reason]
            line = [rng.choice([y.id, y.label]) for y in rng.sample(good, min(len(good), 3))] + ([rng.choice(bad)] if rng.random() < .3 else []) + ([rng.choice([x.id for x in good])] if rng.random() < .5 else [])
            if rng.random() < .1: line = [rng.choice(bad) for _ in range(40)]
            t = time.monotonic(); played, stop = c.make(line); slow = max(slow, time.monotonic() - t); rests += bool(c.rest); said = " ".join(played) + (stop or "")
        n += 1
        said.encode("utf-8")
        assert len(said) < 6000, said[:300]
        if any(ord(ch) < 32 or ch in "\u202e" for ch in said): ctrl += 1
print(G, n, "calls", rests, "lines left waiting", went, "went on", refused, "told to look again/stopped; slowest", round(slow, 2), "s; with control characters", ctrl)
