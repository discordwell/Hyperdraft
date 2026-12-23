"""used.py A B ROWS..: for each card, how often its deck won when it was used at least once, against how often it won at all (points, matches); by deck"""
import json, sys
from collections import defaultdict
a, b = sys.argv[1:3]; R = [r for f in sys.argv[3:] for l in open(f) for r in [json.loads(l)] if 'err' not in r and {r['a'], r['b']} == {a, b}]
for d in (a, b):
    I = [(r, 0 if r['a'] == d else 1) for r in R]; won = [r['w'] == i for r, i in I]; base = sum(won) / len(won); u = defaultdict(lambda: [0, 0]); s = defaultdict(int); k = defaultdict(int)
    for (r, i), w in zip(I, won):
        for c, n in r['did'][i].items(): u[c][0] += 1; u[c][1] += w; k[c] += n
        for c, n in r['seen'][i].items(): s[c] += 1
    print(f'\n{d}: {100*base:.0f} of {len(won)}; begins {100*sum(w for (r,i),w in zip(I,won) if r["first"]==i)/max(1,sum(r["first"]==i for r,i in I)):.0f}, second {100*sum(w for (r,i),w in zip(I,won) if r["first"]!=i)/max(1,sum(r["first"]!=i for r,i in I)):.0f}')
    for c, (n, w) in sorted(u.items(), key=lambda t: -(t[1][1] / t[1][0])): print(f'  {c:30} used in {100*n/len(won):3.0f}  in hand in {100*s[c]/len(won):3.0f}  wins {100*w/n:3.0f} ({100*(w/n-base):+3.0f}), times a match {k[c]/len(won):.2f}')
