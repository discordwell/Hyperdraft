"""lab.py gather OUT.jsonl SECS PROCS SEED | the rest are functions. MCROOT: the compiled tree of the bot that plays."""
import sys, os, json, time, random, math, multiprocessing as mp
sys.path.insert(0, os.environ.get("MCROOT", "/tmp/mcs/cc/old"))
from src.cards.minecraft.world import DECKS
import src.engine.minecraft_core as C, src.ai.minecraft.bot as B, src.ai.minecraft.port as P
assert C.__file__.endswith(".so") and B.__file__.endswith(".so"), "not compiled"
NAMES = list(DECKS)
class Cpu:
    """The table's clock (src/table/patience.py), going by this process' own work, so that neighbours do not count."""
    def __init__(self, seconds=4.0): self.seconds = seconds; self.begin()
    def begin(self): self.since = time.process_time()
    def __call__(self): return self.seconds * math.expm1(min((time.process_time() - self.since) / self.seconds, 99.0))
class Lab:
    """A bot as the table runs it: queue, clock, level."""
    def __init__(self, level, seed, clock=None, mod=B):
        self.mod, self.level, self.seconds, self.rng = mod, mod.LEVELS[level], mod.SECONDS[level], random.Random(seed)
        self.clock, self.queue, self.plans = clock or Cpu(1.5 if level == "regular" else 4.0), [], 0
    def act(self, w):
        if not self.queue or self.queue[0][0] != self.mod.key(w):
            clock, began = self.clock, self.clock()
            self.queue = self.mod.known_part(w, self.mod.plan(w, w.me, self.level, self.rng, lambda: (clock() - began) / self.seconds)); self.plans += 1
        return self.queue.pop(0)[1]
def turn(bot, w):
    """``bot`` plays the turn of ``w`` out: its acts, the thinking time. ``w`` is changed."""
    t, acts = w.turn, []; bot.clock.begin(); bot.queue = []; t0 = time.process_time()
    while w.over is None and w.turn == t:
        a = bot.act(w); acts.append(a); C.apply(w, a)
    return acts, time.process_time() - t0
def match(a):
    seed, levels = a; rng = random.Random(seed); d = [rng.choice(NAMES), rng.choice(NAMES)]
    w = C.new_world((DECKS[d[0]], DECKS[d[1]]), seed); w.log = None; w.tally = None
    bots = [Lab(levels[0], seed * 2), Lab(levels[1], seed * 2 + 1)]; log = []; think = []
    while w.over is None and w.turn < 90:
        x, t = turn(bots[w.me], w); log.append(x); think.append(round(t, 3))
    return dict(d=d, seed=seed, over=w.over, cause=w.cause, log=log, think=think)
def replay(x):
    """At the start of every turn: the world; then the acts made in it."""
    w = C.new_world((DECKS[x["d"][0]], DECKS[x["d"][1]]), x["seed"]); w.log = None; w.tally = None
    for acts in x["log"]:
        acts = [tuple(a) for a in acts]
        yield w.copy(), acts
        for a in acts: C.apply(w, a)
    assert w.over == x["over"], (w.over, x["over"])
def pct(v, q): v = sorted(v); return v[min(len(v) - 1, int(len(v) * q))]
if __name__ == "__main__" and sys.argv[1] == "gather":
    out, secs, procs, seed = sys.argv[2], float(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5]); t0 = time.time(); n = 0; th = []
    lv = (sys.argv[6].split(",") if len(sys.argv) > 6 else ["hard", "hard"])
    with mp.Pool(procs, maxtasksperchild=20) as p, open(out, "w") as f:
        for x in p.imap_unordered(match, ((s, lv) for s in range(seed, seed + 100000))):
            f.write(json.dumps(x) + "\n"); f.flush(); n += 1; th += x["think"]
            if time.time() - t0 > secs: p.terminate(); break
    print(n, "matches", len(th), "turns; thinking: median", pct(th, .5), "p99", pct(th, .99), "slowest", max(th), "in", round(time.time() - t0), "s")
