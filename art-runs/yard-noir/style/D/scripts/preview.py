#!/usr/bin/env python3
"""Composite RGBA images over a flat light ground, side by side, for looking at.

  python3 preview.py out.png in1.png [in2.png ...] [--h 900] [--bg #d8d2c4]
"""
import sys
from PIL import Image

args = sys.argv[1:]
h = int(args[args.index("--h") + 1]) if "--h" in args else 900
bg = args[args.index("--bg") + 1] if "--bg" in args else "#d8d2c4"
args = [a for i, a in enumerate(args) if a not in ("--h", "--bg") and (i == 0 or args[i - 1] not in ("--h", "--bg"))]
out, ins = args[0], args[1:]
tiles = []
for p in ins:
    im = Image.open(p).convert("RGBA")
    im = im.resize((round(im.width * h / im.height), h), Image.LANCZOS)
    t = Image.new("RGBA", im.size, bg)
    t.alpha_composite(im)
    tiles.append(t)
W = sum(t.width for t in tiles) + 10 * (len(tiles) - 1)
sheet = Image.new("RGB", (W, h), "#888")
x = 0
for t in tiles:
    sheet.paste(t.convert("RGB"), (x, 0))
    x += t.width + 10
sheet.save(out)
print(out, sheet.size)
