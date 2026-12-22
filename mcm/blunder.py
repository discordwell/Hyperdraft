"""How often Hard loses to something it could have seen. blunder.py gather OUT procs secs | judge IN bot.py...
gather: Hard against itself; the last position of the loser in which some line lives through the greedy answer in every deal."""
import sys, os, json, time, random, pickle, multiprocessing as mp, importlib.util
sys.path.insert(0, os.environ["SNAP"])
import src.cards.minecraft.world as W, src.engine.minecraft_core as C, src.ai.minecraft.bot as B
from dataclasses import replace
HARD = replace(B.LEVELS["hard"], finals=0)
def lives(mod, w, seat, line, seeds):
    c0 = w.copy()
    for a in line:
        if a[0] == "end": break
        if a not in C.legal(c0): return None
        C.apply(c0, a)
        if c0.over is not None: return 1.0 if c0.over == seat else 0.0
    n = 0
    for s in seeds:
        c = B._next_turn(c0, seat, s); B.answer(c); n += c.over != 1 - seat
    return n / len(seeds)
def last(seed):
    names = sorted(W.DECKS); rng = random.Random(seed); d = rng.sample(names, 2)
    w = C.new_world((W.DECKS[d[0]], W.DECKS[d[1]]), seed); w.log = None; turns = [None, None]
    while w.over is None and w.turn < 80:
        me, t = w.me, w.turn; turns[me] = w.copy()
        for a in B.plan(w, me, HARD, rng):
            if a not in C.legal(w): break
            C.apply(w, a)
            if w.over is not None or w.turn != t: break
    if w.over not in (0, 1): return None
    lost = 1 - w.over
    return d, seed, lost, turns[lost], w.cause, w.me
def gather(a):
    seed, = a; r = last(seed)
    if not r: return None
    d, seed, lost, w, cause, me = r
    if w is None: return None
    seeds = [seed * 100 + i for i in range(8)]
    wide = B.ranked(w, lost, replace(HARD, beam=60, lines=300), random.Random(1))
    best = max(((lives(B, w, lost, l, seeds) or 0), -i) for i, l in enumerate(wide[:40])); i = -best[1]
    return d, seed, lost, w, cause, best[0], wide[i]
if __name__ == "__main__":
    if sys.argv[1] == "gather":
        out, procs, secs = sys.argv[2], int(sys.argv[3]), float(sys.argv[4]); t0 = time.time(); got = []
        base = int(sys.argv[5]) if len(sys.argv) > 5 else 0
        with mp.Pool(procs) as p:
            for r in p.imap_unordered(gather, ((s,) for s in range(base, base + 100000))):
                if r: got.append(r)
                if time.time() - t0 > secs: p.terminate(); break
        os.makedirs(os.path.dirname(out), exist_ok=True); pickle.dump(got, open(out, "wb"))
        print(len(got), "lost matches;", sum(r[5] >= .75 for r in got), "could have lived in 3 of 4 deals or more", time.time() - t0, "s")
