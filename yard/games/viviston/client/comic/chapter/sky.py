# Where the containers lie in her ribs: the boxes in which a sky with her full and the same sky with her empty differ, from
# her bow to her stern.   python3 sky.py FULL.png EMPTY.png …  prints them as shares of the picture
import sys
import numpy as np
from PIL import Image

def boxes(full, empty):
    a, b = (np.asarray(Image.open(p).convert("RGB")).astype(int) for p in (full, empty)); m = np.abs(a - b).max(2) > 24; h, w = m.shape; seen = np.zeros_like(m); out = []
    for y, x in zip(*np.nonzero(m)):
        if seen[y, x]: continue
        todo, lo, hi, n = [(y, x)], [y, x], [y, x], 0; seen[y, x] = True
        while todo:
            v, u = todo.pop(); n += 1; lo = [min(lo[0], v), min(lo[1], u)]; hi = [max(hi[0], v), max(hi[1], u)]
            for dv in range(-3, 4):
                for du in range(-3, 4):
                    p, q = v + dv, u + du
                    if 0 <= p < h and 0 <= q < w and m[p, q] and not seen[p, q]: seen[p, q] = True; todo.append((p, q))
        if n > 60: out.append((lo[1] / w, lo[0] / h, (hi[1] - lo[1] + 1) / w, (hi[0] - lo[0] + 1) / h))
    return sorted(out, key=lambda r: -(r[0] + r[2]))
for full, empty in zip(sys.argv[1::2], sys.argv[2::2]): print(full, [tuple(round(v, 4) for v in r) for r in boxes(full, empty)])
