"""Crop the head of each sprite and tile at a fixed height: faces.py out.png img...
Head box: rows from the top of the alpha bbox down 20% of the figure height; columns from the hat's
x-extent (top 6% of rows), widened 15% each side."""
import sys
import numpy as np
from PIL import Image
out, paths = sys.argv[1], sys.argv[2:]
tiles = []
for p in paths:
    im = Image.open(p).convert('RGBA')
    a = np.asarray(im.getchannel('A')) > 16
    ys, xs = np.nonzero(a)
    top, h = ys.min(), ys.max() - ys.min()
    hat = a[top:top + int(h * 0.06)]
    hx = np.nonzero(hat.any(0))[0]
    x0, x1 = hx.min(), hx.max(); pad = int((x1 - x0) * 0.15)
    c = im.crop((max(0, x0 - pad), top, min(im.width, x1 + pad), top + int(h * 0.2)))
    bg = Image.new('RGBA', c.size, (128, 128, 128, 255)); bg.alpha_composite(c)
    tiles.append(bg.convert('RGB').resize((round(c.width * 420 / c.height), 420), Image.LANCZOS))
o = Image.new('RGB', (sum(t.width for t in tiles), 420)); x = 0
for t in tiles: o.paste(t, (x, 0)); x += t.width
o.save(out); print(o.size)
