"""facts.py secs player : what the winning side did, deck by deck. For the deck pages."""
import sys, os, json, time, random, collections, multiprocessing as mp
sys.path.insert(0, os.environ["SNAP"]); sys.path.insert(1, "/tmp/mcb")
import src.cards.minecraft.world as W, src.engine.minecraft_core as C, src.ai.minecraft.bot as B
from lab import player
D = list(W.DECKS)
def one(d, seed, p):
    w = C.new_world((W.DECKS[d[0]], W.DECKS[d[1]]), seed); w.log = None; rng = random.Random(seed); mod, lv = p; f = [set(), set()]; trips = ["", ""]
    beds = {i: C.bed(w, i).id if hasattr(C.bed(w, i), "id") else C.bed(w, i) for i in (0, 1)}
    while w.over is None and w.turn < 90:
        me, turn = w.me, w.turn
        for i in (0, 1):
            if not C.bed(w, i) and not w.seats[i].deaths: f[i].add("Bed broken before waking"); f[1-i].add("broke their Bed first")
        if turn in (4, 5): f[1 - me].add(f"base has dark squares as night falls: {min(9, B._gaps(w, 1 - me)) > 0}")
        if turn in (4, 5): f[me].add(f"health lead at first night: {('behind','even','ahead')[(w.seats[me].hp > w.seats[1-me].hp + 2) - (w.seats[me].hp < w.seats[1-me].hp - 2) + 1]}")
        for a in mod.plan(w, me, lv, rng):
            if a not in C.legal(w): break
            if a[0] in ("mine", "hit") and len(trips[me]) < 3: trips[me] += "FHC"[a[1]] if a[0] == "mine" else "x"
            if a[0] == "end" and turn < 6 and not w.seats[me].acted: pass
            if a[0] == "craft": f[me].add(f"crafts {a[1]}" + (" in base" if a[2] and str(a[2]).startswith("sq") else " in lane" if a[2] else ""))
            if a[0] == "play" and a[2] and str(a[2]).startswith("foe") and turn < 8: f[me].add("monster in their base the first night: " + w.names[a[1]]); f[me].add("any monster in their base the first night")
            C.apply(w, a)
            if w.over is not None or w.turn != turn: break
    for i in (0, 1): f[i].add("first trips " + trips[i][:2]); f[i].add("first trip " + trips[i][:1])
    return f, w.over
def work(a):
    k, secs, spec = a; p = player(spec); rng = random.Random(77 + k); until = time.time() + secs; out = []
    while time.time() < until:
        d = rng.sample(D, 2); f, o = one(d, rng.getrandbits(30), p)
        for i in (0, 1): out.append((d[i], d[1 - i], sorted(f[i]), .5 if o in (None, 2) else float(o == i)))
    return out
if __name__ == "__main__":
    secs, spec = float(sys.argv[1]), sys.argv[2]
    with mp.get_context("fork").Pool(4) as pool: R = [r for x in pool.map(work, [(k, secs, spec) for k in range(4)]) for r in x]
    for d in D:
        base = [r[3] for r in R if r[0] == d]; b = sum(base) / len(base); print(d, len(base), round(100 * b)); S = collections.defaultdict(list)
        for r in R:
            if r[0] == d:
                for x in r[2]: S[x].append(r[3])
        for x, v in sorted(S.items(), key=lambda kv: -sum(kv[1]) / len(kv[1])):
            if len(v) >= max(12, len(base) * .03): print(f"   {x:60s} in {100*len(v)/len(base):3.0f}%  {100*(sum(v)/len(v)-b):+4.0f}")
