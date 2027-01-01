#!/usr/bin/env python3
"""The rail she grinds (client/skin/marks.ts), cut out of its painting on green: cutouts/rail.webp, and print/rail.webp in the inks of the last blow.

  python3 rail.py RAW.png     then lean.py
"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage
from lay import OUT

WIDE = 1440
BLACK, BONE, YELLOW = (22, 18, 18), (240, 230, 204), (250, 200, 20)


def cut(raw):
    a = np.asarray(Image.open(raw).convert("RGB")).astype(float); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    # How much of the green ground is in a px is how far its green is over its red and blue.
    ground = (np.clip(g - np.maximum(r, b), 0, 255) / 255)[..., None]; on = 1 - ground; on[on < .06] = 0
    thing = np.where(on > 0, (a - ground * np.array([0, 255, 0])) / np.maximum(on, .06), 0).clip(0, 255)
    im = Image.fromarray(np.dstack([thing, on * 255]).astype("uint8"), "RGBA"); im = im.crop(im.getchannel("A").point(lambda v: 255 if v > 40 else 0).getbbox())
    return im.resize((WIDE, round(im.height * WIDE / im.width)), Image.LANCZOS)


def printed(im):
    a = np.asarray(im).astype(float); soft = ndimage.gaussian_filter(a[..., :3], (2.2, 5, 0)); r, g, b = soft[..., 0], soft[..., 1], soft[..., 2]; on = a[..., 3] > 128
    out = np.full(a.shape[:2] + (3,), BLACK, "uint8"); light = .3 * r + .59 * g + .11 * b
    out[light > 118] = BONE; out[(r - b > 78) & (g - b > 34)] = YELLOW
    edge = on & ~ndimage.binary_erosion(np.pad(on, 4), iterations=4)[4:-4, 4:-4]; out[edge] = BLACK
    return Image.fromarray(np.dstack([out, a[..., 3].astype("uint8")]), "RGBA")


def main(raw):
    im = cut(raw); im.save(OUT / "rail.webp", quality=88, method=6, alpha_quality=92); printed(im).save(OUT / "print" / "rail.webp", quality=86, method=6, alpha_quality=92)
    print(im.size, [f"{(OUT / f).stat().st_size // 1024} KB" for f in ("rail.webp", "print/rail.webp")])


if __name__ == "__main__": main(sys.argv[1])
