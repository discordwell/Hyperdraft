"""claims.py CLASS FILES   every card's worth in the opening hand and as the first burn, with its error"""
import sys, json, collections, math
x = sys.argv[1]; T = {k: collections.defaultdict(lambda: [0, 0]) for k in ('keep', 'burn')}; n = w = 0
for p in sys.argv[2:]:
    for l in open(p):
        if not l.startswith('EARLY'): continue
        for a, b, won, ea, eb, st, *_ in json.loads(l[6:]):
            if x not in (a, b): continue
            e = ea if a == x else eb; v = won == (0 if a == x else 1); n += 1; w += v
            k = collections.Counter(e['dealt']); k.subtract(e['tossed'])
            for c, m in k.items():
                if m > 0: T['keep'][c][0] += 1; T['keep'][c][1] += v
            if e['burns']: T['burn'][e['burns'][0][0]][0] += 1; T['burn'][e['burns'][0][0]][1] += v
print('==', x, n, f'{100*w/n:.0f}%')
for k in T: print(' ', k, ', '.join(f'{c} {100*(v[1]/v[0]-w/n):+.0f}~{100*math.sqrt(w/n*(1-w/n)/v[0]):.0f}' for c, v in sorted(T[k].items(), key=lambda t: -t[1][1] / t[1][0]) if v[0] >= .04 * n))
