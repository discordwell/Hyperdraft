#!/usr/bin/env python3
"""Pictures in a grid at one width, labelled (panels, plates, cards): a look at each alone.

  panels.py OUT.png COLS WIDTH IMG [IMG ...]
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw
out, cols, w, files = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4:]
cells = []
for f in files:
    im = Image.open(f).convert("RGBA")
    bg = Image.new("RGBA", im.size, (150, 150, 150, 255)); bg.alpha_composite(im); im = bg.convert("RGB")
    im = im.resize((w, int(im.height * w / im.width)))
    c = Image.new("RGB", (w + 8, im.height + 22), (30, 30, 30)); c.paste(im, (4, 0))
    ImageDraw.Draw(c).text((6, im.height + 5), Path(f).name, fill=(255, 255, 255)); cells.append(c)
rows = [cells[i:i + cols] for i in range(0, len(cells), cols)]
H = sum(max(c.height for c in r) for r in rows)
s = Image.new("RGB", ((w + 8) * cols, H), (30, 30, 30)); y = 0
for r in rows:
    x = 0
    for c in r:
        s.paste(c, (x, y)); x += c.width
    y += max(c.height for c in r)
s.save(out); print(out, s.size)
