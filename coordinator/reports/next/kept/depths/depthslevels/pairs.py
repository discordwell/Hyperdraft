"""pairs.py TREE VARIANT SECONDS PROCS SEED OUT [--a SPEC] [--b SPEC] [--pairs a-b,c-d] [--max N per pairing]
Two bots of TREE on the table's clock (counted in seconds of the processor). SPEC = level[,field=value...], e.g. regular,wins=300,beam=3; without --b both sides
are --a. Each deal is played from both seats (with --b: and each seat by both bots). Every match is a line in OUT with all its moves; `by` names each side's bot."""
import sys, argparse
ap = argparse.ArgumentParser(); [ap.add_argument(x) for x in ("tree", "variant")]; ap.add_argument("seconds", type=float); ap.add_argument("procs", type=int); ap.add_argument("seed", type=int); ap.add_argument("out")
ap.add_argument("--a", default="hard"); ap.add_argument("--b", default=""); ap.add_argument("--pairs", default=""); ap.add_argument("--max", type=int, default=10**6); ap.add_argument("--mirror", action="store_true")
ask = ap.parse_args()
sys.path[0] = f"/tmp/depthslevels/{ask.tree}"; sys.path.insert(1, "/tmp/depthslevels")
import os, time, json, random, math, collections, resource
resource.setrlimit(resource.RLIMIT_AS, (2 << 30, 2 << 30))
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

def bot(i, spec, seed):
    level, *more = spec.split(","); j = [x[6:] for x in more if x.startswith("judge=")]; more = [x for x in more if not x.startswith("judge=")]; b = Bot(SEATS[i], level, random.Random(seed * 2 + i)); b.clock = Mine(level)
    if more:
        e = b.level.effort._replace(**{k: type(getattr(b.level.effort, k))(float(v)) for k, v in (x.split("=") for x in more)}); b.thinker.effort = e; b.level = type(b.level)(e, b.level.seconds)
    b.judge = JUDGES.setdefault(j[0], None) if j else think_judge
    if b.judge is None: b.judge = JUDGES[j[0]] = judge.Judge(json.load(open(f"/tmp/depthslevels/{j[0]}.json")))
    return b

JUDGES = {}; think_judge = think.JUDGE
def play(decks, seed, by):
    sea = C.new_sea((FLEETS[decks[0]], FLEETS[decks[1]]), seed); bots = [bot(i, by[i], seed) for i in (0, 1)]
    used = [collections.Counter(), collections.Counter()]; drawn = [set(), set()]; log = []; waits = [[], []]; last = None
    while sea.winner is None and sea.turn < 100 and len(log) < 1500:
        w = C.to_move(sea)
        for i in (0, 1): drawn[i].update(h.card.name for h in sea.sides[i].hand)
        if w != last:
            if last is not None: waits[last].append(time.thread_time() - bots[last].clock.since)
            bots[w].clock.begin(); last = w
        listed = C.moves(sea); game = DepthsGame(sea.copy()); think.JUDGE = bots[w].judge; a = bots[w].decide(game, PORT.decision(game), PORT)
        m = next(m for m in listed if move_id(m) == a.id)
        if m.kind in ("launch", "play"): used[w][next(h.card.name for h in sea.sides[w].hand if h.id == m.source)] += 1
        log.append([m.kind, m.source, list(m.targets), m.depth, m.dark]); C.do(sea, m)
    f = lambda x: [round(sum(x) / max(1, len(x)), 3), round(max(x, default=0), 2)]
    both = waits[0] + waits[1]
    return dict(variant=ask.variant, by=by, decks=decks, seed=seed, winner=sea.winner, turn=sea.turn, cause=sea.cause, hull=[max(0, sea.flagship(i).left) for i in (0, 1)],
                used=[dict(u) for u in used], drawn=[sorted(d) for d in drawn], wait=f(both)[0], slow=f(both)[1], waits=[f(waits[0]), f(waits[1])], log=log)

END = time.time() + ask.seconds
def job(a):
    if time.time() > END: return None
    r = play(*a)
    with open(ask.out, "a") as f: f.write(json.dumps(r) + "\n")
    return 1

if __name__ == "__main__":
    pairs = [tuple(p.split("-")) for p in ask.pairs.split(",")] if ask.pairs else list(combinations(FLEETS, 2)); rng = random.Random(ask.seed); jobs = []
    if ask.mirror: pairs += [(d, d) for d in FLEETS]
    for _ in range(min(ask.max // 2, 5000)):
        for a, b in pairs:
            s = rng.getrandbits(30)
            for by in ([(ask.a, ask.a)] if not ask.b else [(ask.a, ask.b), (ask.b, ask.a)]): jobs += [([a, b], s, by), ([b, a], s, by)]
    with get_context("fork").Pool(ask.procs) as pool:
        print(sum(1 for r in pool.imap_unordered(job, jobs) if r), "matches")
