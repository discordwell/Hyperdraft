"""Lab for minecraft balance. Runs whole matches on the pure core with any two players, writes one JSON line a match.
  lab.py duel A B --secs 60 --procs 4 [--decks x,y] [--only a-b,c-d] [--tag t]    A against B, same deals from both seats
  lab.py table A --secs 60 --procs 4 [--only a-b,..]                       A against itself over all pairings
A player: hard | regular | hard:lines=6,ahead=60 | file.py@hard:...   (file.py: another bot module)
--mode sets rule changes (see modes.py)."""
import sys, os, json, time, random, argparse, collections, importlib.util, dataclasses, multiprocessing as mp
sys.path.insert(0, os.environ["SNAP"]); sys.path.insert(1, "/tmp/mcb")
import gc
getattr(gc, "set_threshold", lambda *a: 0)(100000, 50, 50)
import src.cards.minecraft.world as W, src.engine.minecraft_core as C, src.ai.minecraft.bot as B
import modes
MODS = {}
def player(spec):
    path, _, rest = spec.rpartition("@")
    mod = B
    if path:
        if path not in MODS:
            js, src = None, path
            if path.endswith(".json"): js, src = path, B.__file__
            if "+" in path: src, js = path.split("+")
            sp = importlib.util.spec_from_file_location("bot_%d" % len(MODS), src); m = importlib.util.module_from_spec(sp); sys.modules[sp.name] = m; sp.loader.exec_module(m); MODS[path] = m; weights(m, js)
        mod = MODS[path]
    name, _, extra = rest.partition(":")
    lv = mod.LEVELS[name]
    if extra:
        kw = {k: (float(v) if "." in v else int(v)) for k, v in (x.split("=") for x in extra.split(","))}
        lv = dataclasses.replace(lv, **kw)
    return mod, lv
def weights(m, js):
    if not js: return
    for k, v in json.load(open(js)).items():
        a, b = k.split("/", 1)
        if a == "MAT": x = list(m.MAT); x[int(b)] = v; m.MAT = tuple(x)
        else: getattr(m, a)[b] = v
    m.retune()
def match(d, seed, ps, cap=100):
    w = C.new_world((W.DECKS[d[0]], W.DECKS[d[1]]), seed); w.log = None
    rng = random.Random(seed * 31 + 7); T = [0, 0]; N = [0, 0]; worst = [0, 0]
    got = {c: (0, i) for i in (0, 1) for c in w.seats[i].hand}; played = {}; hpat = []; beds = []; mats = [0, 0]; unused = [0, 0]
    while w.over is None and w.turn < cap:
        me = w.me; mod, lv = ps[me]; t = time.process_time(); turn = w.turn
        acts = mod.plan(w, me, lv, rng); t = time.process_time() - t; T[me] += t; N[me] += 1; worst[me] = max(worst[me], t)
        n0 = [sum(x.mats) for x in w.seats]
        done = False
        for a in acts:
            if a not in C.legal(w): break
            if a[0] == "play": played.setdefault(a[1], w.turn)
            if a[0] == "end": unused[me] += sum(w.seats[me].mats)
            C.apply(w, a)
            for i in (0, 1):
                for c in w.seats[i].hand:
                    if c not in got: got[c] = (w.turn, i)
            if w.over is not None or w.turn != turn or w.ask and False: break
        for i in (0, 1):
            if w.seats[i].deaths and i not in [b[0] for b in beds]: beds.append((i, w.turn))
    cards = [[w.names[c], i, t, played.get(c)] for c, (t, i) in got.items() if c[0] in "ab"]
    return dict(d=d, over=w.over, cause=w.cause, turn=w.turn, tally=w.tally, T=T, N=N, worst=worst, cards=cards, beds=beds,
                hp=[s.hp for s in w.seats], oil=[s.oil for s in w.seats], unused=unused, seed=seed)
def work(a):
    k, ask = a; modes.setup(ask.mode); ps = [player(ask.a), player(ask.b or ask.a)]
    rng = random.Random(ask.seed * 1000 + k); D = [x for x in W.DECKS]; out = []; until = time.time() + ask.secs
    pairs = [tuple(p.split("-")) for p in ask.only.split(",")] if ask.only else None
    mine = ask.decks.split(",") if ask.decks else D
    n = k
    allp = pairs or ([(a, b) for a in D for b in D if a < b] if ask.what == "table" else [(a, b) for a in mine for b in D])
    order = allp[:]; rng.shuffle(order)
    while time.time() < until:
        p = order[n % len(order)]; n += 1; s = rng.getrandbits(30)
        for side in (0, 1):
            d = p if side == 0 else (p[1], p[0]); q = ps if side == 0 else [ps[1], ps[0]]
            r = match(d, s, q); r["side"] = side; out.append(r)
    return out
def pct(x, n): return f"{100*x/n:.0f}%" if n else "-"
def score(r, i): return 0.5 if r["over"] in (None, 2) else float(r["over"] == i)
def report(R, ask):
    n = len(R); D = [d for d in W.DECKS]
    print(f"== {ask.what} {ask.a} {ask.b or ''} mode={ask.mode or '-'} n={n}")
    fin = [r for r in R if r["over"] in (0, 1)]
    L = sorted(r["turn"] for r in R); cause = collections.Counter(r["cause"] if r["over"] is not None else "cap" for r in R)
    print(f"  first seat {pct(sum(r['over']==0 for r in fin), len(fin))}  turns {L[n//10]}/{L[n//2]}/{L[9*n//10]}  {dict(cause)}")
    if ask.what == "duel":
        x = sum(score(r, r["side"]) for r in R); m = 98 * (max(.05, x/n*(1-x/n))/n) ** .5 * 2
        ta = sum(r["T"][r["side"]] for r in R) / sum(r["N"][r["side"]] for r in R); tb = sum(r["T"][1-r["side"]] for r in R) / sum(r["N"][1-r["side"]] for r in R)
        print(f"  A wins {100*x/n:.1f}% of {n} (+-{m/1:.1f})  s/turn {ta:.3f} v {tb:.3f}  worst {max(r['worst'][r['side']] for r in R):.1f}")
        by = collections.defaultdict(list)
        for r in R: by[r["d"][r["side"]]].append(score(r, r["side"]))
        print("  " + "  ".join(f"{d} {pct(sum(v), len(v))}/{len(v)}" for d, v in by.items()))
    else:
        ta = sum(sum(r["T"]) for r in R) / sum(sum(r["N"]) for r in R)
        print(f"  s/turn {ta:.3f} worst {max(max(r['worst']) for r in R):.1f}")
        win = collections.defaultdict(list); pr = collections.defaultdict(list)
        for r in R:
            for i in (0, 1): win[r["d"][i]].append(score(r, i)); pr[r["d"][i], r["d"][1-i]].append(score(r, i))
        print("  decks " + "  ".join(f"{d} {pct(sum(win[d]), len(win[d]))}/{len(win[d])}" for d in D if win[d]))
        for a in D:
            if win[a]: print("   %-11s" % a + " ".join("   .   " if not pr[a, b] else "%3.0f/%-3d" % (100*sum(pr[a, b])/len(pr[a, b]), len(pr[a, b])) for b in D))
    if ask.cards:
        for d in D:
            S = collections.defaultdict(lambda: [0, 0, 0, 0, 0.0, 0]); base = [score(r, i) for r in R for i in (0, 1) if r["d"][i] == d]
            if not base: continue
            for r in R:
                for name, i, t, p in r["cards"]:
                    if r["d"][i] != d: continue
                    e = S[name]; e[0] += 1; e[5] += score(r, i)
                    if p is not None:
                        e[1] += 1; e[2] += (p - t) // 2; e[3] += (p - t) < 2; e[4] += score(r, i)
            print(f"  -- {d} {pct(sum(base), len(base))}: card  drawn  played%  same-turn%  turns held  win when drawn / played")
            for name, e in sorted(S.items(), key=lambda kv: kv[1][1] / kv[1][0]):
                print(f"     {name:32s}{e[0]:5d} {pct(e[1], e[0]):>5s} {pct(e[3], e[0]):>5s} {e[2]/max(1,e[1]):5.1f}   {pct(e[5], e[0]):>4s} {pct(e[4], e[1]):>4s}")
    if ask.tally:
        t = collections.Counter()
        for r in R: t.update(r["tally"])
        print("  " + "  ".join(f"{k} {v/n:.1f}" for k, v in sorted(t.items())))
        b1 = [r["beds"][0][1] for r in R if r["beds"]]; print(f"  matches with a Bed used {pct(len(b1), n)}; unused mats a turn {sum(sum(r['unused']) for r in R)/sum(sum(r['N']) for r in R):.1f}")
def main():
    p = argparse.ArgumentParser(); p.add_argument("what"); p.add_argument("a"); p.add_argument("b", nargs="?")
    for k, v in (("secs", 60.0), ("procs", 4), ("seed", 1)): p.add_argument("--" + k, type=type(v), default=v)
    for k in ("decks", "only", "mode", "out"): p.add_argument("--" + k, default="")
    p.add_argument("--cards", action="store_true"); p.add_argument("--tally", action="store_true"); ask = p.parse_args()
    with mp.get_context("fork").Pool(ask.procs) as pool: R = [r for x in pool.map(work, [(k, ask) for k in range(ask.procs)]) for r in x]
    if ask.out:
        with open(ask.out, "a") as f:
            for r in R: f.write(json.dumps(r) + "\n")
    report(R, ask)
if __name__ == "__main__": main()
