"""agree.py FILE PROCS EVERY: at the positions of agree.cpp the game's own Hard (10,000 looks) beside the twin's two runs"""
import sys, gc, random, math, multiprocessing as mp
if not hasattr(gc, 'get_threshold'): gc.get_threshold = lambda: (700, 10, 10); gc.set_threshold = lambda *a: None
sys.path.insert(0, '~/wt/cats-balance')
from src.engine import cat_house as E
from src.cards.cats.house import CATS, HEADS
from src.ai.cat_house.bot import search, LOOKS
for l in open('~/lab/cats-even/diff.py'):
    if l.startswith('order='): exec(l)
    if l.startswith('heads='): exec(l)
H = 6; lines = open(sys.argv[1]).read().split('\n'); G = []
for l in lines:
    if l.startswith('G'): G.append([l])
    elif l: G[-1].append(l)
def game(k):
    L = G[k]; a = list(map(int, L[0].split()[1:])); d = [(HEADS[heads[a[p] - 1]], tuple(CATS[order[j - 1]] for j in a[3 + 14 * p:17 + 14 * p])) for p in range(2)]
    h = E.deal(tuple(d), 0, a[2])
    for p in range(2): z = list(map(int, L[1 + p].split()[1:])); h.hand[p] = z[:H]; h.library[p] = z[H:]
    h.seen = [0, 0]; E._look(h); h.events = []; out = []; rng = random.Random(k); n = 0
    for l in L[3:]:
        if l[0] == 'M': E.play(h, int(l.split()[1])); continue
        n += 1
        if (n + k) % EVERY: continue
        A, wa, B, wb = [x.split() for x in l[1:].split('|')]; me = int(A.pop(0)); f = lambda X: {int(x.split(':')[0]): int(x.split(':')[1]) / LOOKS for x in X}; A, B = f(A), f(B)
        assert E.to_move(h) == me and set(E.legal(h)) == set(A), (k, l)
        found = search(h, me, LOOKS, rng); P = {m: v[0] / LOOKS for m, v in found.items()}; w = sum(v[1] for v in found.values()) / LOOKS
        top = lambda D: max(sorted(D), key=lambda m: D[m]); tv = lambda X, Y: sum(abs(X.get(m, 0) - Y.get(m, 0)) for m in A) / 2
        val = lambda m: found[m][1] / max(1, found[m][0]) if m in found else 0
        out.append((h.phase, h.round, me, len(A), top(A) == top(B), top(P) == top(A), top(P) == top(B), tv(A, B), tv(P, A), tv(P, B), float(wa[0]), float(wb[0]), w))
    return out
if __name__ == '__main__':
    EVERY = int(sys.argv[3]); R = []
    with mp.get_context('fork').Pool(int(sys.argv[2])) as p:
        for o in p.imap_unordered(game, range(len(G))): R += o
    def say(t, R):
        n = max(1, len(R)); m = lambda i: sum(r[i] for r in R) / n; d = [r[12] - (r[10] + r[11]) / 2 for r in R]; e = [r[10] - r[11] for r in R]; sd = lambda d: math.sqrt(sum(x * x for x in d) / n)
        print(f'{t:16} {len(R):4} positions | same move: twin with itself {m(4):.3f}, game with twin {(m(5) + m(6)) / 2:.3f} | shares apart: {m(7):.4f}, {(m(8) + m(9)) / 2:.4f} | worth: game minus twin {sum(d) / n:+.4f} (spread {sd(d):.4f}; twin with itself {sd(e):.4f})')
    say('all', R)
    for ph in sorted({str(r[0]) for r in R}): say(ph, [r for r in R if str(r[0]) == ph])
    for s in (0, 1): say(f'seat {s}', [r for r in R if r[2] == s])
    for a, b in ((1, 3), (4, 6), (7, 10)): say(f'rounds {a} to {b}', [r for r in R if a <= r[1] <= b])
