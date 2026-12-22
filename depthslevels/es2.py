"""es2.py TREE VARIANT SPEC OUT --seconds --procs --seed: SPEC (a level, e.g. regular,wins=80) on both sides, each judging with its own shaken weights.
A line: whether the first named won, the fleets, the two shakes (in units of scale.json). esfit.py reads them."""
import sys, argparse
ap = argparse.ArgumentParser(); [ap.add_argument(x) for x in ("tree", "variant", "spec", "out")]
ap.add_argument("--seconds", type=float, default=200); ap.add_argument("--procs", type=int, default=4); ap.add_argument("--seed", type=int, default=1); ap.add_argument("--judge", default="")
ask = ap.parse_args(); sys.path[0] = f"/tmp/depthslevels/{ask.tree}"; sys.path.insert(1, "/tmp/depthslevels")
import json, random, time, multiprocessing as mp
from src.engine import depths_core as C
from src.ai.depths import think, judge
from src.ai.depths.bot import LEVELS
from src.cards.depths.fleets import FLEETS
import variants
variants.lay(ask.variant)
scale = json.load(open("/tmp/depthslevels/scale.json")); names = sorted(scale)
base = json.load(open(ask.judge)) if ask.judge else dict(judge.JUDGE.weights)
level, *more = ask.spec.split(","); E = LEVELS[level].effort._replace(**{k: int(v) for k, v in (x.split("=") for x in more)})
def match(decks, seed, judges):
    s = C.new_sea((FLEETS[decks[0]], FLEETS[decks[1]]), seed); ts = [think.Thinker(i, E, random.Random(seed * 2 + i)) for i in (0, 1)]; plan = []; turn = n = 0
    while s.winner is None and s.turn < 60 and n < 800:
        n += 1; w = C.to_move(s); think.JUDGE = judges[w]; t = ts[w]
        if s.shot is not None: C.do(s, t.answer(s)); plan = []; continue
        if s.turn != turn: plan, turn = [], s.turn
        if not plan or plan[0] not in C.moves(s):
            m = t.sure(s) if E.wins else None; plan = [m] if m is not None else t.turn(s)
        m = plan.pop(0); C.do(s, m)
        if m.kind in ("fire", "look", "play"): plan = []
    return s.winner
def work(k):
    rng = random.Random(f"{ask.seed}:{k}"); end = time.time() + ask.seconds; n = 0; fleets = list(FLEETS)
    with open(f"{ask.out}.{ask.seed}-{k}", "w") as out:
        while time.time() < end:
            e = [[rng.gauss(0, 1) for _ in names] for _ in "ab"]; J = [judge.Judge({**base, **{x: base.get(x, 0.0) + scale[x] * v for x, v in zip(names, y)}}) for y in e]
            decks = rng.sample(fleets, 2); seed = rng.getrandbits(30)
            for me in (0, 1):
                w = match(decks if me == 0 else decks[::-1], seed, J if me == 0 else J[::-1])
                if w is None: continue
                n += 1; out.write(json.dumps([int(w == me), decks, [round(x, 2) for x in e[0]], [round(x, 2) for x in e[1]]]) + "\n")
    return n
if __name__ == "__main__":
    with mp.get_context("fork").Pool(ask.procs) as pool: print(ask.out, sum(pool.map(work, range(ask.procs))), "matches")
