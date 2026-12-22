import sys, time, collections, random, json
from concurrent.futures import ProcessPoolExecutor
import core
CARDS = False; MOD = "decks0"
def one(job):
    flags, a, b, seed, bk, mod = job
    import importlib
    D = importlib.import_module(mod)
    for k, v in flags.items(): setattr(core.R, k, v)
    from bot import Bot
    s = core.new_sea(D.DECKS[a], D.DECKS[b], seed)
    bots = [Bot(0, seed * 2, **bk), Bot(1, seed * 2 + 1, **bk)]
    lead = None; n = 0
    while s.winner is None and s.turn < 80:
        if s.turn == 13 and lead is None:
            from bot import value
            lead = 0 if value(s, 0) > 0 else 1
        s.do(bots[s.to_move()].decide(s)); n += 1
    return dict(a=a, b=b, w=s.winner, turn=s.turn, cause=s.cause, stats=s.stats, lead=lead, hull=[s.boats['f0'].left, s.boats['f1'].left], n=n, hand=[len(p.hand) for p in s.sides], bank=[(p.t,p.s) for p in s.sides])
def run(flags, games=1, workers=3, bk=None, mod="decks0", quiet=False, pairs=None):
    import importlib
    D = importlib.import_module(mod)
    bk = bk or {}
    names = list(D.DECKS)
    jobs = [(flags, a, b, 100 + g * 7 + i, bk, mod) for g in range(games) for i, (a, b) in enumerate(pairs or [(a, b) for a in names for b in names])]
    t = time.time()
    if workers > 1:
        with ProcessPoolExecutor(workers) as ex: res = list(ex.map(one, jobs))
    else: res = [one(j) for j in jobs]
    if not quiet: report(flags, res, names, time.time() - t)
    return res
def report(flags, res, names, dt):
    c = collections.Counter(); wins = collections.Counter(); played = collections.Counter(); pair = {}
    first = 0; turns = []; lead = [0, 0]; und = 0; causes = collections.Counter()
    for r in res:
        turns.append(r["turn"]); causes[r["cause"] or "none"] += 1
        if r["w"] is None: und += 1
        else:
            first += r["w"] == 0
            if r["lead"] is not None: lead[1] += 1; lead[0] += r["lead"] == r["w"]
        if r["a"] != r["b"]:
            played[r["a"]] += 1; played[r["b"]] += 1
            if r["w"] is not None:
                wins[[r["a"], r["b"]][r["w"]]] += 1
                k = tuple(sorted((r["a"], r["b"]))); x = pair.setdefault(k, [0, 0]); x[0] += [r["a"], r["b"]][r["w"]] == k[0]; x[1] += 1
        for e in r["stats"]: c[e[1]] += 1; 
        for e in r["stats"]:
            if e[1] == "fire": c["fire_" + e[3]] += 1; c["dark_shot"] += bool(e[5]); c["silent_shot"] += bool(e[4]); c["from%d" % e[6]] += 1
            if e[1] == "answer": c["selfanswer"] += e[3]
            if e[1] == "look": c["lookflag"] += e[3]
            if e[1] == "launch": c["at%d" % e[4]] += 1
    n = len(res); T = sum(turns)
    turns.sort()
    print(f"\n== {flags} games {n} in {dt:.0f}s ({dt/n:.1f}s/game wall) undecided {und} first wins {first}/{n-und}")
    print(f"  rounds median {turns[n//2]/2:.1f} p90 {turns[int(n*.9)]/2:.1f} max {turns[-1]/2:.1f}; causes {dict(causes)}; leader at round 7 wins {lead[0]}/{lead[1]}")
    print("  per turn: look at the flagship %.2f; launch %.2f play %.2f fire %.2f look %.2f dive %.2f rise %.2f sunk %.2f found %.2f" % tuple(c[k] / T for k in ("lookflag", "launch", "play", "fire", "look", "dive", "rise", "sunk", "found")))
    f = max(1, c["fire"])
    print("  shots at flagship %.0f%%, answered %.0f%% (by the target %.0f%%), from the dark %.0f%%, silent %.0f%%; fired from S/P/M/D/C %s; launched at %s" % (100 * c["fire_flag"] / f, 100 * c["answer"] / f, 100 * c["selfanswer"] / f, 100 * c["dark_shot"] / f, 100 * c["silent_shot"] / f, [c["from%d" % i] for i in range(5)], [c["at%d" % i] for i in range(5)]))
    cw = collections.Counter(); cl = collections.Counter()
    for r in res:
        if r["w"] is None: continue
        for i in (0, 1):
            for nm in {e[3] for e in r["stats"] if e[1] in ("launch", "play") and e[2] == i}: (cw if r["w"] == i else cl)[(([r["a"], r["b"]][i])[:3], nm)] += 1
    if CARDS:
        import importlib
        D = importlib.import_module(MOD)
        for k in names:
            ng = sum((r["a"] == k) + (r["b"] == k) for r in res)
            row = []
            for c in dict.fromkeys(D.DECKS[k]):
                a, b = cw[(k[:3], c.name)], cl[(k[:3], c.name)]
                row.append((a / max(1, a + b), f"{c.name} {(a+b)/ng:.2f}/{100*a/max(1,a+b):.0f}%"))
            print("   ", k, "; ".join(x[1] for x in sorted(row, key=lambda x: -x[0])))
    print("  wins", {k: f"{wins[k]}/{played[k]}" for k in names}, "pairs", {f"{a[:3]}-{b[:3]}": f"{x[0]}/{x[1]}" for (a, b), x in pair.items()})
if __name__ == "__main__":
    flags = eval("dict(" + (sys.argv[1] if len(sys.argv) > 1 else "") + ")")
    games = int(sys.argv[2]) if len(sys.argv) > 2 else 1
    w = int(sys.argv[3]) if len(sys.argv) > 3 else 3
    MOD = sys.argv[4] if len(sys.argv) > 4 else "decks0"; CARDS = len(sys.argv) > 5
    run(flags, games, w, mod=sys.argv[4] if len(sys.argv) > 4 else "decks0")
