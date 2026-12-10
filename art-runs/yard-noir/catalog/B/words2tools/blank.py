#!/usr/bin/env python3
"""Measure a painted blank for a string (words-art 2, 2026-12-09).

  blank.py IMAGE X0 Y0 X1 Y1 CHARS [--screen 1024] [--out CROP.png]

Inside the region (painting px), the paper is its 90th-percentile lightness; a pixel is clear when it is no darker than
the paper by more than INK, or is a darker line thinner than RULE px (a pale ruled line passes; a pen stroke, a hand or
the desk does not), and nothing darker lies within PAD px. Every maximal rectangle of clear pixels, upright and (--angles) turned by each whole degree up to
that many either way, is tried for the string of CHARS characters set in k = 1..5 lines (0.6 em a character, line
height 1.25, as the W13 check measured); the best type size is printed in painting px and at the smallest screen (the
painting's width shown at SCREEN px), with its angle and its corners on the painting (quad: top left, top right,
bottom right, bottom left, painting px).
"""
import argparse
import json
import math

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

INK = 12
RULE = 5
PAD = 4
EM = 0.6
LH = 1.25


def lab_l(rgb):
    c = rgb / 255.0
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    y = c @ np.array([0.2126, 0.7152, 0.0722])
    return np.where(y > 0.008856, 116 * np.cbrt(y) - 16, 903.3 * y)


def best_type(w, h, n):
    best = (0.0, 1)
    for k in range(1, 6):
        per = math.ceil(n / k)
        t = min(w / (per * EM), h / (k * LH))
        if t > best[0]:
            best = (t, k)
    return best


def rectangles(clear):
    """Every maximal upright rectangle of True cells, by the histogram method: (x0, y0, x1, y1)."""
    h, w = clear.shape
    heights = np.zeros(w, dtype=int)
    for y in range(h):
        heights = np.where(clear[y], heights + 1, 0)
        stack = []
        for x in range(w + 1):
            cur = heights[x] if x < w else 0
            start = x
            while stack and stack[-1][1] >= cur:
                sx, sh = stack.pop()
                if sh > 0:
                    yield (sx, y - sh + 1, x, y + 1)
                start = sx
            stack.append((start, cur))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("image")
    ap.add_argument("box", nargs=4, type=int)
    ap.add_argument("chars", type=int)
    ap.add_argument("--screen", type=int, default=1024)
    ap.add_argument("--step", type=int, default=3)
    ap.add_argument("--angles", type=int, default=0)
    ap.add_argument("--out")
    a = ap.parse_args()
    im = Image.open(a.image).convert("RGB")
    W = im.size[0]
    x0, y0, x1, y1 = a.box
    crop = im.crop((x0, y0, x1, y1))
    paper_l = float(np.percentile(lab_l(np.asarray(crop).astype(float)), 90))
    best = None
    for ang in range(-a.angles, a.angles + 1):
        turned = crop.rotate(ang, resample=Image.BICUBIC, expand=True, fillcolor=(0, 0, 0))
        L = lab_l(np.asarray(turned).astype(float))
        dark = ndimage.binary_opening(L < paper_l - INK, structure=np.ones((RULE, RULE)))
        clear = ~ndimage.binary_dilation(dark, iterations=PAD)
        s = a.step
        grid = clear[::s, ::s]
        for r in rectangles(grid):
            w, h = (r[2] - r[0]) * s, (r[3] - r[1]) * s
            t, k = best_type(w, h, a.chars)
            if best is None or t > best[0]:
                best = (t, k, tuple(int(v) for v in (r[0] * s, r[1] * s, r[2] * s, r[3] * s)), ang, turned)
    t, k, box, ang, turned = best
    scale = a.screen / W
    # The box's corners back on the painting: PIL turns the crop counter-clockwise by ang about its centre, expanding it.
    cw, ch = crop.size
    tw, th = turned.size
    th_rad = math.radians(ang)
    def back(x, y):
        dx, dy = x - tw / 2, y - th / 2
        ox = dx * math.cos(th_rad) - dy * math.sin(th_rad)
        oy = dx * math.sin(th_rad) + dy * math.cos(th_rad)
        return [round(x0 + cw / 2 + ox), round(y0 + ch / 2 + oy)]
    quad = [back(box[0], box[1]), back(box[2], box[1]), back(box[2], box[3]), back(box[0], box[3])]
    print(json.dumps({"image": a.image, "chars": a.chars, "angle": ang, "size": [box[2] - box[0], box[3] - box[1]], "quad": quad, "lines": k,
                      "type_px": round(t, 1), "type_screen_px": round(t * scale, 1), "paper_L": round(paper_l, 1)}))
    if a.out:
        view = turned.copy()
        ImageDraw.Draw(view).rectangle(box, outline=(255, 0, 0), width=4)
        view.save(a.out)

if __name__ == "__main__":
    main()
