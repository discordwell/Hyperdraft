import json, sys, glob
r = [json.loads(l) for f in glob.glob(sys.argv[1] + '.[0-9]') for l in open(f) if l.startswith('{"g"')]; n = len(r)
won = lambda a: (a > 0) + .5 * (a == 0)
print(n, 'deals', {p: (round(sum(won(x[p]) for x in r) / n, 3), round(sum(x[p] for x in r) / n, 2)) for p in ('couch', 'sunbeam', 'bowl')})
for a, b in (('sunbeam', 'bowl'), ('couch', 'bowl'), ('sunbeam', 'couch')):
    d = [won(x[a]) - won(x[b]) for x in r]; m = sum(d) / n; s = (sum((v - m) ** 2 for v in d) / max(1, n - 1) / n) ** .5; print(f'{a} over {b}: {100 * m:+.1f} of 100 matches, give or take {100 * s:.1f}')
