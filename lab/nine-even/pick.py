"""pick.py FITS.pkl [--weights 1,1] [--price .002] [--most 3] [--from P.json] [--ban a,b] [--out P.json] [--show P.json]"""
import sys, json, pickle, argparse
import numpy as np
q = argparse.ArgumentParser(); q.add_argument('fits'); q.add_argument('--weights', default='1,.6'); q.add_argument('--price', type=float, default=.002); q.add_argument('--most', type=int, default=3)
q.add_argument('--start', default=''); q.add_argument('--ban', default=''); q.add_argument('--out', default=''); q.add_argument('--show', default=''); q.add_argument('--full', action='store_true'); q.add_argument('--tries', type=int, default=3); q.add_argument('--steps', type=int, default=15000)
o = q.parse_args(); sys.argv = sys.argv[:1]; sys.path.insert(0, '~/lab/nine-even')
import fit as F
G = F.game('$LEAD/reports/even/hearthstone.py'); reg, hard, T, T2, n = pickle.load(open(o.fits, 'rb')); reg.G = hard.G = G; D = list(G.DECKS)
def show(pick):
    print('\n###', F.size(pick), 'changes:', F.words(G, pick))
    for f, Z, n in ((hard, T, 'Hard'), (reg, T2, 'Regular')):
        if o.full: print(n); F.told(*f.table(Z, pick), D); continue
        P, p = f.table(Z, pick); m = p.mean(0); two = {}
        for i, x in enumerate(P): two[x] = m[i]; two[x[::-1]] = 1 - m[i]
        far = sorted(((max(v, 1 - v), x if v > .5 else x[::-1]) for x, v in zip(P, m)), reverse=True)
        print(f'  {n:8}worst {50 + 100 * abs(m - .5).max():.0f} (expected {50 + 100 * abs(p - .5).max(1).mean():.0f}), mean off {100 * abs(m - .5).mean():.1f}; decks', ' '.join(f"{d} {100 * np.mean([two[d, e] for e in D if e != d]):.0f}" for d in D), '|', ', '.join(f'{a}>{b} {100 * v:.0f}' for v, (a, b) in far if v > .565))
load = lambda p: json.load(open(p)) if p else dict(decks={}, numbers={})
if o.show: show(load(o.show)); sys.exit()
show(load(''))
w = [float(x) for x in o.weights.split(',')]; sides = [F.Side(hard, T, w[0]), F.Side(reg, T2, w[1])]; ban = set(filter(None, o.ban.split(',')))
got = [F.search(sides, o.price, o.most, load(o.start), ban, 1 + k, o.steps) for k in range(o.tries)]
for s, p in sorted(got, key=lambda x: x[0]): print(f'score {s:.4f}'); show(p)
if o.out: json.dump(min(got, key=lambda x: x[0])[1], open(o.out, 'w'), indent=1)
