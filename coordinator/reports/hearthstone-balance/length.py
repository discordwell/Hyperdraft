import sys, json, collections
R = [r for p in sys.argv[1:] for line in open(p) if line.startswith('RAW') for r in json.loads(line[4:])]
T = collections.defaultdict(lambda: [0, 0]); ts = sorted(r[4] for r in R); a, b = ts[len(ts)//3], ts[2*len(ts)//3]; print('thirds at', a, b)
for x, y, w, f, t, *_ in R:
    for i, c in enumerate((x, y)):
        k = 'short' if t <= a else 'long' if t > b else 'middle'; T[c, k][0] += w == i; T[c, k][1] += 1
for c in sorted({c for c, _ in T}): print(c, '  '.join(f"{k} {100*T[c,k][0]/T[c,k][1]:.0f} of {T[c,k][1]}" for k in ('short', 'middle', 'long')))
