# The city's forty quarters, traced from a map in which each has a colour of its own (red = 6 (q + 1), green = 255 - red),
# into forty shapes that cut one quarter out of a painting of it. Every place on the canvas belongs to the nearest quarter,
# so a line of the painting that strays by a dot or two is still somebody's.   python3 city.py MAP.png quarters.json
import json, sys
import numpy as np
from PIL import Image

EMPTY = 255
def labels(path):
    im = np.asarray(Image.open(path).convert("RGBA")).astype(int); q = np.round(im[..., 0] / 6).astype(int) - 1
    sure = (im[..., 3] > 200) & (np.abs(im[..., 0] - 6 * (q + 1)) <= 1) & (np.abs(im[..., 0] + im[..., 1] - 255) <= 2) & (q >= 0) & (q < 40)
    out = np.full(q.shape, EMPTY, np.uint8); out[sure] = q[sure]
    while (out == EMPTY).any():
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
            near = np.full_like(out, EMPTY); h, w = out.shape
            near[max(0, dy):h + min(0, dy), max(0, dx):w + min(0, dx)] = out[max(0, -dy):h + min(0, -dy), max(0, -dx):w + min(0, -dx)]
            free = (out == EMPTY) & (near != EMPTY); out[free] = near[free]
    return out
def loops(mask):
    m = np.pad(mask, 1); on = {}
    def edge(a, b): on.setdefault(a, []).append(b)
    for y, x in zip(*np.nonzero(m & ~np.roll(m, 1, 0))): edge((x - 1, y - 1), (x, y - 1))
    for y, x in zip(*np.nonzero(m & ~np.roll(m, -1, 0))): edge((x, y), (x - 1, y))
    for y, x in zip(*np.nonzero(m & ~np.roll(m, 1, 1))): edge((x - 1, y), (x - 1, y - 1))
    for y, x in zip(*np.nonzero(m & ~np.roll(m, -1, 1))): edge((x, y - 1), (x, y))
    while on:
        start = next(iter(on)); loop, at = [start], start
        while True:
            to = on[at].pop()
            if not on[at]: del on[at]
            if to == start: break
            loop.append(to); at = to
        yield loop
def simple(points, far):
    keep = [0, len(points) - 1]; todo = [(0, len(points) - 1)]; p = np.array(points, float)
    while todo:
        a, b = todo.pop()
        if b - a < 2: continue
        d = p[b] - p[a]; n = np.hypot(*d); q = p[a + 1:b] - p[a]
        off = np.abs(d[0] * q[:, 1] - d[1] * q[:, 0]) / n if n > 0 else np.hypot(q[:, 0], q[:, 1])
        i = int(off.argmax())
        if off[i] > far: keep.append(a + 1 + i); todo += [(a, a + 1 + i), (a + 1 + i, b)]
    return [points[i] for i in sorted(keep)]
def area(l): x, y = np.array(l, float).T; return abs(np.dot(x, np.roll(y, 1)) - np.dot(y, np.roll(x, 1))) / 2

all_ = labels(sys.argv[1]); shapes = []
for q in range(40):
    path = ""
    for loop in loops(all_ == q):
        if area(loop) < 12: continue
        half = len(loop) // 2; path += "M" + "L".join(f"{int(x)} {int(y)}" for x, y in simple(loop[:half + 1], 1.1)[:-1] + simple(loop[half:] + loop[:1], 1.1)[:-1]) + "Z"
    shapes.append(path)
json.dump({"w": all_.shape[1], "h": all_.shape[0], "quarters": shapes}, open(sys.argv[2], "w"), separators=(",", ":")); print(sum(map(len, shapes)), "letters")
