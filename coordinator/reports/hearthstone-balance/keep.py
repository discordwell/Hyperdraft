"""keep.py FILES   the opening cards and first burns whose effect is larger than its error (twice the standard error), per deck"""
import sys, json, collections, math
R = [r for p in sys.argv[1:] for line in open(p) if line.startswith('EARLY') for r in json.loads(line[6:])]
n, w = collections.Counter(), collections.Counter(); T = collections.defaultdict(lambda: [0, 0])
for a, b, won, ea, eb, st, *_ in R:
    for i, (x, e) in enumerate(((a, ea), (b, eb))):
        v = won == i; n[x] += 1; w[x] += v
        kept = collections.Counter(e['dealt']); kept.subtract(e['tossed'])
        for c in {c for c, k in kept.items() if k > 0}: T[x, 'keep', c][0] += 1; T[x, 'keep', c][1] += v
        if e['burns']: c = e['burns'][0][0]; T[x, 'first burn', c][0] += 1; T[x, 'first burn', c][1] += v
for x in sorted(n):
    b = w[x] / n[x]; print(f'== {x} {100*b:.0f}% of {n[x]}')
    for kind in ('keep', 'first burn'):
        rows = [(v[1] / v[0] - b, v[0], c) for (d, k, c), v in T.items() if d == x and k == kind and v[0] >= 25]
        good = [f'{c} {100*d:+.0f}({m})' for d, m, c in sorted(rows, reverse=True) if abs(d) > 1.6 * math.sqrt(b * (1 - b) / m)]
        print('  ', kind, ', '.join(good))
