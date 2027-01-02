#!/usr/bin/env python3
"""The rail she grinds (client/skin/marks.ts), cut out of its painting on green: cutouts/rail.webp.

  python3 rail.py RAW.png     then lean.py
"""
import sys
import numpy as np
from PIL import Image
from lay import OUT

WIDE = 1440


def cut(raw):
    a = np.asarray(Image.open(raw).convert("RGB")).astype(float); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    # How much of the green ground is in a px is how far its green is over its red and blue.
    ground = (np.clip(g - np.maximum(r, b), 0, 255) / 255)[..., None]; on = 1 - ground; on[on < .06] = 0
    thing = np.where(on > 0, (a - ground * np.array([0, 255, 0])) / np.maximum(on, .06), 0).clip(0, 255)
    im = Image.fromarray(np.dstack([thing, on * 255]).astype("uint8"), "RGBA"); im = im.crop(im.getchannel("A").point(lambda v: 255 if v > 40 else 0).getbbox())
    return im.resize((WIDE, round(im.height * WIDE / im.width)), Image.LANCZOS)


def main(raw):
    im = cut(raw); im.save(OUT / "rail.webp", quality=88, method=6, alpha_quality=92)
    print(im.size, f"{(OUT / 'rail.webp').stat().st_size // 1024} KB")


if __name__ == "__main__": main(sys.argv[1])
