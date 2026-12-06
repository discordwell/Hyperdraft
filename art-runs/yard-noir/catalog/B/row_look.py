#!/usr/bin/env python3
"""Top-up 3: images side by side on one ground, each cropped to its alpha box and scaled to one height, to look at.

usage: python3 -B row_look.py OUT.png HEIGHT IMAGE... [--ground #RRGGBB]
"""
import sys
from PIL import Image

args = sys.argv[1:]
ground = (240, 232, 214)
if "--ground" in args:
    i = args.index("--ground")
    g = args[i + 1]
    ground = tuple(int(g[k:k + 2], 16) for k in (1, 3, 5))
    del args[i:i + 2]
out, h, files = args[0], int(args[1]), args[2:]
ims = []
for f in files:
    im = Image.open(f).convert("RGBA")
    box = im.getchannel("A").getbbox()
    im = im.crop(box)
    ims.append(im.resize((max(1, round(im.width * h / im.height)), h), Image.LANCZOS))
W = sum(i.width for i in ims) + 20 * (len(ims) + 1)
canvas = Image.new("RGBA", (W, h + 40), ground + (255,))
x = 20
for im in ims:
    canvas.alpha_composite(im, (x, 20))
    x += im.width + 20
canvas.convert("RGB").save(out)
