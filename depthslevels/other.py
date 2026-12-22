"""other.py TREE FILES [--me deep --foe wolfpack --n 60 --plays 24]: ME's turns 3 to 7 of its matches. The line Hard took and the best other lines whose Flagship ends the turn
elsewhere are played on to the end by a quick player that finds its volleys (regular,wins=300) on both sides, in the same deals of what ME cannot see."""
import sys, json, random, collections, argparse
from math import sqrt
ap = argparse.ArgumentParser(); ap.add_argument("tree"); ap.add_argument("files", nargs="+"); ap.add_argument("--me", default="deep"); ap.add_argument("--foe", default="wolfpack"); ap.add_argument("--n", type=int, default=60); ap.add_argument("--plays", type=int, default=24); ap.add_argument("--procs", type=int, default=2); ap.add_argument("--out", default="")
ask = ap.parse_args(); sys.path[0] = f"/tmp/depthslevels/{ask.tree}"
from src.engine import depths_core as C
from src.engine.depths_core import Move
from src.ai.depths.think import Thinker, redeal, answered
from src.ai.depths.win import END
from src.ai.depths.bot import LEVELS
from src.cards.depths.fleets import FLEETS
from multiprocessing import Pool
QUICK = LEVELS["regular"].effort._replace(wins=80)
def on(s, me, seed):
    ts = [Thinker(i, QUICK, random.Random(seed + i)) for i in (0, 1)]; plan = []; turn = -1
    while s.winner is None and s.turn < 60:
        w = C.to_move(s); t = ts[w]
        if s.shot is not None: C.do(s, t.answer(s)); plan = []; continue
        if s.turn != turn: plan, turn = [], s.turn
        if not plan or plan[0] not in C.moves(s):
            m = t.sure(s); plan = [m] if m is not None else t.turn(s)
        m = plan.pop(0); C.do(s, m)
        if m.kind in ("fire", "look", "play"): plan = []
    return float(s.winner == me)
def where(s, me): f = s.flagship(me); return C.DEPTH_NAMES[f.depth] + (" seen" if s.seen(f) else " dark")
def look(job):
    decks, seed, log, stop, me, won = job
    s = C.new_sea((FLEETS[decks[0]], FLEETS[decks[1]]), seed); start = None; line = []
    for k, a, b, d, e in log:
        m = Move(k, a, tuple(b), d, e)
        if s.turn == stop:
            if start is None: start = s.copy()
            if k == "end": break
        C.do(s, m)
        if s.winner is not None: return None
    else: return None
    t = Thinker(me, LEVELS["hard"].effort._replace(tries=0, lines=0, sight=0), random.Random(1)); found = {"taken: " + where(s, me): s}; ends = [("taken", where(s, me), s)]
    met = {where(s, me)}
    for ln in t.lines(start, 12):
        w = t._replayed(start, ln[:-1])
        if w.shot is None and w.winner is None and where(w, me) not in met: met.add(where(w, me)); ends.append(("other", where(w, me), w))
    root = t.world(start)
    for _, ln, _ in sorted(t._beam(root, lambda: False), key=lambda e: -e[0]):
        w = t._replayed(start, ln)
        if w.shot is None and w.winner is None and where(w, me) not in met: met.add(where(w, me)); ends.append(("beam", where(w, me), w))
    got = []
    for kind, at, w in ends[:5]:
        x = 0.0
        for n in range(ask.plays):
            z = w.copy(); redeal(z, me, random.Random(seed + 77 * n)); C.do(z, END); x += on(z, me, seed + n)
        got.append((kind, at, x / ask.plays))
    return dict(seed=seed, turn=stop, won=won, got=got)
if __name__ == "__main__":
    J = []
    for f in ask.files:
        for r in map(json.loads, open(f)):
            if set(r["decks"]) != {ask.me, ask.foe} or r["winner"] is None: continue
            me = r["decks"].index(ask.me); J += [(r["decks"], r["seed"], r["log"], t, me, r["winner"] == me) for t in range(4, min(13, r["turn"])) if (t - 1) % 2 == me]
    random.Random(4).shuffle(J); J = J[:ask.n]; R = []
    with Pool(ask.procs) as p:
        for x in p.imap_unordered(look, J):
            if x:
                R.append(x)
                if ask.out: open(ask.out, "a").write(json.dumps(x) + "\n")
    print(len(R), "turns; the line taken, played on:", round(100 * sum(x["got"][0][2] for x in R) / len(R)))
    D = collections.defaultdict(list)
    for x in R:
        for kind, at, v in x["got"][1:]: D[(x["got"][0][1], at)].append(v - x["got"][0][2])
    for k, v in sorted(D.items(), key=lambda kv: -len(kv[1])): m = sum(v) / len(v); print(f"  taken {k[0]:15} other {k[1]:15} {len(v):3}: {100*m:+.0f} (+-{196*sqrt(sum((x-m)**2 for x in v)/max(1,len(v)-1)/len(v)):.0f})")
    at = collections.defaultdict(list)
    for x in R: at[x["got"][0][1]].append(x["got"][0][2])
    for k, v in at.items(): print(f"  ended {k:15} {len(v):3}, won when played on {100*sum(v)/len(v):.0f}")
