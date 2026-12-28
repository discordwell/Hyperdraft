# The city's forty quarters, traced from a map in which each has a colour of its own (red = 6 (q + 1), green = 255 - red),
# into forty shapes that cut one quarter out of a painting of it. Every place on the canvas belongs to the nearest quarter,
# so a line of the painting that strays by a dot or two is still somebody's.   python3 city.py MAP.png quarters.json
import json, sys
import numpy as np
from PIL import Image
from trace import path_of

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
all_ = labels(sys.argv[1]); shapes = [path_of(all_ == q) for q in range(40)]
json.dump({"w": all_.shape[1], "h": all_.shape[0], "quarters": shapes}, open(sys.argv[2], "w"), separators=(",", ":")); print(sum(map(len, shapes)), "letters")
