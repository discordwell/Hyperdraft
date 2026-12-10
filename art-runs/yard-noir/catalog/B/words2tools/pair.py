#!/usr/bin/env python3
"""A before-and-after sheet: pair.py OUT.png BEFORE AFTER [width]. Each is shown at width px (default 820, a close's
size at 1024 wide is 627 px or more), a transparent image on a mid grey, side by side."""
import sys
from PIL import Image


def load(p, w):
    im = Image.open(p).convert("RGBA")
    bg = Image.new("RGBA", im.size, (200, 196, 188, 255))
    bg.alpha_composite(im)
    im = bg.convert("RGB")
    return im.resize((w, round(im.size[1] * w / im.size[0])), Image.LANCZOS)


out, a, b, *rest = sys.argv[1:]
w = int(rest[0]) if rest else 820
x, y = load(a, w), load(b, w)
sh = Image.new("RGB", (2 * w + 12, max(x.size[1], y.size[1])), "white")
sh.paste(x, (0, 0))
sh.paste(y, (w + 12, 0))
sh.save(out)
