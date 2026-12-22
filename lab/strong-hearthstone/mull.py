"""mull.py HANDS PROCS SECS   opening hands: what each way to answer comes to when the quick player plays the match out (truth), and what a look 4, 6, 8 turns ahead says"""
import sys, os, json, time, random, math; sys.path.insert(0, os.getcwd())
from multiprocessing import Pool
from itertools import combinations
from src.cards.hearth import decks
from src.engine import hearthstone_core as C
from src.ai.hearthstone import bot as B
from src.ai.hearthstone.judge import judge
from src.ai.hearthstone.port import redeal
W = judge(); D = list(decks.CLASSES)
def one(seed):
    rng = random.Random(seed); a, b = rng.sample(D, 2)
    g = C.new_game((decks.deck(a), decks.deck(b)), seed); me = g.seat
    ids = [c.id for c in g.sides[me].hand]
    every = [frozenset(x) for k in range(len(ids) + 1) for x in combinations(ids, k)]
    few = [frozenset(m.src for m in l if m.kind == 'toss') for l in B.keeps(g, me)]
    line = lambda back: tuple(C.Move('toss', i) for i in sorted(back)) + (C.Move('done'),)
    out = {}
    for back in every:
        l = line(back)
        out[back] = [sum(B.tried(g, me, l, W, 200, 9000 + n) for n in range(N1)) / N1] + [sum(B.tried(g, me, l, W, k, 100 + n) for n in range(N2)) / N2 for k in (4, 8)]
    usual = few[0]
    key = {c.id: c.key for c in g.sides[me].hand}
    pick = lambda i, among: max(among, key=lambda b: out[b][i])
    # an unbiased word on the best: half the deals choose, the other half say
    return dict(cls=(a, b)[me], foe=(a, b)[1 - me], first=int(me == g.first), hand=[key[i] for i in ids], usual=out[usual][0], t4=out[pick(1, few)][0], t8=out[pick(2, few)][0], e4=out[pick(1, every)][0], e8=out[pick(2, every)][0],
                keep=out[frozenset()][0], all={','.join(sorted(key[i] for i in b)): v for b, v in out.items()})
N1, N2 = 200, 200
if __name__ == '__main__':
    end = time.time() + float(sys.argv[3]); R = []
    with Pool(int(sys.argv[2])) as p, open(os.path.expanduser('~/lab/strong-hearthstone/out/mull.jsonl'), 'w') as fo:
        for r in p.imap_unordered(one, range(70000, 70000 + int(sys.argv[1]))):
            R.append(r); fo.write(json.dumps(r) + '\n'); fo.flush()
            if time.time() > end: p.terminate(); break
    n = len(R); print(n, 'hands; won by the quick player when it answers')
    for k in ('usual', 'keep', 't4', 't8', 'e4', 'e8'):
        d = [r[k] - r['usual'] for r in R]; m = sum(d) / n; s = math.sqrt(sum((x - m) ** 2 for x in d) / n / n)
        print(f"  {k:6} {100*sum(r[k] for r in R)/n:.1f}  against usual {100*m:+.1f} (+-{200*s:.1f})")
