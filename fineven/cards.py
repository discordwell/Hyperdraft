"""cards.py PAIR|DECK FILE...: what decides: each card of each deck, how often played when seen, wins with it played / seen and not; where Capital goes"""
import sys, json
from collections import defaultdict
sys.argv, a = ['x'], sys.argv[1:]
sys.path.insert(0, '/tmp/fineven'); import ev
from ev import F, SHORT, load
want = [SHORT[x] for x in a[0].split('+')]; res = load(a[1:])
res = [r for r in res if ({r['da'], r['db']} == set(want) if len(want) > 1 else want[0] in (r['da'], r['db']))]
for d in want:
    n = w = 0; seen = defaultdict(lambda: [0, 0, 0, 0, 0]); L = defaultdict(float); o = defaultdict(lambda: [0, 0])
    for r in res:
        i = 0 if r['da'] == d else 1; n += 1; w += r['w'] == i
        for c in r['seen'][i]:
            x = seen[c]; p = r['played'][i].get(c, 0); x[0] += 1; x[1] += p > 0; x[2] += p > 0 and r['w'] == i; x[3] += p == 0 and r['w'] == i; x[4] += p
        for c, v in r['loss'][i].items(): L[c] += v
        for c in set(r['open'][i]): o[c][0] += 1; o[c][1] += r['w'] == i
    print(f"== {d} {w / n:.2f} of {n}; it loses", ', '.join(f"{c} {v / n:.1f}" for c, v in sorted(L.items(), key=lambda x: -x[1])[:9]))
    print('   card: played of seen, times a match, wins played | seen not played | in the opening hand')
    for c in sorted(F.DECKS[d], key=lambda c: -seen[c][2] / max(1, seen[c][1])):
        x = seen[c]; print(f"   {c:18} {x[1]}/{x[0]} {x[4] / n:.2f}  {x[2] / max(1, x[1]):.2f} | {x[3] / max(1, x[0] - x[1]):.2f} ({x[0] - x[1]}) | {o[c][1] / max(1, o[c][0]):.2f} ({o[c][0]})")
