"""facts.py ROWS..: for the guides: each pairing's share, and for every card of a deck in it: share where it was played | seen and not played"""
import json, sys; from collections import defaultdict
W = defaultdict(lambda: [0, 0]); C = defaultdict(lambda: [0, 0, 0, 0])
for p in sys.argv[1:]:
    for r in map(json.loads, open(p)):
        if 'err' in r or r['w'] is None or 'played' not in r: continue
        for i, (d, e) in enumerate(((r['a'], r['b']), (r['b'], r['a']))):
            w = r['w'] == i; W[d, e][0] += w; W[d, e][1] += 1
            for c in r['seen'][i]: k = 2 * (c not in r['played'][i]); x = C[d, e, c]; x[k] += w; x[k + 1] += 1
for (d, e), (w, n) in sorted(W.items()):
    print(f'== {d} v {e}: {100 * w / n:.0f} of {n}'); L = [(x[0] / x[1], c, x) for (a, b, c), x in C.items() if (a, b) == (d, e) and x[1] >= 12]; L.sort(reverse=True)
    f = lambda t: f'{t[1]} {100 * t[0]:.0f}/{t[2][1]}|{100 * t[2][2] / max(1, t[2][3]):.0f}/{t[2][3]}'
    print('   best: ' + ', '.join(map(f, L[:5])) + '\n   least: ' + ', '.join(map(f, L[-4:])))
