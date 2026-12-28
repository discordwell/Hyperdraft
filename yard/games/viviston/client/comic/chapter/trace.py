# From a mask to the path of an outline round it: used by city.py and sky.py.
import numpy as np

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

def path_of(mask, far=1.1, least=12):
    """The outline of all that is on in a mask, as the path of an SVG; no point is off by more than `far` dots."""
    path = ""
    for loop in loops(mask):
        if area(loop) < least: continue
        half = len(loop) // 2; path += "M" + "L".join(f"{int(x)} {int(y)}" for x, y in simple(loop[:half + 1], far)[:-1] + simple(loop[half:] + loop[:1], far)[:-1]) + "Z"
    return path
