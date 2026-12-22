"""gen.py outdir secs procs seed : plays quick matches and stores positions with who won."""
import sys, os, time, random, pickle, multiprocessing as mp; sys.path.insert(0, os.environ["SNAP"]); sys.path.insert(1, "/tmp/mcb")
import src.cards.minecraft.world as W, src.engine.minecraft_core as C, src.ai.minecraft.bot as B
def one(rng, lv):
    D = list(W.DECKS); w = C.new_world((W.DECKS[rng.choice(D)], W.DECKS[rng.choice(D)]), rng.getrandbits(30)); w.log = None; P = []
    if rng.random() < .5: lv = B.Level(4, 0, 0)
    keep = dict(B.SPECIAL); mine = [c for d in w.names.values() for c in [d]]
    for c in rng.sample(sorted(set(mine)), 10):
        spec = C.CARDS[c]
        if spec.kind != "event": B.SPECIAL[c] = B.SPECIAL.get(c, 0.0 if spec.mob else 1.0 + sum(spec.cost)) + rng.uniform(-2, 6 if not spec.mob else 3)
    B.retune()
    while w.over is None and w.turn < 80:
        if w.turn > 1: P.append((0, w.copy()))
        turn = w.turn; r = B.ranked(w, w.me, lv, rng); line = r[1] if len(r) > 1 and rng.random() < .15 else r[0]
        for a in line:
            if a not in C.legal(w): break
            if a[0] == "end" and not w.ask and w.turn > 1: P.append((1, w.copy()))
            C.apply(w, a)
            if w.over is not None or w.turn != turn: break
    B.SPECIAL.clear(); B.SPECIAL.update(keep); B.retune()
    return P, w.over
def work(a):
    k, out, secs, seed = a; rng = random.Random(seed * 100 + k); until = time.time() + secs; lv = B.Level(6, 4, 2); G = []
    while time.time() < until:
        P, over = one(rng, lv)
        if over in (0, 1): G.append((P, over))
    pickle.dump([([(ph, tuple(getattr(w, s) for s in C.World.__slots__)) for ph, w in P], o) for P, o in G], open(f"{out}/g{seed}_{k}.pkl", "wb"))
    return len(G), sum(len(p) for p, _ in G)
if __name__ == "__main__":
    if len(sys.argv) > 5:
        import lab; lab.weights(B, sys.argv[5])
    out, secs, procs, seed = sys.argv[1], float(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]); os.makedirs(out, exist_ok=True)
    with mp.get_context("fork").Pool(procs) as p: print(p.map(work, [(k, out, secs, seed) for k in range(procs)]))
