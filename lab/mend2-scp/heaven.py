import random, sys
sys.path.insert(0, "~/wt/mend2-scp")
from src.cards.scp.site import CREWS, SITES, FRONT
from src.engine import scp_core as C
from src.engine import faults
import src.cards.scp.guards as G
n = 0; bad = 0
real = G._heaven_picks
for seed in range(6000):
    rng = random.Random(seed); g, t = SITES[seed % 4], CREWS[seed // 4 % 4]
    s = C.deal((g.boss, list(g.cards)), (t.boss, list(t.cards)), seed, FRONT); trail = []
    while s.over is None:
        m = rng.choice(s.moves())
        if m[0] == "pick" and s.asks[-1][1] == "back":
            seat, kind, c, options = s.asks[-1]
            n += 1
            stale = [x for x in options if x[0] != "stop" and x[0] not in s.gone[seat]]
            if stale:
                bad += 1
                if bad < 4: print(seed, g.key, t.key, "turn", s.turn, "asker", s.cards[c].key, "seat", seat, "stale", stale, "other asks", [(a[0], a[1], s.cards[a[2]].key) for a in s.asks], trail[-4:])
                break
        s.log = []
        s.do(m); trail.append((m, [e["what"] + (":" + str(e.get("side"))) for e in s.log]))
print(n, "picks,", bad, "stale")
