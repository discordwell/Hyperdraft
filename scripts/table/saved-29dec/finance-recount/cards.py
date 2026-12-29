"""cards.py ROWS SIDE_DECK [FOE]: a card in SIDE_DECK: how often it came to the hand, was played, and wins where played / came and not played / never came."""
import json, sys
from collections import defaultdict
from math import sqrt
path, D = sys.argv[1:3]; foe = sys.argv[3] if len(sys.argv) > 3 else None
C = defaultdict(lambda: [0]*6); n = w = 0
for r in map(json.loads, open(path)):
    if 'err' in r or r['w'] not in (0,1) or D not in (r['a'], r['b']) or foe and foe not in (r['a'], r['b']): continue
    i = 0 if r['a'] == D else 1; won = r['w'] == i; n += 1; w += won; came = defaultdict(bool)
    for c, t, p in r['held'][i]: came[c] |= p is not None
    for c, p in came.items(): x = C[c]; x[0] += 1; x[1] += p; x[2] += won; x[3] += won and p
pm = lambda k, n: f'{100*k/n:5.1f} ±{196*sqrt(max(k/n*(1-k/n),.01)/n):4.1f}' if n else '   -       '
print(D, foe or 'all', n, 'matches, wins', pm(w, n)); print(f"{'':18}{'came':>8} {'played if came':>15} {'wins if came':>14} {'if played':>13} {'if never came':>14}")
for c, x in sorted(C.items(), key=lambda kv: -kv[1][3] / max(1, kv[1][1])): print(f'{c:18}{100*x[0]/n:7.0f}% {pm(x[1], x[0]):>15} {pm(x[2], x[0]):>14} {pm(x[3], x[1]):>13} {pm(w - x[2], n - x[0]):>14}')
