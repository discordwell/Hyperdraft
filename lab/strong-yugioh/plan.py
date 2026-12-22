"""Whether planning a whole turn ahead costs strength: a player that plays Hard's first choice and the rest of the turn as planned with STEP tries a move, against Hard itself.
plan.py KIND SECONDS PROCS   KIND: own:STEP | full:STEP:TRIES[:FIRST] | hard   same deck, both seats, same deals for every KIND."""
import sys, os, random, time, math, collections; sys.path.insert(0, os.getcwd())
from multiprocessing import Pool
from src.ai.yugioh import bot as B, guide as G, sense, win
from src.ai.yugioh.port import new_game
from src.cards.yugioh.core_decks import DECKS
from src.engine import yugioh_core as Y
NAMES = sorted(DECKS); KIND = sys.argv[1].split(':'); never = lambda: False
def weigh(d, me, lines, rng, tries):
    alive = [[l, 0.0, 0] for l in lines]; rounds = max(1, (len(alive) - 1).bit_length())
    for r in range(rounds):
        for _ in range(max(2, tries // rounds // len(alive))):
            s = rng.getrandbits(60)
            for x in alive: x[1] += G.fares(d, me, x[0], s); x[2] += 1
        alive.sort(key=lambda x: -x[1] / x[2]); alive = alive[:(len(alive) + 1) // 2]
    return alive[0][0]
class Plan:
    def __init__(self, me, rng): self.me, self.rng, self.q = me, rng, []
    def __call__(self, d):
        me, rng, legal = self.me, self.rng, Y.moves(d, every=True)
        if self.q:
            m = self.q.pop(0)
            if m in legal: return m
            self.q = []
        if KIND[0] == 'hard': return B.think(d, me, rng, B.HARD)
        if d.active == me and (l := win.winning(d, 2000)[0]): self.q = list(l); return self.q.pop(0)
        step = int(KIND[1])
        if KIND[0] == 'own':
            if d.ask.kind == 'main' and d.phase != 'battle' and (g := G.gift(d)): return g
            m = B.think(d, me, rng, B.HARD); mind = B.Mind(tries=step)
            line, _, _ = G.follow(G.dealt(d, me, rng), me, (m,), rng, lambda n: B.think(n, me, rng, mind)); line = line or (m,)
        else:
            lines = G.turns(d, me, rng, 8, never, step=step); line = lines[0] if len(lines) == 1 else weigh(d, me, lines, rng, int(KIND[2]))
        self.q = list(line); return self.q.pop(0)
def match(job):
    seed, me = job; deck = NAMES[seed % len(NAMES)]; d = new_game(DECKS[deck], DECKS[deck], 700000 + seed).duel; d.log = None; d.silent = frozenset((0, 1))
    p = Plan(me, random.Random(seed * 2 + me)); rng = random.Random(seed * 2 + 1 - me); n = 0
    while d.over is None and n < 3000:
        n += 1; mv = Y.moves(d); s = d.ask.seat
        if len(mv) == 1:
            m = mv[0]
            if s == me: p.q = []
        elif s == me: m = p(d)
        else:
            m = B.think(d, s, rng, B.HARD)
            if m != Y.PASS: p.q = []
        Y.take(d, m)
    return deck, .5 if d.over is None or d.over[0] is None else float(d.over[0] == me)
if __name__ == '__main__':
    t0 = time.time(); w = collections.defaultdict(list)
    with Pool(int(sys.argv[3])) as pool:
        for k, r in pool.imap_unordered(match, ((s, m) for s in range(100000) for m in (0, 1)), chunksize=1):
            w[k].append(r)
            if time.time() - t0 > float(sys.argv[2]): pool.terminate(); break
    a = [x for v in w.values() for x in v]; print(sys.argv[1], '%.1f%% of %d (+-%.1f)' % (100 * sum(a) / len(a), len(a), 98 / math.sqrt(len(a))), {k: '%.0f/%d' % (100 * sum(v) / len(v), len(v)) for k, v in sorted(w.items())}, '%.2f s a match' % ((time.time() - t0) * int(sys.argv[3]) / len(a)), flush=True)
