"""hand.py FITS START.json "Deck: +1 a, -1 b" ...   each on top of START (that deck's part replaced), in one line"""
import sys, json, pickle, copy
import numpy as np
a = sys.argv[1:]; sys.argv = sys.argv[:1]
import fit as F
G = F.game('$LEAD/reports/even/hearthstone.py'); reg, hard, T, T2, n = pickle.load(open(a[0], 'rb')); reg.G = hard.G = G; D = list(G.DECKS); st = json.load(open(a[1]))
for s in ['', *a[2:]]:
    p = copy.deepcopy(st)
    for part in filter(None, s.split(';')):
        d, _, x = part.strip().partition(':'); w = x.replace(',', ' ').split(); p['decks'][d] = {}
        for k, c in zip(w[::2], w[1::2]): p['decks'][d][c] = p['decks'][d].get(c, 0) + int(k)
        assert sum(p['decks'][d].values()) == 0, part
    line = []
    for f, Z in ((hard, T), (reg, T2)):
        P, pr = f.table(Z, p); m = pr.mean(0); two = {}
        for i, x in enumerate(P): two[x] = m[i]; two[x[::-1]] = 1 - m[i]
        far = sorted(((max(v, 1 - v), x if v > .5 else x[::-1]) for x, v in zip(P, m)), reverse=True)
        line.append(f"off {100 * abs(m - .5).mean():.1f} " + ' '.join(f"{d[:4]}{100 * np.mean([two[d, e] for e in D if e != d]):.0f}" for d in D) + ' | ' + ' '.join(f'{x[:4]}>{y[:4]}{100 * v:.0f}' for v, (x, y) in far[:9]))
    print('\n' + (s or 'START')); print('  H', line[0]); print('  R', line[1])
