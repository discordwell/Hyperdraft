"""The picture of SCP's door out of what the baker wrote for it: the house at night with one lamp lit, and the light a thief carries, as a picture of
its own for each side. front.py <work> <doorDesk|doorPhone> <plan.json> <out>"""
import json
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

work, name, plan, out = sys.argv[1:]
p = json.load(open(plan))[name]
meta = json.load(open(f"{work}/{name}.json"))
left, top, right, _ = p["bleed"]
k = meta["w"] / (p["size"][0] + left + right)  # pixels to a unit
u = 1 if p["size"][0] > 600 else 0.42
kind = "desk" if u == 1 else "phone"
MOON, SKY, LAMP, SHAFT, DRAIN, FIRE = (0.026, 0.033, 0.049), (0.023, 0.034, 0.053), (4.6, 4.05, 3.0), (3.0, 2.75, 2.1), (0.27, 0.42, 0.46), (1.0, 0.46, 0.15)


def grey(path):
    return (np.asarray(Image.open(path)).astype(np.float32) / 255) ** 2.2


def shown(x):
    x = x / (1 + x * 0.24)
    return (np.clip(x, 0, 1) ** (1 / 2.2) * 255 + 0.5).astype("uint8")


colour = grey(f"{work}/{name}-alb.ppm")
light = 0
for g, c in enumerate((MOON, SKY, LAMP, SHAFT, DRAIN)):
    one = grey(f"{work}/{name}-l{g}.pgm")
    if g == 2:
        one = one**1.55  # one strong lamp, and dark corners
    light = light + one[..., None] * meta["max"][g] * np.array(c, np.float32)
house = Image.fromarray(shown(colour * light))

# the tube itself, which the baker does not show
cx, cy, cz = p["cam"]
c, deep = p["cell"], p["deep"][0]
middle, wide = (c[0] + c[2]) / 2, c[2] - c[0]


def at(x, y, z):
    s = cz / (cz - z)
    return ((cx + (x - cx) * s + left) * k, (cy + (y - cy) * s + top) * k)


tube = Image.new("L", house.size, 0)
y = c[1] + 4.5 * u
ImageDraw.Draw(tube).polygon([at(middle - wide * 0.1, y, -deep * 0.6), at(middle + wide * 0.1, y, -deep * 0.6), at(middle + wide * 0.1, y, -deep * 0.5), at(middle - wide * 0.1, y, -deep * 0.5)], fill=255)
for blur, much in ((9 * u * k, 0.8), (0.6 * k, 1)):
    house.paste((255, 250, 228), (0, 0), tube.filter(ImageFilter.GaussianBlur(blur)).point(lambda v, much=much: int(v * much)))
house.save(f"{out}/house-{kind}.webp", quality=80, method=6)

shape = np.asarray(Image.open(f"{work}/{name}-geo.ppm")).astype(np.float32)
nx, ny, depth = (shape[..., 0] - 128) / 127, (shape[..., 1] - 128) / 127, shape[..., 2] / 255 * meta["depth"]
nz = np.sqrt(np.clip(1 - nx**2 - ny**2, 0, 1))
yy, xx = np.mgrid[0 : meta["h"], 0 : meta["w"]].astype(np.float32)
s = cz / (cz + depth)
px, py = cx + ((xx / k - left) - cx) / s, cy + ((yy / k - top) - cy) / s
half, fy = p["fire"]
drain = p["drain"][1]
base = (np.asarray(house).astype(np.float32) / 255) ** 2.2
for side, fx in zip(("left", "right"), p["thief"]):
    dx, dy, dz = fx - px, fy - py, -130 * u + depth
    far = np.sqrt(dx**2 + dy**2 + dz**2) + 1
    e = np.clip((nx * dx + ny * dy + nz * dz) / far, 0, 1) * (260 * u / far) ** 2 * np.where(ny < -0.5, 0.3, 1.25)
    lit = shown(base + (0.25 * colour + 0.75 * colour.mean(axis=2, keepdims=True)) * e[..., None] * np.array(FIRE, np.float32))
    box = [round(v * k) for v in (fx - half + left, drain + top, fx + half + left, p["size"][1] + top)]
    r = np.hypot((xx / k - left - fx) / half, (yy / k - top - fy) / (half * 0.95))
    a = np.clip((1 - r) / 0.55, 0, 1)
    a = a * a * (3 - 2 * a) * 255
    Image.fromarray(np.dstack([lit, a.astype("uint8")]), "RGBA").crop(box).save(f"{out}/fire-{kind}-{side}.webp", quality=74, method=6, alpha_quality=70)
print(name, house.size)
