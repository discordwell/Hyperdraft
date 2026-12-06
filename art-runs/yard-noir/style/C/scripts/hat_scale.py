"""Estimate each pose's drawing scale from a pose-invariant feature: the width of the
hat / cap colour mass in the top quarter of the figure. Prints ratio to the idle pose."""
import sys
from PIL import Image

def feature_width(path, rgb, tol=28, top=0.25):
    im = Image.open(path).convert("RGBA")
    a = im.getchannel("A"); x0, y0, x1, y1 = a.getbbox()
    ylim = y0 + int((y1 - y0) * top)
    px = im.load(); xs = []; ys = []
    for y in range(y0, ylim):
        for x in range(x0, x1):
            r, g, b, al = px[x, y]
            if al > 200 and max(abs(r - rgb[0]), abs(g - rgb[1]), abs(b - rgb[2])) <= tol:
                xs.append(x); ys.append(y)
    # robust extent: 2nd to 98th percentile
    xs.sort(); ys.sort()
    k = lambda v, q: v[int(q * (len(v) - 1))]
    return k(xs, .98) - k(xs, .02), k(ys, .98) - k(ys, .02), len(xs), (y1 - y0)

def sample_colour(path):
    im = Image.open(path).convert("RGBA"); a = im.getchannel("A"); x0, y0, x1, y1 = a.getbbox()
    from collections import Counter
    c = Counter()
    px = im.load()
    for y in range(y0, y0 + (y1 - y0) // 10):
        for x in range(x0, x1):
            r, g, b, al = px[x, y]
            if al > 250 and r + g + b > 60: c[(r // 8 * 8, g // 8 * 8, b // 8 * 8)] += 1
    return c.most_common(1)[0][0]

for group in sys.argv[1:]:
    paths = group.split(',')
    rgb = sample_colour(paths[0])
    base = None
    for p in paths:
        w, h, n, fh = feature_width(p, rgb)
        base = base or w
        print(p.split('/')[-1], 'hat colour', rgb, 'hat_w', w, 'hat_h', h, 'px', n, 'fig_h', fh, 'ratio_to_idle', round(w / base, 3))
