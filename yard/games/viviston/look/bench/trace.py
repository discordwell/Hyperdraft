# trace.py PICTURE x,y ...: the outlines of her dark panes, traced from a picture of her, as the table `eyes` of `look/flank.ts` wants them, each named by a dark place in it. Prints "x,y wxh: points".
import sys
from collections import deque
import numpy as np
from PIL import Image
a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float); lum = a @ [0.3, 0.59, 0.11]; H, W = lum.shape
def region(x, y, limit=26):
    # What cannot be reached from the rim without crossing hide: flood the dark round the place, then fill what it encloses.
    seen = np.zeros((H, W), bool); q = deque([(y, x)]); seen[y, x] = True
    while q:
        v, u = q.popleft()
        for dv, du in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            p, r = v + dv, u + du
            if 0 <= p < H and 0 <= r < W and not seen[p, r] and lum[p, r] < limit: seen[p, r] = True; q.append((p, r))
        if seen.sum() > 12000: return None
    ys, xs = np.where(seen); t, b, l, r = ys.min() - 1, ys.max() + 2, xs.min() - 1, xs.max() + 2; box = seen[t:b, l:r]; out = np.zeros_like(box); q = deque([(0, 0)]); out[0, 0] = True
    while q:
        v, u = q.popleft()
        for dv, du in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            p, s = v + dv, u + du
            if 0 <= p < box.shape[0] and 0 <= s < box.shape[1] and not out[p, s] and not box[p, s]: out[p, s] = True; q.append((p, s))
    return l, t, ~out
def outline(l, t, m, n):
    # Rays from the middle out, as far as the pane goes; then points an equal way apart.
    ys, xs = np.where(m); cx, cy = xs.mean() + .5, ys.mean() + .5; w, h = np.ptp(xs) + 1, np.ptp(ys) + 1; pts = []
    f = np.pad(m.astype(float), 2)
    def at(x, y):
        x += 1.5; y += 1.5; i, j = int(np.floor(x)), int(np.floor(y)); u, v = x - i, y - j; i = min(max(i, 0), f.shape[1] - 2); j = min(max(j, 0), f.shape[0] - 2)
        return f[j, i] * (1 - u) * (1 - v) + f[j, i + 1] * u * (1 - v) + f[j + 1, i] * (1 - u) * v + f[j + 1, i + 1] * u * v
    for q in np.linspace(0, 2 * np.pi, 720, endpoint=False):
        dx, dy = np.cos(q) * w, np.sin(q) * h; s = 0.75
        while s > 0 and at(cx + dx * s, cy + dy * s) < 0.5: s -= 0.002
        pts.append((cx + dx * s, cy + dy * s))
    p = np.array(pts); k = 9; p = np.stack([np.convolve(np.r_[p[-k:, c], p[:, c], p[:k, c]], np.ones(2 * k + 1) / (2 * k + 1), 'valid') for c in (0, 1)], 1)
    d = np.r_[0, np.cumsum(np.hypot(*(np.roll(p, -1, 0) - p).T))]; go = np.linspace(0, d[-1], n, endpoint=False); q = np.vstack([p, p[:1]])
    return [(round(float(np.interp(g, d, q[:, 0])) + l, 1), round(float(np.interp(g, d, q[:, 1])) + t, 1)) for g in go]
for place in sys.argv[2:]:
    x, y = map(int, place.split(',')); got = region(x, y)
    if got is None: print(place, 'no pane'); continue
    l, t, m = got; ys, xs = np.where(m); n = 24 if np.ptp(xs) > 50 else 14
    print(f'{place} {np.ptp(xs)+1}x{np.ptp(ys)+1}:', '[' + ', '.join(f'[{a:g}, {b:g}]' for a, b in outline(l, t, m, n)) + ']')
