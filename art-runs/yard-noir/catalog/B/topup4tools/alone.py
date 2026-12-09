#!/usr/bin/env python3
"""Raw images side by side on a mid grey (cut-outs) at one height, labelled: a look at each picture alone.

  alone.py OUT.png RAW_DIR stem [stem ...] [--h 420]
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw

a = sys.argv[1:]
h = 420
if "--h" in a:
    i = a.index("--h"); h = int(a[i + 1]); del a[i:i + 2]
out, raw, stems = a[0], Path(a[1]), a[2:]
cells = []
for s in stems:
    p = raw / f"{s}.png"
    if not p.exists():
        p = Path(s)
    im = Image.open(p).convert("RGBA")
    box = im.getchannel("A").getbbox() or (0, 0, im.width, im.height)
    im = im.crop(box)
    sc = h / im.height
    im = im.resize((max(1, int(im.width * sc)), h))
    cell = Image.new("RGBA", (im.width + 10, h + 22), (150, 150, 150, 255))
    cell.alpha_composite(im, (5, 0))
    ImageDraw.Draw(cell).text((4, h + 5), Path(s).name.replace(".png", ""), fill=(0, 0, 0, 255))
    cells.append(cell)
W = sum(c.width for c in cells)
sheet = Image.new("RGBA", (W, h + 22), (100, 100, 100, 255))
x = 0
for c in cells:
    sheet.alpha_composite(c, (x, 0)); x += c.width
sheet.convert("RGB").save(out)
print(out, sheet.size)
