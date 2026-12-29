"""open.py ROWS..: Quick Money: wins with a card in the hand it began with (turn 0/1) and without; the own turn at which it won."""
import json, sys
from collections import defaultdict, Counter
R = {}
for p in sys.argv[1:]:
    for r in map(json.loads, open(p)):
        if 'err' not in r and r['w'] in (0, 1) and 'Quick Money' in (r['a'], r['b']): R[r['seed']] = r
R = list(R.values()); C = defaultdict(lambda: [0, 0]); n = w = 0; own = Counter(); lost = Counter()
for r in R:
    i = 0 if r['a'] == 'Quick Money' else 1; won = r['w'] == i; n += 1; w += won; t = r['T'][-1]['t']; (own if won else lost)[(t + 1) // 2] += 1
    for c in {c for c, t, p in r['held'][i] if t <= 1}: C[c][0] += 1; C[c][1] += won
print(n, 'wins', round(100 * w / n, 1), '| own turn of a win: ' + ' '.join(f'{k}:{100 * v / w:.0f}' for k, v in sorted(own.items())), '| of a loss: ' + ' '.join(f'{k}:{100 * v / (n - w):.0f}' for k, v in sorted(lost.items())))
from math import sqrt
print('  '.join(f"{c} {100 * (k / m - (w - k) / (n - m)):+.1f}±{196 * sqrt(.25 / m + .25 / (n - m)):.1f}" for c, (m, k) in sorted(C.items(), key=lambda x: -(x[1][1] / x[1][0]))))
