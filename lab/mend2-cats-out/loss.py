"""loss.py ROWS OLD NEW... : each judge on the same positions, none of them learned from"""
import json, math, sys
W = [json.load(open(p)) for p in sys.argv[2:]]; tot = [[0.0, 0] for _ in W]; n = 0
by = [[[0.0, 0, 0] for _ in range(11)] for _ in W]
for line in open(sys.argv[1]):
    y, row = json.loads(line); n += 1
    left = next(int(k[7:]) for k in row if k.startswith("points.")) if any(k.startswith("points.") for k in row) else 0
    for i, w in enumerate(W):
        z = sum(w.get(k, 0.0) * x for k, x in row.items()); l = max(z, 0) + math.log1p(math.exp(-abs(z))) - y * z
        tot[i][0] += l; tot[i][1] += (z > 0) == (y > 0); b = by[i][left]; b[0] += l; b[1] += (z > 0) == (y > 0); b[2] += 1
for p, t, b in zip(sys.argv[2:], tot, by):
    print(p.split('/')[-1], n, 'loss %.4f right %.1f' % (t[0] / n, 100 * t[1] / n), 'by rounds left', ' '.join('%d:%.3f' % (k, x[0] / x[2]) for k, x in enumerate(b) if x[2]))
