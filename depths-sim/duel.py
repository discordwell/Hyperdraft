"""duel.py rounds "k=v,k=v" ["k=v" ...] [seed=N] [effort=b,e,w,s] [efforta=...]: each taste against the one in the code, every pairing, both ways round."""
import sys, time, collections, random
import os; sys.path.insert(0, os.environ.get("SEA", "/tmp/depths-sim/snap"))
import src.engine.depths_core as C
import src.ai.depths.think as T
from src.cards.depths.fleets import FLEETS
opts = dict(a.split("=", 1) for a in sys.argv[2:] if a.split("=")[0] in ("seed", "effort", "efforta"))
args = [a for a in sys.argv[2:] if a.split("=")[0] not in ("seed", "effort", "efforta")] or [""]
E = T.Effort(*map(int, opts.get("effort", "4,5,1,8").split(","))); EA = T.Effort(*map(int, opts.get("efforta", opts.get("effort", "4,5,1,8")).split(",")))
base = T.TASTE
def play(decks, seed, tastes, efforts):
    s = C.new_sea((FLEETS[decks[0]], FLEETS[decks[1]]), seed)
    ts = [T.Thinker(i, efforts[i], random.Random(seed * 2 + i)) for i in (0, 1)]; queue = []
    while s.winner is None and s.turn <= 80:
        w = C.to_move(s); T.TASTE = tastes[w]
        if s.shot is not None: m = ts[w].answer(s); queue = []
        else:
            if not queue or queue[0] not in C.moves(s): queue = ts[w].turn(s)
            m = queue.pop(0)
            if m.kind in ("look", "fire", "play"): queue = []
        C.do(s, m)
    return s.winner
for arg in args:
    new = base._replace(**{k: float(v) for k, v in (x.split("=") for x in arg.split(",") if x)}); t = time.time()
    won = collections.Counter(); of = collections.Counter(); n = list(FLEETS); g = 0
    for r in range(int(sys.argv[1])):
        for i, (a, b) in enumerate((a, b) for a in n for b in n):
            seed = int(opts.get("seed", 1)) * 1000 + r * 16 + i
            for me in (0, 1):
                w = play((a, b), seed, (new, base) if me == 0 else (base, new), (EA, E) if me == 0 else (E, EA)); mine = (a, b)[me]
                of[mine] += 1; g += 1; won[mine] += w == me
    tot = sum(won.values())
    print(f"{100*tot/g:5.1f}% of {g} ({(time.time()-t)/g:.1f}s) | {arg or 'same'} {opts.get('efforta','')} | " + " ".join(f"{k} {100*won[k]/of[k]:.0f}" for k in n), flush=True)
