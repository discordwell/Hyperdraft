"""duel.py A B FILES...   what decides A against B: for each side's cards, the share won when played / burned less the share won when not"""
import sys, json, collections
A, B = sys.argv[1:3]
R = [r for p in sys.argv[3:] for l in open(p) if l.startswith('EARLY') for r in json.loads(l[6:]) if {r[0], r[1]} == {A, B}]
def show(x):
    T = {k: collections.defaultdict(lambda: [0, 0]) for k in ('play', 'burn')}; n = w = 0
    for a, b, won, ea, eb, st, *_ in R:
        i = 0 if a == x else 1; v = won == i; n += 1; w += v
        for c, (p, q, _) in st[i].items():
            for k, z in (('play', p), ('burn', q)):
                if z: T[k][c][0] += 1; T[k][c][1] += v
    print(f'{x}: {w} of {n}')
    for k in T:
        rows = sorted(((v[1] / v[0] - (w - v[1]) / max(1, n - v[0]), v[0], c) for c, v in T[k].items() if .08 * n < v[0] < .95 * n), reverse=True)
        print(' ', k, ', '.join(f'{c} {100*d:+.0f}({m})' for d, m, c in rows))
show(A); show(B)
