#!/usr/bin/env python3
"""A contact sheet on paper: python3 contact.py OUT.png name [name ...]  (raw pictures, figures cut at alpha 16)."""
import sys
from pathlib import Path

from PIL import Image

RAW = Path(__file__).resolve().parent.parent / "raw"
H = 520


def tile(name):
    im = Image.open(RAW / f"{name}.png").convert("RGBA")
    a = im.getchannel("A").point(lambda v: 0 if v < 16 else v)
    im.putalpha(a)
    im = im.crop(a.getbbox())
    im = im.resize((round(im.width * H / im.height), H), Image.LANCZOS)
    bg = Image.new("RGBA", im.size, (238, 242, 244, 255))
    bg.alpha_composite(im)
    return bg.convert("RGB")


ims = [tile(n) for n in sys.argv[2:]]
sheet = Image.new("RGB", (sum(i.width for i in ims) + 20 * (len(ims) + 1), H + 40), (238, 242, 244))
x = 20
for i in ims:
    sheet.paste(i, (x, 20))
    x += i.width + 20
sheet.save(sys.argv[1])
