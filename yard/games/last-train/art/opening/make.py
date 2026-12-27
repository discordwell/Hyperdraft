#!/usr/bin/env python3
"""The opening's pictures: each painting (art-runs/yard-last-train/raw/night-line/opening.*.png, all its signs blank) with
its words set on it, into final/night-line. Change a word here and run, from the repository's root:

  python3 yard/games/last-train/art/opening/make.py [bbq losertown losertown_room ...]

Needs Pillow, numpy, fonttools and brotli. Until 2026-12-27 the first two were built in 3D (art/scenes, whose words these are).
"""
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
from lettered import YARD, badge, box, tag, words  # noqa: E402

RUN = YARD.parent / "art-runs/yard-last-train"


def bbq(im):
    # 2026-12-23, the owner's wording: keep it.
    words(im, [(806, 122), (1640, 124), (1640, 252), (806, 256)], ["UnitedHealth Company BBQ"], face="words", color="#3b2a78", fill=0.95, high=0.6)
    words(im, box(1245, 484, 1271, 501), ["Brenda"], face="words", color="#3a3550")
    words(im, box(1435, 457, 1458, 474), ["Ask me!"], face="words", color="#3a3550", fill=0.9)
    tag(im, [(820, 597), (884, 607), (877, 652), (813, 640)])
    tag(im, box(114, 404, 153, 434), color="#7d86a8")


# The first three, and what is on the roof: 2026-12-23, the owner's wording. The last: his, 2026-12-27. Keep them.
DOORS = [["return to", "middle school"], ["fired on the", "first day"], ["40 and", "single"], ["called the", "teacher mom"], ["reply all"], ["bullied for", "enjoying trains"]]
SIGN = "LOSERTOWN"


def losertown(im):
    for n, lines in enumerate(DOORS):
        x0, x1 = [(816, 1058), (1102, 1344), (1387, 1618)][n % 3]
        y0, y1 = [(256, 332), (498, 570)][n // 3]
        words(im, box(x0, y0, x1, y1), lines, fill=0.93, high=0.9, lead=0.9, wide=1.3, most=39, drop=0.05)
    # Lit letters; the last but one has given up.
    x0, each = 856, (1600 - 856) / len(SIGN)
    for n, c in enumerate(SIGN):
        for off, color in ((3.5, "#2a1231"), (0, "#8b6f9e" if n == len(SIGN) - 2 else "#ff7fae")):
            words(im, box(x0 + n * each + off, 124 + off, x0 + (n + 1) * each + off, 190 + off), [c], face="words", color=color, fill=1.0, high=0.98, most=88, wide=1.0 if c == "W" else 1.28)
    tag(im, box(822, 650, 841, 669))


def losertown_room(im):
    # 2026-12-27, the owner's wording: keep it.
    words(im, box(562, 124, 1110, 207), ["bullied for enjoying trains"], fill=0.94, high=0.8, wide=1.3, most=62, drop=0.06)
    tag(im, box(1482, 388, 1511, 416))
    # He works there: seen before he says so (a stranger took him for a guest).
    badge(im, 1092, 592, 96, 3, "STAFF", "Clinker")


# Round the man who read to him from between him and his words (px of a cut of the painting from 540, 150, three times as large).
READER = [(20, 960), (-15, 800), (20, 560), (60, 330), (330, 60), (700, 60), (930, 150), (988, 190), (990, 300), (1012, 350), (1050, 384), (1066, 400), (1008, 432), (970, 468), (958, 498), (984, 542), (1036, 574), (1066, 592), (1046, 640), (966, 792), (946, 808), (941, 815), (925, 778), (890, 753), (855, 746), (815, 756), (784, 784), (768, 828), (774, 866), (790, 893), (772, 906), (757, 936), (750, 1019), (690, 1036), (655, 1050), (600, 1092), (545, 1145), (512, 1184), (430, 1213), (392, 1243), (356, 1289), (300, 1279), (230, 1257), (180, 1239), (130, 1200), (110, 1206), (96, 1190), (90, 1130), (66, 1082), (38, 1064), (22, 1010)]


def losertown_answer(im):
    # The wall goes on where he stood.
    a = np.asarray(im).astype(float)
    k = 4
    mask = Image.new("L", (im.width * k, im.height * k), 0)
    ImageDraw.Draw(mask).polygon([((x / 3 + 540) * k, (y / 3 + 150) * k) for x, y in READER], fill=255)
    m = np.asarray(mask.resize(im.size, Image.LANCZOS)).astype(float)[..., None] / 255
    row = a[:, 300:340].mean(1)
    wall = np.stack([np.convolve(np.pad(row[:, c], 12, mode="edge"), np.ones(25) / 25, "valid") for c in range(3)], 1)[:, None, :]
    wall = np.repeat(wall, im.width, 1) + np.random.default_rng(3).normal(0, 0.8, a.shape)
    im.paste(Image.fromarray(np.clip(a * (1 - m) + wall * m, 0, 255).astype("uint8")))
    badge(im, 862, 622, 140, 9, "STAFF", "Clinker")
    tag(im, box(169, 657, 208, 694))


def engine_shed(im):
    # A quarter past two, on a watch held at a slant: between 2:14 and 2:16.
    k, x0, y0, side = 6, 280, 710, 84
    dial = im.crop((x0, y0, x0 + side, y0 + side)).resize((side * k, side * k), Image.BICUBIC)
    pen, cx, cy = ImageDraw.Draw(dial), (320 - x0) * k, (752 - y0) * k
    for deg, long, wide in ((67.5, 14, 4.2), (90, 23, 3)):
        at = math.radians(deg + 20)
        pen.line([(cx, cy), (cx + math.sin(at) * long * k, cy - math.cos(at) * long * k)], fill="#3F2955", width=int(wide * k))
    pen.ellipse([cx - 3 * k, cy - 3 * k, cx + 3 * k, cy + 3 * k], fill="#3F2955")
    im.paste(dial.resize((side, side), Image.LANCZOS), (x0, y0))
    tag(im, box(890, 377, 907, 394))


def devil_rides_up(im):
    tag(im, box(804, 298, 817, 313))


PICTURES = {f.__name__: f for f in (bbq, losertown, losertown_room, losertown_answer, engine_shed, devil_rides_up)}

if __name__ == "__main__":
    for name in sys.argv[1:] or PICTURES:
        im = Image.open(RUN / f"raw/night-line/opening.{name}.png").convert("RGB")
        PICTURES[name](im)
        im.save(RUN / f"final/night-line/panel.{name}.webp", quality=88, method=6)
        print(name)
