"""fear.py TREE FILES --pair deep-wolfpack --me deep [--n 40]: at the end of each of ME's turns in matches it lost, how often (over deals of what it cannot see)
the other side has a win next turn that nothing stops, for the line Hard took and for the best of its other lines. N turns looked at."""
import sys, json, random, collections, time, argparse
ap = argparse.ArgumentParser(); ap.add_argument("tree"); ap.add_argument("files", nargs="+"); ap.add_argument("--pair", default="deep-wolfpack"); ap.add_argument("--me", default="deep"); ap.add_argument("--n", type=int, default=30); ap.add_argument("--part", default="0/1"); ap.add_argument("--deals", type=int, default=16); ap.add_argument("--nodes", type=int, default=800); ap.add_argument("--last", action="store_true")
ask = ap.parse_args(); sys.path[0] = f"/tmp/depthslevels/{ask.tree}"
from src.engine import depths_core as C
from src.engine.depths_core import Move
from src.ai.depths.think import Thinker, redeal, answered
from src.ai.depths.win import Win, END
from src.ai.depths.bot import LEVELS
from src.cards.depths.fleets import FLEETS
from multiprocessing import Pool
pair = set(ask.pair.split("-"))
def danger(after, me, rng):
    """share of deals in which the other side can win next turn, `after` being the end of my turn"""
    if after.winner is not None: return float(after.winner != me)
    k = 0
    for _ in range(ask.deals):
        w = after.copy(); redeal(w, me, rng); C.do(w, END)
        if w.winner is not None: k += w.winner != me; continue
        k += Win(w, True).found(w, ask.nodes, lambda: False)
    return k / ask.deals
def look(job):
    decks, seed, log, winner, stop, me = job
    s = C.new_sea((FLEETS[decks[0]], FLEETS[decks[1]]), seed); start = None
    for i, (k, a, b, d, e) in enumerate(log):
        m = Move(k, a, tuple(b), d, e)
        if s.turn == stop and s.active == me and start is None and s.shot is None: start = s.copy()
        if s.turn == stop and s.active == me and k == "end": break
        C.do(s, m)
        if s.winner is not None: return None
    else: return None
    rng = random.Random(seed); took = danger(s, me, rng); fl = s.flagship(me)
    t = Thinker(me, LEVELS["hard"].effort, random.Random(1)); t0 = time.time()
    others = []
    root = t.world(start)
    for _, line, after in sorted(t._beam(root, lambda: False), key=lambda e: -e[0])[:40]:
        w = t._replayed(start, line)
        if w.shot is None and w.winner is None: others.append((line, w))
    q = [(danger(w, me, rng), [f"{m.kind}{m.depth if m.depth is not None else ''}" for m in line], w.flagship(me).depth, w.seen(w.flagship(me))) for line, w in others[:12]]
    best = min(q, key=lambda x: x[0]) if q else (9, [], 0, 0)
    return dict(seed=seed, turn=stop, light=s.light, hull=fl.left, at=fl.depth, seen=s.seen(fl), took=took, best=best[0], line=best[1], best_at=best[2], best_seen=best[3], true_kill=stop + 1 == lastturn(job), n=len(q))
def lastturn(job): return LAST[(tuple(job[0]), job[1])]
LAST = {}
if __name__ == "__main__":
    J = []
    for f in ask.files:
        for r in map(json.loads, open(f)):
            if set(r["decks"]) != pair or r["winner"] is None: continue
            me = r["decks"].index(ask.me); LAST[(tuple(r["decks"]), r["seed"])] = r["turn"]
            if r["winner"] == me: continue
            if ask.last: J.append((r["decks"], r["seed"], r["log"], r["winner"], r["turn"] - 1, me))
            else: J += [(r["decks"], r["seed"], r["log"], r["winner"], t, me) for t in range(5, r["turn"]) if (t - 1) % 2 == me]
    random.Random(4).shuffle(J); J = J[:ask.n]
    with Pool(4) as p: R = [x for x in p.imap_unordered(look, J) if x]
    for x in sorted(R, key=lambda x: -x["took"]): print(x)
    m = lambda k, Q=R: sum(x[k] for x in Q) / max(1, len(Q))
    print(f"{len(R)} turns: danger of the line taken {m('took'):.2f}, of the safest of its other lines {m('best'):.2f}")
    for k in ((0, True), (1, True), (1, False), (2, True), (2, False), (3, False), (4, False)):
        Q = [x for x in R if (x["at"], x["seen"]) == k]
        if Q: print("   ended at", C.DEPTH_NAMES[k[0]], "seen" if k[1] else "dark", len(Q), f"danger {m('took', Q):.2f}, best other {m('best', Q):.2f}")
