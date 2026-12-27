import json, glob, sys
r = [json.loads(l) for f in glob.glob(sys.argv[1]) for l in open(f) if l.startswith('{')]; n = len(r); print(n, 'positions')
for k in ('most', 'worth10', 'worth25', 'worth50', 'two', 'twoworth'):
    d = [x[k] - x['most'] for x in r]; m = sum(d) / n; s = (sum((v - m) ** 2 for v in d) / max(1, n - 1) / n) ** .5
    print(f"{k:9} gives away {100 * sum(x[k] for x in r) / n:.2f} of 100; against most {100 * m:+.2f} +- {100 * s:.2f}")
