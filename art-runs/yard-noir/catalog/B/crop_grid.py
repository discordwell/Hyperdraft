#!/usr/bin/env python3
"""Top-up 2: a crop of a plate (or any final) at a zoom, with a grid labelled in shares of the whole picture, and
polygons drawn over it, to read and check stage cuts.

usage: python3 -B crop_grid.py IMAGE X0 Y0 X1 Y1 --to OUT.png [--zoom 2] [--step 0.01] [--poly JSON ...] [--mirror] [--auto]
X0..Y1 are shares of the image; each --poly is a JSON list of [x, y] shares, drawn closed in yellow.
"""
import argparse, json
from PIL import Image, ImageDraw, ImageFont

ap = argparse.ArgumentParser()
ap.add_argument("image"); ap.add_argument("x0", type=float); ap.add_argument("y0", type=float); ap.add_argument("x1", type=float); ap.add_argument("y1", type=float)
ap.add_argument("--to", required=True); ap.add_argument("--zoom", type=float, default=2); ap.add_argument("--step", type=float, default=0.01)
ap.add_argument("--poly", nargs="*", default=[]); ap.add_argument("--mirror", action="store_true"); ap.add_argument("--auto", action="store_true", help="stretch the crop's levels, to read a dark band")
a = ap.parse_args()
im = Image.open(a.image).convert("RGB")
if a.mirror:
    im = im.transpose(Image.FLIP_LEFT_RIGHT)
W, H = im.size
box = (round(a.x0 * W), round(a.y0 * H), round(a.x1 * W), round(a.y1 * H))
c = im.crop(box)
c = c.resize((round(c.width * a.zoom), round(c.height * a.zoom)), Image.LANCZOS)
if a.auto:
    from PIL import ImageOps
    c = ImageOps.autocontrast(c, cutoff=1)
d = ImageDraw.Draw(c)
font = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 11)
def X(x): return (x * W - box[0]) * a.zoom
def Y(y): return (y * H - box[1]) * a.zoom
n0 = int(a.x0 / a.step); n1 = int(a.x1 / a.step) + 1
for i in range(n0, n1 + 1):
    x = i * a.step
    if a.x0 <= x <= a.x1:
        major = round(x / a.step) % 5 == 0
        d.line((X(x), 0, X(x), c.height), fill=(0, 255, 255) if major else (0, 120, 140), width=1)
        if major: d.text((X(x) + 2, 2), f"{x:.3f}".rstrip("0"), fill=(0, 255, 255), font=font)
m0 = int(a.y0 / a.step); m1 = int(a.y1 / a.step) + 1
for i in range(m0, m1 + 1):
    y = i * a.step
    if a.y0 <= y <= a.y1:
        major = round(y / a.step) % 5 == 0
        d.line((0, Y(y), c.width, Y(y)), fill=(255, 0, 255) if major else (140, 0, 140), width=1)
        if major: d.text((2, Y(y) + 2), f"{y:.3f}".rstrip("0"), fill=(255, 0, 255), font=font)
for pj in a.poly:
    p = json.loads(pj)
    pts = [(X(x), Y(y)) for x, y in p]
    d.line(pts + [pts[0]], fill=(255, 230, 0), width=2)
c.save(a.to)
print(c.size)
