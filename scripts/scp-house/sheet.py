"""Puts what the baker wrote onto the sheets the page loads: three lamps on a grey one, the colours, and the shapes.

The house is baked with no doors, with every door shut and with every door open; the last two are strips under the first.
"""
import json
import sys

import numpy as np
from PIL import Image

work, name, out = sys.argv[1:]
LIGHT = 0.8  # the light needs fewer pixels than the plaster it falls on


def load(path):
    return Image.open(path)


views = [name] + ([] if name.startswith("hall") else [f"{name}-shut", f"{name}-open"])
metas = [json.load(open(f"{work}/{v}.json")) for v in views]
groups = len(metas[0]["max"])


def stack(images, mode, scale=1.0):
    images = [im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS) if scale != 1 else im for im in images]
    sheet = Image.new(mode, (max(im.width for im in images), sum(im.height for im in images)))
    y = 0
    for im in images:
        sheet.paste(im, (0, y))
        y += im.height
    return sheet


def light(g):
    parts = []
    for v, m in zip(views, metas):
        a = (np.asarray(load(f"{work}/{v}-l{g}.pgm")).astype(float) / 255) ** 2.2 * m["max"][g] / metas[0]["max"][g]
        parts.append(Image.fromarray((np.clip(a, 0, 1) ** (1 / 2.2) * 255 + 0.5).astype("uint8")))
    return stack(parts, "L", LIGHT)


for i in range(0, groups, 3):
    stack([light(g) for g in range(i, min(groups, i + 3))], "L").save(f"{out}/{name}-{i // 3}.webp", quality=84, method=6)
stack([load(f"{work}/{v}-alb.ppm") for v in views], "RGB").save(f"{out}/{name}-colour.webp", quality=80, method=6)
deepest = metas[0]["depth"]
geo = [] if name.startswith("hall") else [load(f"{work}/{v}-geo.ppm") for v in views]  # nobody carries a flame in the corridor
for i, m in enumerate(metas[: len(geo)]):  # one measure of depth for all
    a = np.asarray(geo[i]).astype(float)
    a[..., 2] = np.clip(a[..., 2] * m["depth"] / deepest, 0, 255)
    geo[i] = Image.fromarray(a.astype("uint8"))
if geo:
    stack(geo, "RGB").save(f"{out}/{name}-shape.jpg", quality=86, subsampling=0)
json.dump({"max": metas[0]["max"], "depth": deepest, "tall": [m["h"] / metas[0]["h"] for m in metas], "groups": groups}, open(f"{out}/{name}.json", "w"))
print(name, metas[0]["w"], metas[0]["h"])
