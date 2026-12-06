"""Pose drawing scale from the widest alpha row in the top N rows (the hat brim or cap),
which no pose in this set overlaps with an arm or prop."""
import sys
from PIL import Image
def brim(path, n):
    a = Image.open(path).getchannel("A"); x0, y0, x1, y1 = a.getbbox(); px = a.load()
    best = 0
    for y in range(y0, y0 + n):
        xs = [x for x in range(x0, x1) if px[x, y] > 128]
        if xs: best = max(best, xs[-1] - xs[0])
    return best, y1 - y0
for spec in sys.argv[1:]:
    n, paths = spec.split(':'); paths = paths.split(','); base = None
    for p in paths:
        w, fh = brim(p, int(n)); base = base or w
        print(f"{p.split('/')[-1]:24s} brim_w {w:4d}  fig_h {fh:5d}  scale_vs_idle {w/base:.3f}")
