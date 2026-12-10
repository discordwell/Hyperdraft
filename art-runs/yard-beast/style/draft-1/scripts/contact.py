#!/usr/bin/env python3
"""A contact sheet of pictures, each on a flat ground, for looking at them side by side.

  contact.py OUT.png [--ground #rrggbb] [--cell N] PICTURE ...
"""
import argparse
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ap = argparse.ArgumentParser()
ap.add_argument("out")
ap.add_argument("pictures", nargs="+")
ap.add_argument("--ground", default="#6f9c9a")
ap.add_argument("--cell", type=int, default=420)
ap.add_argument("--cols", type=int, default=4)
a = ap.parse_args()

g = tuple(int(a.ground[i:i + 2], 16) for i in (1, 3, 5))
n = len(a.pictures)
cols = min(a.cols, n)
rows = (n + cols - 1) // cols
pad = 28
sheet = Image.new("RGB", (cols * a.cell, rows * (a.cell + pad)), g)
d = ImageDraw.Draw(sheet)
f = ImageFont.truetype("/System/Library/Fonts/Supplemental/DIN Alternate Bold.ttf", 18)
for i, p in enumerate(a.pictures):
    im = Image.open(p).convert("RGBA")
    im.thumbnail((a.cell - 16, a.cell - 16), Image.LANCZOS)
    x = (i % cols) * a.cell + (a.cell - im.width) // 2
    y = (i // cols) * (a.cell + pad) + (a.cell - im.height) // 2
    sheet.paste(im, (x, y), im)
    d.text(((i % cols) * a.cell + 8, (i // cols) * (a.cell + pad) + a.cell + 2), Path(p).stem, fill=(250, 250, 250), font=f)
sheet.save(a.out)
print(a.out, sheet.size)
