import sys, json, math
R = [json.loads(l) for f in sys.argv[1:] for l in open(f)]
if not R: sys.exit('none')
p = [((r['ag']['won'] == 0) + (r['at']['won'] == 1)) / 2 for r in R]; n = len(p); m = sum(p) / n; sd = (sum((x - m) ** 2 for x in p) / max(1, n - 1)) ** .5
print(n, 'pairs', 2 * n, 'matches: A', round(100 * m, 1), '+-', round(196 * sd / n ** .5, 1), '| as guards', round(100 * sum(r['ag']['won'] == 0 for r in R) / n), 'as thieves', round(100 * sum(r['at']['won'] == 1 for r in R) / n))
for name, i in (('A', 0), ('B', 1)):
    for w in ('mv', 'tn'):
        x = sorted(v for r in R for v in r['ag'][w][i] + r['at'][w][1 - i]); print(name, w, len(x), 'mean', round(sum(x) / len(x), 3), 'p50', x[len(x) // 2], 'p99', x[len(x) * 99 // 100], 'max', x[-1])
