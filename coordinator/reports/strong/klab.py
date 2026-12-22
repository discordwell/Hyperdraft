"""Kindling: Hard with the learned judge against Hard, same deck both sides.  klab.py N K A B   A,B: old|new[:turns=120,deals=12,ahead=2,judge=FILE]"""
import sys, os, time, math, random, collections, json; sys.path.insert(0, os.getcwd())
from dataclasses import replace
from multiprocessing import Pool
from src.ai.kindling import judge as J, quick as Q
from src.ai.kindling.bot import Bot, HARD, REGULAR
from src.ai.kindling.port import redeal
from src.ai.core.seeds import bot_rng
from src.cards.kindling import BOOK, DECKS
from src.engine import kindling_core as C
_W = {}
def learned(st, me, w):
    if st.winner is not None: return float(st.winner == me)
    z = sum(w.get(k, 0.0) * x for k, x in J.features(st).items())
    p = 1 / (1 + math.exp(-max(-30, min(30, z)))); return p if st.active == me else 1 - p
def old(st, me, w):
    if st.winner is not None: return float(st.winner == me)
    return 1.0 / (1.0 + math.exp(-max(-300.0, min(300.0, J.judge(st, me))) / 28.0))
class My(Bot):
    chance, w, spent, n = staticmethod(old), None, 0.0, 0
    def _fares(self, st, who, line, seed):
        world, rng = st.copy(), bot_rng(seed); redeal(world, who, rng)
        for move in line:
            if move not in C.moves(world): return -1.0
            C.do(world, move)
        last = world.turn + self.effort.ahead
        while world.winner is None and world.turn < last: C.do(world, Q.pick(world, rng))
        return self.chance(world, who, self.w)
    def move(self, st):
        t = time.process_time(); m = super().move(st); self.spent += time.process_time() - t; self.n += 1; return m
def make(spec, seat, seed):
    name, _, more = spec.partition(':'); kv = dict(p.split('=') for p in more.split(',') if p); f = kv.pop('judge', 'src/ai/kindling/judge.json'); base = REGULAR if name == 'regular' else HARD
    b = My(seat, replace(base, **{k: float(v) if k == 'odd' else int(v) for k, v in kv.items()}), bot_rng(seed))
    if name == 'new': b.chance = learned; b.w = _W.setdefault(f, json.load(open(f)))
    return b
def match(x):
    d, seed, a, b = x; st = C.new_state(BOOK, (DECKS[d].cards, DECKS[d].cards), seed); bots = [make(a, 'P1', seed * 3), make(b, 'P2', seed * 3 + 1)]
    while st.winner is None and st.turn < 120: C.do(st, bots[C.to_move(st)[0]].move(st))
    return x, st.winner, [b.spent for b in bots], st.turn
if __name__ == '__main__':
    n, k, a, b = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3], sys.argv[4]; D = list(DECKS)
    jobs = [j for s in range(n) for j in ((D[s % len(D)], 900 + s, a, b), (D[s % len(D)], 900 + s, b, a))]
    won, by, cpu, turns, t0 = [0, 0], collections.defaultdict(lambda: [0, 0]), [0, 0], 0, time.time()
    with Pool(k) as p:
        for (d, s, x, y), w, sp, t in p.imap_unordered(match, jobs):
            me = 0 if x == a else 1; r = 0.5 if w not in (0, 1) else float(w == me); won[0] += r; won[1] += 1; by[d][0] += r; by[d][1] += 1; cpu[0] += sp[me]; cpu[1] += sp[1 - me]; turns += t
    p = won[0] / won[1]; print(f"{a} v {b}: {100*p:.0f}% of {won[1]} (+-{196*math.sqrt(max(.05,p*(1-p))/won[1]):.0f}); {time.time()-t0:.0f} s, cpu a match {cpu[0]/won[1]:.1f} and {cpu[1]/won[1]:.1f}, {turns/won[1]:.0f} turns", '; '.join(f'{d} {100*w/m:.0f}/{m}' for d, (w, m) in by.items()))
