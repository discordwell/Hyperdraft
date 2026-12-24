"""lab.py play OUT SECS PROCS SEED PAIRS [MOD] [LEVEL]   goes on with out/OUT.jsonl: every pairing in turn, each deal from both seats. A pairing stops at
                                             MIN matches (env, 60) once it is surely inside 60 to 40 (90 of 100), and at MAX (env, 240) in any case
   lab.py table FILES..                      shares by pairing and deck
PAIRS: all | a-b,c-d | deck. MCROOT: the compiled tree. MOD: mods/MOD.py, exec'd with DECKS, W (world), C (core), B (bot), swap. LEVEL: hard | regular
The bots play as the table runs them: Bot.decide's queue, the table's Patience over the bot's seconds, here on the process' own work."""
import sys, os, json, time, random, math, dataclasses, collections, gc, multiprocessing as mp
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.environ.get("MCROOT") or f"{HERE}/cc/base")
import src.cards.minecraft.world as W
import src.engine.minecraft_core as C, src.ai.minecraft.bot as B
DECKS = W.DECKS; NAMES = list(DECKS)
ALL = [(a, b) for i, a in enumerate(NAMES) for b in NAMES[i + 1:]]
WAITS = {"regular": 1.5, "hard": 4.0}  # src/table/patience.py
def swap(deck, out, into, n=1):
    d = DECKS[deck]
    for _ in range(n): d[d.index(out)] = into
def mod(name):
    if name and name != "-": exec(compile(open(f"{HERE}/mods/{name}.py").read(), name, "exec"), dict(DECKS=DECKS, W=W, C=C, B=B, swap=swap, dataclasses=dataclasses))
class Cpu:
    def __init__(self, seconds): self.seconds = seconds; self.begin()
    def begin(self): self.since = time.process_time()
    def __call__(self): return self.seconds * math.expm1(min((time.process_time() - self.since) / self.seconds, 99.0))
class Lab:
    def __init__(self, level, seed): self.level, self.seconds, self.rng, self.clock, self.queue = B.LEVELS[level], B.SECONDS[level], random.Random(seed), Cpu(WAITS[level]), []
    def act(self, w):
        if not self.queue or self.queue[0][0] != B.key(w):
            clock, began = self.clock, self.clock()
            self.queue = B.known_part(w, B.plan(w, w.me, self.level, self.rng, lambda: (clock() - began) / self.seconds))
        return self.queue.pop(0)[1]
def match(a):
    d, seed, level = a; gc.disable()
    w = C.new_world((DECKS[d[0]], DECKS[d[1]]), seed); w.log = None
    bots = [Lab(level, seed * 2), Lab(level, seed * 2 + 1)]; log = []; think = []; hp = []; beds = []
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
        gc.collect(0)
    gc.collect()
    cards = [[w.names[c], i, t, played.get(c)] for c, (t, i) in got.items() if c[0] in "ab"]
    return dict(d=d, seed=seed, over=w.over, cause=w.cause, turn=w.turn, log=log, think=think, cards=cards, beds=beds, hp=hp, oil=[s.oil for s in w.seats])
def score(r, i): return 0.5 if r["over"] in (None, 2) else float(r["over"] == i)
def rows(files): return [json.loads(l) for f in files if os.path.exists(f"{HERE}/out/{f}.jsonl") for l in open(f"{HERE}/out/{f}.jsonl") if l.endswith("}\n")]
def pair(d): return tuple(sorted(d, key=NAMES.index))
def table(R, out=print):
    pr, dk = collections.defaultdict(list), collections.defaultdict(list)
    for r in R:
        p = pair(r["d"]); pr[p].append(score(r, r["d"].index(p[0])))
        for k in (0, 1): dk[r["d"][k]].append(score(r, k))
    for k, v in sorted(pr.items(), key=lambda kv: -abs(sum(kv[1]) / len(kv[1]) - .5)):
        m = sum(v) / len(v); out(f"  {k[0] + '-' + k[1]:20s} {100 * m:5.1f} of {len(v):4d}  +-{196 * (max(.01, m * (1 - m)) / len(v)) ** .5:.0f}")
    out("  decks " + "  ".join(f"{d} {100 * sum(dk[d]) / len(dk[d]):.0f}/{len(dk[d])}" for d in NAMES if dk[d]))
    fin = [r for r in R if r["over"] in (0, 1)]; th = sorted(t for r in R for t in r["think"])
    if fin: out(f"  first seat {100 * sum(r['over'] == 0 for r in fin) / len(fin):.0f}%  matches {len(R)}  half-turns median {sorted(r['turn'] for r in R)[len(R) // 2]}  {dict(collections.Counter(r['cause'] or 'cap' for r in R))}  s/turn mean {sum(th) / len(th):.2f} p99 {th[int(len(th) * .99)]:.2f}", )
def settled(v, least, most):
    n = len(v); m = sum(v) / max(1, n)
    return n >= most or n >= least and abs(m - .5) + 1.28 * (max(.01, m * (1 - m)) / n) ** .5 < .10
if __name__ == "__main__":
    if sys.argv[1] == "table": table(rows(sys.argv[2:])); sys.exit()
    out, secs, procs, seed, pairs = sys.argv[2], float(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5]), sys.argv[6]
    assert C.__file__.endswith(".so") and B.__file__.endswith(".so"), "not compiled"
    mod(sys.argv[7] if len(sys.argv) > 7 else None); level = sys.argv[8] if len(sys.argv) > 8 else "hard"
    use = ALL if pairs == "all" else [p for p in ALL if pairs in p] if pairs in NAMES else [tuple(p.split("-")) for p in pairs.split(",")]
    assert all(p in ALL for p in use), use
    least, most = int(os.environ.get("MIN", 60)), int(os.environ.get("MAX", 240))
    old = rows([out]); have = {(tuple(r["d"]), r["seed"]) for r in old}; t0 = time.time(); shares = collections.defaultdict(list)
    for r in old: p = pair(r["d"]); shares[p].append(score(r, r["d"].index(p[0])))
    def jobs():
        for n in range(100000):
            left = [p for p in use if not settled(shares[p], least, most)]
            if not left: return
            for p in left:
                for a, b in (p, p[::-1]):
                    if ((a, b), seed + n) not in have: yield (a, b), seed + n, level
    with mp.Pool(procs, maxtasksperchild=20) as pool, open(f"{HERE}/out/{out}.jsonl", "a") as f:
        run, asked = [], jobs()  # asked one by one, so that a settled pairing gets no more
        while time.time() - t0 < secs:
            while len(run) < procs and (j := next(asked, None)): run.append(pool.apply_async(match, (j,)))
            if not run: break
            for x in [x for x in run if x.ready()]:
                run.remove(x); r = x.get(); p = pair(r["d"]); shares[p].append(score(r, r["d"].index(p[0]))); f.write(json.dumps(r) + "\n"); f.flush()
            time.sleep(.02)
        pool.terminate()
    print(out, round(time.time() - t0), "s"); table(rows([out]))
