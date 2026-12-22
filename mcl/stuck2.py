"""stuck.py --secs 60 --procs 4 [--a hard:plays=60,far=6] [--swap deck:Old=New,...]
On how many of a player's turns can no card in hand be played, and how much of that is light alone. Hard against itself."""
import sys, os, json, time, random, argparse, collections, multiprocessing as mp
sys.path.insert(0, os.environ["SNAP"]); sys.path.insert(1, "/tmp/mcb")
import gc; getattr(gc, "set_threshold", lambda *a: 0)(100000, 50, 50)
import src.cards.minecraft.world as W, src.engine.minecraft_core as C, src.ai.minecraft.bot as B
from lab import player

def plays(w): return any(a[0] == "play" for a in C.legal(w))
def light_only(w, me):
    """A card in hand that can be paid for and has room, and only the light keeps it."""
    for c in w.seats[me].hand:
        spec = w.card(c)
        if spec.mob and C.affords(w.seats[me], spec.cost) and not C.places(w, me, spec) and any(C.room(w, me, n) for n in range(3)): return True
    return False
def after(w, acts):
    f = w.copy()
    for a in acts:
        if a not in C.legal(f): return None
        C.apply(f, a)
        if f.over is not None or f.ask: return None
    return f
def look(w, me):
    s = w.seats[me]
    if not s.hand: return None
    at_once = plays(w)
    if at_once: return dict(at=1, lt=0, dug=1, dl=0, fix=0, free=0, hand=len(s.hand))
    lt = light_only(w, me)
    works = [a for a in C.legal(w) if a[0] == "work"]
    base = w.copy()
    for a in works:
        if a in C.legal(base): C.apply(base, a)
    digs = [base] + [f for n in range(3) for f in [after(base, [("mine", n)])] if f]
    # a lane mined by yourself instead of the worker there
    digs += [f for n in range(3) for f in [after(w, [("mine", n)])] if f]
    dug = any(plays(f) for f in digs)
    dl = not dug and any(light_only(f, me) for f in digs)
    # a strike that puts a torch out, by yourself or by a mob, then the workers
    outs = [f for a in C.legal(w) if a[0] in ("hit", "strike") and a[-1] == "torch" for f in [after(w, [a])] if f]
    fix = free = False
    for f in outs:
        for a in works:
            if a in C.legal(f): C.apply(f, a)
        fix = fix or plays(f) or any(plays(g) for n in range(3) for g in [after(f, [("mine", n)])] if g)
        f.seats[me].acted = False  # were the strike free
        free = free or plays(f) or any(plays(g) for n in range(3) for g in [after(f, [("mine", n)])] if g)
    return dict(at=0, lt=int(lt), dug=int(dug), dl=int(dl), fix=int(fix), free=int(free), hand=len(s.hand))

def match(d, seed, lv, cap=100):
    mod, level = lv
    w = C.new_world((W.DECKS[d[0]], W.DECKS[d[1]]), seed); w.log = None
    rng = random.Random(seed * 31 + 7); out = []
    while w.over is None and w.turn < cap:
        me, turn = w.me, w.turn
        r = look(w, me)
        row = dict(t=turn + 1, me=me, night=int(C.night(w)), torch=sum(w.torch), cave=int(w.torch[2]), **(r or dict(hand=0)))
        n = 0; snuffed = 0
        for a in mod.plan(w, me, level, rng):
            if a not in C.legal(w): break
            n += a[0] == "play"; snuffed += a[-1] == "torch" and a[0] in ("hit", "strike")
            C.apply(w, a)
            if w.over is not None or w.turn != turn: break
        row["played"] = n; row["snuffed"] = snuffed; out.append(row)
    return dict(d=d, over=w.over, turn=w.turn, rows=out)

def work(a):
    k, q = a; lv = player(q.a); rng = random.Random(q.seed * 1000 + k); until = time.time() + q.secs; out = []
    D = list(W.DECKS); pairs = [(x, y) for x in D for y in D if x != y]; rng.shuffle(pairs); n = k
    if q.only: pairs = [p for p in pairs if q.only in p]
    while time.time() < until:
        out.append(match(pairs[n % len(pairs)], rng.getrandbits(30), lv)); n += 1
    return out
def report(R):
    print(f"{len(R)} matches; first seat {100*sum(r['over']==0 for r in R)/len(R):.0f}%")
    pct = lambda x, n: f"{100*x/n:5.1f}" if n else "    -"
    for early in (True, False):
        print(f"\nmatch turns {'1 to 6' if early else '7 and later'}   (share of a player's turns with cards in hand)")
        print("deck         turns | nothing at once  of it light | nothing even after digging  of it light  a torch struck out mends it, if that were free | played none")
        for d in W.DECKS:
            T = [x for r in R for x in r["rows"] if r["d"][x["me"]] == d and (x["t"] <= 6) == early and x["hand"]]
            n = len(T); a = [x for x in T if not x["at"]]; b = [x for x in a if not x["dug"]]
            print(f"{d:12s} {n:5d} | {pct(len(a), n)}  {pct(sum(x['lt'] for x in a), n)} | {pct(len(b), n)}  {pct(sum(x['dl'] for x in b), n)}  {pct(sum(x['fix'] for x in b), n)}  {pct(sum(x['free'] for x in b), n)} | {pct(sum(not x['played'] for x in T), n)}")
    print("\nby turn of the match: nothing even after digging, light alone, % (turns)")
    for d in W.DECKS:
        print(f"{d:12s}", *[(lambda T: f"{x_t}:{100*sum(x['dl'] for x in T)/len(T):.0f}({len(T)})" if T else "")([x for r in R for x in r["rows"] if r["d"][x["me"]] == d and x["t"] == x_t and x["hand"]]) for x_t in range(1, 17)])
    win = collections.defaultdict(list)
    for r in R:
        for i in (0, 1): win[r["d"][i]].append(.5 if r["over"] in (None, 2) else r["over"] == i)
    print("won:", "  ".join(f"{d} {100*sum(v)/len(v):.0f}% of {len(v)}" for d, v in win.items()))
    print("torches struck out a match:", "  ".join(f"{d} {sum(x['snuffed'] for r in R for x in r['rows'] if r['d'][x['me']] == d)/max(1,sum(d in r['d'] for r in R)):.2f}" for d in W.DECKS))
def main():
    p = argparse.ArgumentParser(); p.add_argument("--secs", type=float, default=60); p.add_argument("--procs", type=int, default=4); p.add_argument("--seed", type=int, default=1)
    p.add_argument("--a", default="hard:plays=60,far=6"); p.add_argument("--swap", default=""); p.add_argument("--only", default=""); p.add_argument("--out", default="")
    q = p.parse_args()
    if q.swap:
        d, _, what = q.swap.partition(":")
        for one in what.split(","):
            old, new = one.split("="); W.DECKS[d][W.DECKS[d].index(old)] = new
    with mp.get_context("fork").Pool(q.procs) as pool: R = [r for x in pool.map(work, [(k, q) for k in range(q.procs)]) for r in x]
    if q.out:
        with open(q.out, "w") as f: f.writelines(json.dumps(r) + "\n" for r in R)
    print("swap:", q.swap or "none"); report(R)
if __name__ == "__main__": main()
