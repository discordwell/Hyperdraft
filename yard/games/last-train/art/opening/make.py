#!/usr/bin/env python3
"""The opening's pictures: each painting (art-runs/yard-last-train/raw/night-line/opening.*.png, all its signs blank) with
its words set on it, into final/night-line; and one of the later scenes with a thing taken out. Change a word here and run,
from the repository's root:

  python3 yard/games/last-train/art/opening/make.py [bbq losertown losertown_room ...]

Needs Pillow, numpy, fonttools and brotli. Until 2026-12-27 the first two were built in 3D (art/scenes, whose words these are).
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageOps

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
from lettered import YARD, badge, box, fob, tag, watch, words  # noqa: E402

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
    tag(im, box(822, 652, 841, 671))
    # A key for each door, and he has not chosen yet: he is asking (a stranger, 2026-12-27: he held out the sixth as he asked).
    for n, x in enumerate((434, 475.5, 518, 562, 606, 646.5)):
        words(im, box(x - 13, 724, x + 13, 760), [str(n + 1)], face="words", color="#fff6ea", fill=0.95, high=0.62)
    words(im, box(1486, 606, 1526, 660), ["6"], face="words", color="#c9c4e6", fill=0.9, high=0.6)


def losertown_room(im):
    # 2026-12-27, the owner's wording: keep it.
    words(im, box(562, 124, 1110, 207), ["bullied for enjoying trains"], fill=0.94, high=0.8, wide=1.3, most=62, drop=0.06)
    tag(im, box(1482, 388, 1511, 416))
    # He works there: seen before he says so (a stranger took him for a guest).
    badge(im, 1092, 592, 96, 3, "STAFF", "Clinker")
    # Her key hangs in the lock.
    fob(im, 1650, 594, 44, "6")


def losertown_answer(im):
    badge(im, 862, 622, 140, 9, "STAFF", "Clinker")
    tag(im, box(169, 657, 208, 694))


def losertown_yes(im):
    words(im, box(562, 116, 1110, 199), ["bullied for enjoying trains"], fill=0.94, high=0.8, wide=1.3, most=62, drop=0.06, behind=True)
    tag(im, box(1562, 399, 1586, 422))
    # What he has taken off, his badge with it.
    badge(im, 806, 800, 66, -14, "STAFF", "Clinker")
    watch(im, 221, 207, 60, 17, 2, 5, -12)


def engine_shed(im):
    # A quarter past two: between 2:14 and 2:16.
    watch(im, 317.5, 754, 84, 23, 2, 15, 20)
    tag(im, box(886, 380, 903, 396))


def devil_rides_up(im):
    tag(im, box(804, 298, 817, 313))


def a1_close(im):
    # Three strangers on a handcar, far off, go: the men ride in her caboose. What is beside them on both sides runs on over
    # their place, row by row.
    a = np.asarray(im).astype(float)
    x0, x1, y0, y1 = 1558, 1670, 472, 557
    t = np.linspace(0, 1, x1 - x0)[None, :, None]
    a[y0:y1, x0:x1] = a[y0:y1, x0 - 6 : x0].mean(1)[:, None] * (1 - t) + a[y0:y1, x1 - 1 : x1 + 2].mean(1)[:, None] * t
    im.paste(Image.fromarray(a.astype("uint8")))


def a2_open(im):
    # The six men came along: the caboose of the fights behind Buck's wagon, its wheels as large as the wagon's.
    car = Image.open(RUN / "final/night-line/char.car_caboose.idle.webp").convert("RGBA")
    wide = 396
    car = car.resize((wide, round(car.height * wide / car.width)), Image.LANCZOS)
    im.paste(car, (934, 792 - car.height), car)


def act3_open(im):
    tag(im, [(763, 270), (780, 268), (782, 281), (765, 283)])


def a3_camp(im):
    # A second mug hung in the air before the engine, on a pipe: what is left of it goes on up to the boiler.
    a = np.asarray(im).astype(float)
    for y0, y1, x1 in ((325, 418, 894), (418, 470, 884)):
        a[y0:y1, 796:x1] = a[y0:y1, 786:796].mean(1)[:, None]
    im.paste(Image.fromarray(a.astype("uint8")))


def a3_mid(im):
    # Turned about: where CONTINUE stands, at the lower right, stood Buck.
    im.paste(ImageOps.mirror(im))
    # Bright came along at the end of the act before (a reader of a whole run, 2026-12-28): behind Buck, seen where only sky and smoke are.
    ox = ImageOps.mirror(Image.open(RUN / "final/night-line/char.bright.idle.webp").convert("RGBA"))
    ox = ox.resize((146, round(146 * ox.height / ox.width)), Image.LANCZOS)
    x, y = 62, 770 - ox.height
    behind = np.asarray(im.crop((x, y, x + ox.width, y + ox.height))).astype(int)
    sky = (behind[..., 1] > behind[..., 0] + 14) & (behind[..., 1] >= behind[..., 2] - 6)
    mask = np.asarray(ox)[..., 3] * sky
    im.paste(ox.convert("RGB"), (x, y), Image.fromarray(mask.astype("uint8")))


def a3_end_5(im):
    # Why they lie outside it: it was full before the first line of the story, and it still is.
    words(im, box(100, 97, 328, 137), ["COW HEAVEN"], fill=0.96, high=0.8, wide=1.25)
    words(im, box(168, 162, 263, 181), ["FULL"], fill=0.9, high=0.82, wide=1.25, color="#b3164f")
    # What she was called all along.
    words(im, box(380, 655, 411, 689), ["Daisy"], face="words", color="#4a2a3f", fill=0.92, high=0.9)


def daisy():
    """She in the last field, among those who came with her: her figure of the fights at twice its size, so that her name can be read on her tag."""
    im = Image.open(RUN / "final/night-line/char.player.idle.webp").convert("RGBA")
    im = im.resize((im.width * 2, im.height * 2), Image.LANCZOS)
    seen = im.convert("RGB")
    words(seen, box(499, 176, 547, 219), ["Daisy"], face="words", color="#4a2a3f", fill=0.94, high=0.9)
    seen.putalpha(im.getchannel("A"))
    seen.save(RUN / "final/night-line/char.daisy.idle.webp", quality=90, method=6)


# Her number on the pictures that have nothing else to be set: where the lower half of her tag is.
TAGS = {"a1_close": (979, 294, 996, 307), "a2_late": (224, 470, 244, 487), "a2_late_land": (224, 470, 244, 487), "a2_wages": (348, 447, 364, 462), "a3_late": (869, 414, 887, 430), "a3_camp": (1485, 324, 1502, 340), "a3_wreck": (461, 397, 477, 411), "a3_end_2": (188, 674, 209, 691),
        "a1_desk": (1504, 371, 1523, 389), "a1_points": (1540, 298, 1563, 317), "a2_bar": (265, 413, 297, 444), "a3_auction": (146, 262, 161, 276), "a3_tent": (131, 338, 148, 355),
        "a1_deal": (530, 262, 551, 281), "a1_yard": (1109, 523, 1126, 537), "a3_end_4": (168, 530, 185, 546), "a1_form": (578, 380, 599, 397), "a1_sorry": (510, 301, 532, 320), "a2_store": (241, 440, 263, 459)}

# Those named `_land` are the second paintings of scenes whose first shows the Company Town, for runs with another boss.
PICTURES = {"a2_open_land": a2_open} | {f.__name__: f for f in (bbq, losertown, losertown_room, losertown_answer, losertown_yes, engine_shed, devil_rides_up, a1_close, a2_open, act3_open, a3_camp, a3_mid, a3_end_5)}

if __name__ == "__main__":
    for name in sys.argv[1:] or [*PICTURES, *(n for n in TAGS if n not in PICTURES), "daisy"]:
        if name == "daisy":
            daisy()
            continue
        im = Image.open(RUN / f"raw/night-line/{'panel' if name[0] == 'a' else 'opening'}.{name}.png").convert("RGB")
        if name in PICTURES:
            PICTURES[name](im)
        if name in TAGS:
            tag(im, box(*TAGS[name]))
        im.save(RUN / f"final/night-line/panel.{name}.webp", quality=88, method=6)
        print(name)
