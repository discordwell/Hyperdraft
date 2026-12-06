#!/usr/bin/env python3
"""Art-hub: measure the five districts on the painted map by their colour families, the design's polygons as the
first guess. Each pixel of the map (16:10, at 800 x 500) is classed by a random forest trained on the inside of each
design polygon (shrunk, so its edges teach nothing), the lake's and the sky's bands, on the colour blurred over a
few roofs and on the position; the classes are smoothed, each district kept as its largest piece with its holes
filled, and traced to polygons. Prints JSON of district -> polygon ([x, y] shares) and writes a check picture.

usage: python3 -B hub_districts.py MAP.png HUB.json OUT.json CHECK.png
"""
import json
import sys

import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import binary_erosion, binary_fill_holes, gaussian_filter, label, median_filter
from skimage.color import rgb2lab
from skimage.measure import approximate_polygon, find_contours
from sklearn.ensemble import RandomForestClassifier

src, spec_path, out_path, check_path = sys.argv[1:5]
spec = json.load(open(spec_path))
d = spec["design"]["map/harrow"]["districts"]
IDS = list(d)
W, H = 800, 500
im = Image.open(src).convert("RGB")
if abs(im.width / im.height - 1.6) > 0.01:  # a 3:2 painting: cut its middle rows
    c = round((im.height - im.width / 1.6) / 2)
    im = im.crop((0, c, im.width, im.height - c))
im = im.resize((W, H), Image.LANCZOS)
rgb = np.asarray(im, dtype=np.float32) / 255
lab = rgb2lab(rgb)
blur = np.dstack([gaussian_filter(lab[..., i], 5) for i in range(3)])
blur2 = np.dstack([gaussian_filter(lab[..., i], 14) for i in range(3)])
yy, xx = np.mgrid[0:H, 0:W]
feat = np.dstack([blur, blur2, xx[..., None] / W * 40, yy[..., None] / H * 40]).reshape(-1, 8)

masks = []
for did in IDS:
    m = Image.new("L", (W, H), 0)
    ImageDraw.Draw(m).polygon([(x * W, y * H) for x, y in d[did]["poly"]], fill=1)
    masks.append(binary_erosion(np.asarray(m, bool), iterations=22))
water = yy > 0.93 * H
sky = yy < 0.035 * H
train = masks + [water, sky]
X, Y = [], []
rng = np.random.default_rng(1)
for k, m in enumerate(train):
    idx = np.flatnonzero(m.ravel())
    idx = rng.choice(idx, min(len(idx), 6000), replace=False)
    X.append(feat[idx]); Y.append(np.full(len(idx), k))
clf = RandomForestClassifier(n_estimators=60, max_depth=14, random_state=0, n_jobs=-1).fit(np.concatenate(X), np.concatenate(Y))
cls = clf.predict(feat).reshape(H, W)
cls = median_filter(cls, size=15)

out = {}
draw = im.copy()
dr = ImageDraw.Draw(draw)
COL = ["#ffffff", "#7CFC00", "#ffd700", "#00e5ff", "#ff40ff"]
for k, did in enumerate(IDS):
    m = cls == k
    lab_, n = label(m)
    if n == 0:
        continue
    sizes = np.bincount(lab_.ravel()); sizes[0] = 0
    m = binary_fill_holes(lab_ == sizes.argmax())
    cs = find_contours(np.pad(m, 1).astype(float), 0.5)
    c = max(cs, key=len) - 1
    p = approximate_polygon(c, tolerance=3.5)
    poly = [[round(float(np.clip(x / (W - 1), 0, 1)), 3), round(float(np.clip(y / (H - 1), 0, 1)), 3)] for y, x in p[:-1]]
    out[did] = poly
    dr.line([(x * W, y * H) for x, y in poly + poly[:1]], fill=COL[k], width=3)
json.dump(out, open(out_path, "w"), indent=1)
draw.resize((W * 2, H * 2), Image.LANCZOS).save(check_path)
print(json.dumps({k: len(v) for k, v in out.items()}))
