#!/usr/bin/env python3
"""A contact sheet of pictures, for looking: python3 sheet.py OUT.png WIDTH COLS FILE..."""
import sys
from PIL import Image
out, width, cols, files = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4:]
ims = [Image.open(f).convert("RGBA") for f in files]
cw = width // cols
tiles = []
for im in ims:
    s = cw / im.width
    tiles.append(im.resize((cw, max(1, round(im.height * s))), Image.LANCZOS))
rows = [tiles[i:i + cols] for i in range(0, len(tiles), cols)]
H = sum(max(t.height for t in r) for r in rows)
sheet = Image.new("RGBA", (width, H), (120, 124, 140, 255))
y = 0
for r in rows:
    for i, t in enumerate(r):
        sheet.alpha_composite(t, (i * cw, y))
    y += max(t.height for t in r)
sheet.convert("RGB").save(out)
