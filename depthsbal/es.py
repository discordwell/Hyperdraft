"""es.py TREE A B LEVEL OUT --seconds --procs --seed --size : both sides play with the judge's weights shaken; A, B two copies of one player in the tree.
Each line: who won (1 = side of A) and the shake of A minus the shake of B, in units of one standard shake per weight."""
import sys, os, time, json, random, argparse, importlib, multiprocessing as mp
ap = argparse.ArgumentParser(); [ap.add_argument(x) for x in ("tree", "a", "b", "level", "out")]
ap.add_argument("--seconds", type=float, default=200); ap.add_argument("--procs", type=int, default=4); ap.add_argument("--seed", type=int, default=1); ap.add_argument("--scale", default="/tmp/depthsbal/scale.json")
ask = ap.parse_args(); sys.argv = [sys.argv[0], ask.tree, ask.a]
from duel import C, FLEETS, load, effort, play
scale = json.load(open(ask.scale)); names = sorted(scale)
JA, JB = (importlib.import_module(f"src.ai.d_{x.split(chr(64))[0]}.judge") for x in (ask.a, ask.b)); MA, _ = load(ask.a + ":regular"); MB, _ = load(ask.b + ":regular"); E = effort(MA, ask.level.replace(";", ",")); EB = effort(MB, ask.level.replace(";", ","))
os.makedirs(os.path.dirname(ask.out), exist_ok=True)
base = dict(MA.JUDGE.weights)
def work(k):
    rng = random.Random(f"{ask.seed}:{k}"); end = time.time() + ask.seconds; n = 0; fleets = list(FLEETS)
    with open(f"{ask.out}.{ask.seed}-{k}", "w") as out:
        while time.time() < end:
            ea, eb = ([rng.gauss(0, 1) for _ in names] for _ in "ab")
            MA.JUDGE = JA.Judge({**base, **{x: base.get(x, 0.0) + scale[x] * e for x, e in zip(names, ea)}}); MB.JUDGE = JB.Judge({**base, **{x: base.get(x, 0.0) + scale[x] * e for x, e in zip(names, eb)}})
            decks = rng.choice(fleets), rng.choice(fleets); seed = rng.getrandbits(30)
            for me in (0, 1):
                r = play(decks if me == 0 else decks[::-1], seed, ((MA, E), (MB, EB)) if me == 0 else ((MB, EB), (MA, E)))
                if r["winner"] is None: continue
                n += 1; out.write(json.dumps([int(r["winner"] == me), decks, [round(x, 2) for x in ea], [round(x, 2) for x in eb]]) + "\n")
    return n
if __name__ == "__main__":
    with mp.get_context("fork").Pool(ask.procs) as pool: print(ask.out, sum(pool.map(work, range(ask.procs))), "matches")
