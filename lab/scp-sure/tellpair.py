import sys, json, math
R = [json.loads(l) for f in sys.argv[1:] for l in open(f)]; D = []; K = {}
for r in R:
    for i in '01':
        x = r['first'].get(i); d = x['new'] - x['old'] if x else 0.0; D.append(d)
        if x: q = K.setdefault((x['kind'], i), [0, 0.0, 0.0]); q[0] += 1; q[1] += x['new']; q[2] += x['old']
n = len(D); m = sum(D) / n; se = math.sqrt(sum((d - m) ** 2 for d in D) / n / (n - 1))
print(len(R), 'matches,', n, 'seats; old guards won', round(sum(r['over'][0] == 0 for r in R) / len(R), 3), '| new differs in', sum(map(bool, D)), 'of', sum(len(r['first']) for r in R), 'places; new - old', round(100 * m, 2), '+-', round(196 * se, 2), 'points of wins; look max', max(r['look'] for r in R))
for k, q in K.items(): print(k, q[0], 'places: new wins', round(q[1] / q[0], 3), 'old', round(q[2] / q[0], 3))
