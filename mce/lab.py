"""lab.py play OUT (a name in /tmp/mce-out) SECS PROCS SEED PAIRS [MOD.py] [LEVEL]    goes on with OUT: every pairing in turn, each deal from both seats
   lab.py table FILES..                                            shares by pairing and deck
PAIRS: all | a-b,c-d | deck (its four pairings). MCROOT: the compiled tree. MOD.py: exec'd with DECKS, W (world), C (core).
LEVEL: hard | regular | hard:plays=60"""
import sys, os, json, time, random, math, dataclasses, collections, multiprocessing as mp
sys.path.insert(0, os.environ.get("MCROOT") or next(p for p in ("/tmp/mce/cc/base", "~/wt/minecraft-balance") if os.path.exists(p)))
import src.cards.minecraft.world as W
import src.engine.minecraft_core as C, src.ai.minecraft.bot as B, src.ai.minecraft.port as P
DECKS = W.DECKS; NAMES = list(DECKS)
ALL = [(a, b) for i, a in enumerate(NAMES) for b in NAMES[i + 1:]]
def mod(path):
    if path and path != "-": exec(compile(open(path).read(), path, "exec"), dict(DECKS=DECKS, W=W, C=C, B=B, swap=swap, dataclasses=dataclasses))
def swap(deck, out, into, n=2):
    d = DECKS[deck]
    for _ in range(n): d[d.index(out)] = into
class Cpu:
    """The table's clock (src/table/patience.py), going by this process' own work, so that neighbours do not count."""
    def __init__(self, seconds): self.seconds = seconds; self.begin()
    def begin(self): self.since = time.process_time()
    def __call__(self): return self.seconds * math.expm1(min((time.process_time() - self.since) / self.seconds, 99.0))
class Lab:
    """A bot as the table runs it: queue, clock, level."""
    def __init__(self, level, seed):
        level, _, extra = level.partition(":"); self.level, self.seconds, self.rng = B.LEVELS[level], B.SECONDS[level], random.Random(seed)
        if extra: self.level = dataclasses.replace(self.level, **{k: int(v) for k, v in (x.split("=") for x in extra.split(";"))})
        self.clock, self.queue = Cpu(1.5 if level == "regular" else 4.0), []
    def act(self, w):
        if not self.queue or self.queue[0][0] != B.key(w):
            clock, began = self.clock, self.clock()
            self.queue = B.known_part(w, B.plan(w, w.me, self.level, self.rng, lambda: (clock() - began) / self.seconds))
        return self.queue.pop(0)[1]
def match(a):
    d, seed, levels = a
    w = C.new_world((DECKS[d[0]], DECKS[d[1]]), seed); w.log = None
    bots = [Lab(levels[0], seed * 2), Lab(levels[1], seed * 2 + 1)]; log = []; think = []; beds = []; hp = []
    got = {c: (0, i) for i in (0, 1) for c in w.seats[i].hand}; played = {}
    while w.over is None and w.turn < 90:
        bot, t, x = bots[w.me], w.turn, []; bot.clock.begin(); bot.queue = []; t0 = time.process_time()
        while w.over is None and w.turn == t:
            act = bot.act(w); x.append(act)
            if act[0] == "play": played.setdefault(act[1], t)
            C.apply(w, act)
            for i in (0, 1):
                for c in w.seats[i].hand:
                    if c not in got: got[c] = (w.turn, i)
        think.append(round(time.process_time() - t0, 3)); log.append(x); hp.append([s.hp for s in w.seats])
        for i in (0, 1):
            if w.seats[i].deaths and i not in [b[0] for b in beds]: beds.append((i, w.turn))
    cards = [[w.names[c], i, t, played.get(c)] for c, (t, i) in got.items() if c[0] in "ab"]
    return dict(d=d, seed=seed, over=w.over, cause=w.cause, turn=w.turn, log=log, think=think, cards=cards, beds=beds, hp=hp, oil=[s.oil for s in w.seats])
def score(r, i): return 0.5 if r["over"] in (None, 2) else float(r["over"] == i)
def at(name): return name if "/" in name else f"/tmp/mce-out/{name}.jsonl"
def rows(files): return [json.loads(l) for f in map(at, files) if os.path.exists(f) for l in open(f)]
def table(R, out=print):
    pr, dk = collections.defaultdict(list), collections.defaultdict(list)
    for r in R:
        a = min(r["d"], key=NAMES.index); i = r["d"].index(a); b = r["d"][1 - i]; pr[a, b].append(score(r, i))
        for k in (0, 1): dk[r["d"][k]].append(score(r, k))
    for k, v in sorted(pr.items(), key=lambda kv: -abs(sum(kv[1]) / len(kv[1]) - .5)):
        m = sum(v) / len(v); out(f"  {k[0] + '-' + k[1]:20s} {100 * m:5.1f} of {len(v):4d}  +-{196 * (max(.01, m * (1 - m)) / len(v)) ** .5:.0f}")
    out("  decks " + "  ".join(f"{d} {100 * sum(dk[d]) / len(dk[d]):.0f}/{len(dk[d])}" for d in NAMES if dk[d]))
    fin = [r for r in R if r["over"] in (0, 1)]; th = sorted(t for r in R for t in r["think"])
    if fin: out(f"  first seat {100 * sum(r['over'] == 0 for r in fin) / len(fin):.0f}%  matches {len(R)}  half-turns median {sorted(r['turn'] for r in R)[len(R) // 2]}  {dict(collections.Counter(r['cause'] or 'cap' for r in R))}  s/turn mean {sum(th) / len(th):.2f} p99 {th[int(len(th) * .99)]:.2f}")
if __name__ == "__main__":
    os.makedirs("/tmp/mce-out", exist_ok=True)
    if sys.argv[1] == "table": table(rows(sys.argv[2:])); sys.exit()
    out, secs, procs, seed, pairs = sys.argv[2], float(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5]), sys.argv[6]
    assert C.__file__.endswith(".so") and B.__file__.endswith(".so"), "not compiled"
    mod(sys.argv[7] if len(sys.argv) > 7 else None); lv = [sys.argv[8] if len(sys.argv) > 8 else "hard"] * 2
    use = ALL if pairs == "all" else [p for p in ALL if pairs in p] if pairs in NAMES else [tuple(p.split("-")) for p in pairs.split(",")]
    assert all(p in ALL for p in use), use
    have = {(tuple(r["d"]), r["seed"]) for r in rows([out])}; t0 = time.time()
    jobs = (((a, b), s, lv) for n in range(3000 if "regular" in lv[0] or "plays=" in lv[0] else 400) for p in use for a, b in (p, p[::-1]) for s in [seed + n] if ((a, b), s) not in have)
    with mp.Pool(procs, maxtasksperchild=20) as pool, open(at(out), "a") as f:
        for r in pool.imap_unordered(match, jobs):
            f.write(json.dumps(r) + "\n"); f.flush()
            if time.time() - t0 > secs: pool.terminate(); break
    print(out, round(time.time() - t0), "s"); table(rows([out]))
