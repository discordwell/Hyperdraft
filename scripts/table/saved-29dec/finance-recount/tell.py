"""tell.py ROWS..: Quick Money (or DECK) out of rows of cloud.py, written anew and not after lines.py."""
import json, sys, os
from collections import defaultdict
from math import sqrt
Q = os.environ.get('DECK', 'Quick Money')
def pm(k, n):
    if not n: return '-'
    p = k / n; m = 1.96 * sqrt(max(p * (1 - p), .25 / n) / n); return f'{100*p:.1f} ±{100*m:.1f}'
for path in sys.argv[1:]:
    by = defaultdict(list); bad = 0; seeds = set(); T = []
    for line in open(path):
        r = json.loads(line)
        if 'err' in r or r['w'] not in (0, 1): bad += 1; continue
        if Q not in (r['a'], r['b']) or r['seed'] in seeds: continue
        seeds.add(r['seed']); me = 0 if r['a'] == Q else 1; foe = 1 - me; won = r['w'] == me
        early = False; b4 = b = False
        for t in r['T']:
            if t['s'] != me: continue
            own = (t['t'] + 1) // 2; start = t['c'][foe]; fell = start - max(0, t['c'][2 + foe])
            b |= fell >= 20; b4 |= fell >= 20 and own <= 4
            if t is r['T'][-1] and won and start >= 24: early = own <= 4; late = True
        last = r['T'][-1]; one = won and last['s'] == me and last['c'][foe] >= 24
        by[r['b'] if me == 0 else r['a']].append((won, one and (last['t'] + 1) // 2 <= 4, b4, b, one, (r['first'] == me) == won)); T.append(r['turn'])
    R = [x for v in by.values() for x in v]; n = len(R); T.sort()
    print(f"{os.path.basename(path)} {Q}: {n} matches, {bad} broke or no winner; length median {T[n//2]}, tenth {T[n//10]}, nine tenths {T[9*n//10]}")
    for k, name in enumerate(('wins', 'ends 24+ by 4th', '20+ by 4th', '20+ ever', 'ends 24+ ever', 'who begins wins')):
        ps = [sum(x[k] for x in v) / len(v) for v in by.values()]; m = sum(ps) / len(ps); s = sqrt(sum(p * (1 - p) / len(v) for p, v in zip(ps, by.values()))) / len(ps)
        print(f'   {name:16} all rows {pm(sum(x[k] for x in R), n):12} pairings alike {100*m:.1f} ±{196*s:.1f}')
    print('   ' + ' | '.join(f"{f} {pm(sum(x[0] for x in v), len(v))} ({len(v)})" for f, v in sorted(by.items())))
