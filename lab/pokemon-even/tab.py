"""tab.py ROWS.. : each pairing over all rows of cloud.py, the decks, who begins, how matches end, the pairings beyond 60 to 40 with their margin.
The decks are read from the rows, so it fits every game. A draw or a match that hit the cap is half."""
import sys, json, math
from collections import defaultdict, Counter
R = [json.loads(l) for f in sys.argv[1:] for l in open(f)]; bad = [r for r in R if 'err' in r]; R = [r for r in R if 'err' not in r]
D = sorted({r[k] for r in R for k in 'ab'}); c = defaultdict(list); m = lambda v: sum(v) / len(v); x = lambda r: {0: 1., 1: 0., None: .5}[r['w']]
for r in R: c[r['a'], r['b']].append(x(r)); c[r['b'], r['a']].append(1 - x(r))
print(f"{len(R)} matches, {len(bad)} broke, undecided {sum(r['w'] is None for r in R)}, who begins {100*m([x(r) if r['first'] == 0 else 1-x(r) for r in R]):.1f}, seat 0 {100*m([x(r) for r in R]):.1f}, "
      f"turns {m([r['turn'] for r in R]):.1f}, CPU {m([r['t'] for r in R]):.1f} s, slowest move {max(r.get('slow', 0) for r in R)} s, ends {dict(Counter(r.get('how') for r in R))}")
print(' ' * 12 + ''.join(f'{b[:10]:>12}' for b in D) + '     all')
for a in D: print(f'{a[:11]:12}' + ''.join(f"{100*m(c[a,b]):7.1f}/{len(c[a,b]):<4}" if c.get((a, b)) else '           -' for b in D) + f"  {100*m([m(c[a,b]) for b in D if c.get((a,b))]):5.1f}")
T = sorted(((m(v), len(v), p) for p, v in c.items() if m(v) >= .5), reverse=True); sd = lambda p, n: 1.96 * math.sqrt(max(p * (1 - p), .02) / n)
print('widest: ' + '; '.join(f'{a} over {b} {100*p:.1f} +-{100*sd(p,n):.1f} ({n})' for p, n, (a, b) in T[:5]))
seen = {frozenset(p): (m(v) - .5, len(v)) for p, v in c.items()}
print(f"root mean square distance from even {100*math.sqrt(m([d*d for d, n in seen.values()])):.1f}, by luck alone {100*math.sqrt(m([.25/n for d, n in seen.values()])):.1f}; chi square {sum(4*n*d*d for d, n in seen.values()):.1f} on {len(seen)}")
