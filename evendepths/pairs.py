"""pairs.py TREE VARIANT SECONDS PROCS SEED OUT [--level hard] [--pairs a-b,c-d] [--max N per pairing]
The bot of TREE on both sides, on the table's clock (counted in seconds of the processor, so a crowded machine takes nothing from it).
Each deal is played from both seats. Every match is appended to OUT as one line with all its moves."""
import sys, argparse
ap = argparse.ArgumentParser(); [ap.add_argument(x) for x in ("tree", "variant")]; ap.add_argument("seconds", type=float); ap.add_argument("procs", type=int); ap.add_argument("seed", type=int); ap.add_argument("out")
ap.add_argument("--level", default="hard"); ap.add_argument("--pairs", default=""); ap.add_argument("--max", type=int, default=10**6); ap.add_argument("--effort", default="")
ask = ap.parse_args()
sys.path[0] = f"/tmp/evendepths/{ask.tree}"; sys.path.insert(1, "/tmp/evendepths")
import os, time, json, random, math, collections
from itertools import combinations
from multiprocessing import get_context
from src.engine import depths_core as C
from src.ai.depths import think, win, judge
from src.ai.depths.bot import Bot
from src.ai.depths.port import DepthsGame, PORT, SEATS, move_id
from src.table.patience import Patience
from src.cards.depths.fleets import FLEETS
import variants
assert all(m.__file__.endswith(".so") for m in (C, think, win, judge))
variants.lay(ask.variant)

class Mine(Patience):
    def begin(self): self.since = time.thread_time()
    def __call__(self):
        waited = (time.thread_time() - self.since) / self.seconds
        return self.seconds * math.expm1(min(waited, 99.0))

def play(decks, seed, level=ask.level):
    sea = C.new_sea((FLEETS[decks[0]], FLEETS[decks[1]]), seed); bots = [Bot(SEATS[i], level, random.Random(seed * 2 + i)) for i in (0, 1)]
    for b in bots:
        b.clock = Mine(level)
        if ask.effort:
            e = b.level.effort._replace(**{k: int(v) for k, v in (x.split("=") for x in ask.effort.split(","))}); b.thinker.effort = e; b.level = type(b.level)(e, b.level.seconds)
    used = [collections.Counter(), collections.Counter()]; drawn = [set(), set()]; log = []; waits = [[], []]; last = None
    while sea.winner is None and sea.turn < 100 and len(log) < 1500:
        w = C.to_move(sea)
        for i in (0, 1): drawn[i].update(h.card.name for h in sea.sides[i].hand)
        if w != last:
            if last is not None: waits[last].append(time.thread_time() - bots[last].clock.since)
            bots[w].clock.begin(); last = w
        listed = C.moves(sea); game = DepthsGame(sea.copy()); a = bots[w].decide(game, PORT.decision(game), PORT)
        m = next(m for m in listed if move_id(m) == a.id)
        if m.kind in ("launch", "play"): used[w][next(h.card.name for h in sea.sides[w].hand if h.id == m.source)] += 1
        log.append([m.kind, m.source, list(m.targets), m.depth, m.dark]); C.do(sea, m)
    waits = [x for y in waits for x in y]
    return dict(variant=ask.variant, level=level, decks=decks, seed=seed, winner=sea.winner, turn=sea.turn, cause=sea.cause, hull=[max(0, sea.flagship(i).left) for i in (0, 1)] if hasattr(sea, "flagship") else None,
                used=[dict(u) for u in used], drawn=[sorted(d) for d in drawn], wait=round(sum(waits) / max(1, len(waits)), 3), slow=round(max(waits), 2), log=log)

END = time.time() + ask.seconds
def job(a):
    if time.time() > END: return None
    r = play(*a)
    with open(ask.out, "a") as f: f.write(json.dumps(r) + "\n")
    return 1

if __name__ == "__main__":
    pairs = [tuple(p.split("-")) for p in ask.pairs.split(",")] if ask.pairs else list(combinations(FLEETS, 2)); rng = random.Random(ask.seed); jobs = []
    for _ in range(min(ask.max // 2, 5000)):
        for a, b in pairs:
            s = rng.getrandbits(30); jobs += [([a, b], s), ([b, a], s)]
    with get_context("fork").Pool(ask.procs) as pool:
        print(sum(1 for r in pool.imap_unordered(job, jobs) if r), "matches")
