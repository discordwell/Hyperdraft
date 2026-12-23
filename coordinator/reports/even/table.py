"""table.py GAME.py ROWS.. [--level L]   the plain table of rows of the served lists (or of one pick): each pairing, the decks, who begins, what is beyond 60 to 40."""
import json, math, sys, os
from collections import defaultdict
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cloud import game
a = sys.argv[1:]; level = a.pop(a.index('--level') + 1) if '--level' in a else None; a = [x for x in a if x != '--level']; G = game(a[0]); D = list(G.DECKS); c = defaultdict(list); n = f = 0; how = defaultdict(int); turns = 0
for p in a[1:]:
    for r in map(json.loads, open(p)):
        if 'err' in r or level is not None and r['level'] != level: continue
        x = .5 if r['w'] is None else float(r['w'] == 0); n += 1; f += x if r['first'] == 0 else 1 - x; how[r.get('how')] += 1; turns += r.get('turn', 0); c[r['a'], r['b']].append(x); c[r['b'], r['a']].append(1 - x)
m = lambda v: sum(v) / len(v); all_ = {d: m([m(c[d, e]) for e in D if e != d and c[d, e]]) for d in D}; D.sort(key=lambda d: -all_[d])
print(f'{n} matches; who begins wins {100 * f / n:.0f}; {turns / n:.1f} turns;', dict(how)); print(' ' * 10 + '  all ' + ' '.join(f'{d[:8]:>8}' for d in D))
for d in D: print(f'{d[:10]:10}{100 * all_[d]:5.1f} ' + ' '.join('       .' if e == d or not c[d, e] else f'{100 * m(c[d, e]):4.0f}/{len(c[d, e]):<3}' for e in D))
two = sorted(((m(v), k, len(v)) for k, v in c.items() if v and m(v) > .5), reverse=True); se = lambda p, k: math.sqrt(max(.05, p * (1 - p)) / k)
print('beyond 60 to 40:', ', '.join(f'{x}>{y} {100 * p:.0f} of {k}' for p, (x, y), k in two if p > .6)); print('surely beyond (one side, 95):', ', '.join(f'{x}>{y} {100 * p:.0f}' for p, (x, y), k in two if p - 1.65 * se(p, k) > .6) or 'none')
print(f'mean distance from even {100 * m([p - .5 for p, _, _ in two]):.1f}, of which luck alone gives {100 * m([.8 * se(.5, k) for _, _, k in two]):.1f}')
