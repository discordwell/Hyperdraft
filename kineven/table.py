"""table.py ROWS..: the plain table: the first deck's wins of 100 with its count, the decks, who begins, ends by an empty deck."""
import json, sys, collections
D = ['storm', 'orchard', 'fen', 'thieves', 'tent', 'dawn']; rs = [r for p in sys.argv[1:] for r in map(json.loads, open(p)) if r.get('w') in (0, 1)]
w = collections.defaultdict(lambda: [0, 0])
for r in rs:
    for a, b, won in ((r['a'], r['b'], r['w'] == 0), (r['b'], r['a'], r['w'] == 1)): w[a, b][0] += won; w[a, b][1] += 1
print(len(rs), 'matches; who begins wins %.3f' % (sum(r['w'] == r['first'] for r in rs) / len(rs)), 'empty deck %.3f' % (sum(r['empty'] for r in rs) / len(rs)), 'turns %.1f' % (sum(r['turn'] for r in rs) / len(rs)), 's %.2f' % (sum(r['t'] for r in rs) / len(rs)))
print(' ' * 9 + ' '.join(f'{b[:7]:>7}' for b in D) + '    all')
for a in D:
    n = sum(w[a, b][1] for b in D if b != a); print(f'{a:9}' + ' '.join(f'{100 * w[a, b][0] / max(1, w[a, b][1]):7.1f}' if a != b else '      -' for b in D) + f'  {100 * sum(w[a, b][0] for b in D if b != a) / max(1, n):5.1f}')
print('worst first:', '; '.join(f'{a}-{b} {100 * x / n:.0f}+-{196 * (x / n * (1 - x / n) / n) ** .5:.0f} of {n}' for (a, b), (x, n) in sorted(w.items(), key=lambda y: -y[1][0] / max(1, y[1][1])) if n and x / n >= .5))
