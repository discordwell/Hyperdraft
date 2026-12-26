# The containers in her ribs, one outline each, from her bow to her stern: where a sky with her full and the same sky with
# her empty differ.   python3 sky.py boxes.json 1 FULL.png EMPTY.png 2 FULL.png EMPTY.png
import json, sys
import numpy as np
from PIL import Image
from trace import path_of

def boxes(full, empty):
    a, b = (np.asarray(Image.open(p).convert("RGB")).astype(int) for p in (full, empty)); m = np.abs(a - b).max(2) > 24; h, w = m.shape; seen = np.zeros_like(m); parts = []
    for y, x in zip(*np.nonzero(m)):
        if seen[y, x]: continue
        todo, own = [(y, x)], np.zeros_like(m); seen[y, x] = own[y, x] = True
        while todo:
            v, u = todo.pop()
            for p in range(max(0, v - 2), min(h, v + 3)):
                for q in range(max(0, u - 2), min(w, u + 3)):
                    if m[p, q] and not seen[p, q]: seen[p, q] = own[p, q] = True; todo.append((p, q))
        if own.sum() > 60: parts.append(own)
    # A rib in front of one may cut a piece off it: that belongs to the nearest.
    middle = lambda o: np.array([v.mean() for v in np.nonzero(o)]); whole = np.median([o.sum() for o in parts]); large = [o for o in parts if o.sum() > 0.45 * whole]
    for o in parts:
        if o.sum() <= 0.45 * whole: min(large, key=lambda k: np.hypot(*(middle(k) - middle(o))))[o] = True
    grown = lambda o: sum(np.roll(o, (dy, dx), (0, 1)) for dy in (-1, 0, 1) for dx in (-1, 0, 1)) > 0
    return {"w": w, "h": h, "boxes": [path_of(grown(o)) for o in sorted(large, key=lambda o: -middle(o)[1])]}
of = sys.argv[2:]; out = {of[i]: boxes(of[i + 1], of[i + 2]) for i in range(0, len(of), 3)}
json.dump(out, open(sys.argv[1], "w"), separators=(",", ":")); print({k: len(v["boxes"]) for k, v in out.items()})
