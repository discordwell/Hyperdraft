"""hread.py OUT   square error, log loss and slope of each kind, against the first and against q4, paired"""
import sys, json, math
R = [json.loads(l) for f in sys.argv[1:] for l in open(f)]; ks = list(R[0]['r']); n = len(R); base = 'q4' if 'q4' in ks else ks[0]
ll = lambda p, y: -(y * math.log(max(p, .01)) + (1 - y) * math.log(max(1 - p, .01)))
print(n, 'positions,', len({r['seed'] for r in R}), 'matches')
for k in ks:
    sq = [(r['r'][k][0] - r['won']) ** 2 for r in R]; d = [a - (r['r'][base][0] - r['won']) ** 2 for a, r in zip(sq, R)]; m = sum(d) / n; s = math.sqrt(sum((x - m) ** 2 for x in d) / n / n)
    hi = [r['won'] for r in R if r['r'][k][0] >= .9]; lo = [r['won'] for r in R if r['r'][k][0] <= .1]
    print(f"{k:7} square {sum(sq)/n:.4f} ({m:+.4f} +-{2*s:.4f} v {base})  loss {sum(ll(r['r'][k][0], r['won']) for r in R)/n:.4f}  {sum(r['r'][k][1] for r in R)/n:.2f} ms  said>=90: won {sum(hi)/max(1,len(hi)):.2f} of {len(hi)}; said<=10: won {sum(lo)/max(1,len(lo)):.2f} of {len(lo)}")
