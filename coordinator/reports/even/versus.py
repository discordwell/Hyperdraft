"""versus.py A B ROWS..   how often level A beat level B in rows of levels "A/B" and "B/A" (cloud.py), with the time a turn took."""
import json, math, sys
from collections import defaultdict
A, B = sys.argv[1:3]; won = n = 0; by = defaultdict(lambda: [0, 0]); t = {A: [0, 0, []], B: [0, 0, []]}; pair = defaultdict(dict)
for p in sys.argv[3:]:
    for r in map(json.loads, open(p)):
        if 'err' in r or r['level'] not in (f'{A}/{B}', f'{B}/{A}'): continue
        i = r['level'].split('/').index(A); w = .5 if r['w'] is None else float(r['w'] == i); won += w; n += 1; d = by[(r['a'], r['b'])[i]]; d[0] += w; d[1] += 1; pair[r['seed']][i] = w
        for k, x in ((i, A), (1 - i, B)): t[x][0] += r['s'][k]; t[x][1] += r['turns'][k]; t[x][2].append(r['top'][k])
both = [sum(x.values()) / 2 for x in pair.values() if len(x) == 2]; m = sum(both) / max(1, len(both)); s = math.sqrt(sum((x - m) ** 2 for x in both)) / max(1, len(both))
print(f'{A} beats {B}: {won:.0f} of {n}, {100 * won / n:.1f} +-{196 * math.sqrt(.25 / n):.1f}; {len(both)} deals from both seats: {100 * m:.1f} +-{196 * s:.1f}')
print('; '.join(f'{d} {100 * w / k:.0f}/{k}' for d, (w, k) in sorted(by.items())))
for x, (s, k, top) in t.items(): top.sort(); print(f'{x}: {s / k:.3f} s a turn, slowest turn of a match: middle {top[len(top) // 2]:.2f}, 1 in 20 over {top[int(.95 * len(top))]:.2f}, slowest {top[-1]:.2f}')
