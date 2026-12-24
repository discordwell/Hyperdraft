#!/usr/bin/env python3
"""The oil tin on the lid, put together from the painted can (a round red can with a long spout, which everybody took for a kettle): its side for the
face, its collar for the cap, the straight piece of its spout stood up for the nozzle, its drop.

  python3 games/put-it-down/art/tin.py ../art-runs/yard-put-it-down/world/sets/lid/oil-tin-1c3243dd.png"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = Path(__file__).resolve().parent
HIGH = 46
can = Image.open(sys.argv[1]).convert("RGB")


def part(corners, size):
    """What lies between four corners of the can (from the upper left one, down and round), made straight."""
    return can.transform(size, Image.QUAD, [n for c in corners for n in c], Image.BICUBIC).convert("RGBA")


def cut(im, shape):
    m = Image.new("L", im.size, 0)
    shape(ImageDraw.Draw(m))
    im.putalpha(m.filter(ImageFilter.GaussianBlur(1)))
    return im


def rounded(im, r):
    return cut(im, lambda d: d.rounded_rectangle((0, 0, im.width - 1, im.height - 1), r, fill=255))


face = np.asarray(part([(700, 720), (700, 900), (1420, 900), (1420, 720)], (720, 560)).rotate(90, expand=True).resize((560, 680), Image.BICUBIC)).astype(float)
x, y = np.linspace(-1, 1, 560)[None, :, None], np.linspace(0, 1, 680)[:, None, None]
face[..., :3] *= (1 - 0.45 * np.clip((np.abs(x) - 0.72) / 0.28, 0, 1) ** 1.5) * (1.06 - 0.2 * y)
nozzle = part([(735, 322), (735, 410), (470, 436), (470, 372)], (190, 96)).rotate(-90, expand=True)
w, h = nozzle.size
tin = Image.new("RGBA", (640, 1000), (0, 0, 0, 0))
for im, at in (
    (rounded(Image.fromarray(face.clip(0, 255).astype("uint8")), 26), (40, 290)),
    (rounded(part([(925, 215), (925, 268), (1195, 268), (1195, 215)], (560, 56)), 20), (40, 262)),
    (rounded(part([(900, 955), (900, 985), (1220, 992), (1220, 962)], (592, 36)), 18), (24, 948)),
    (rounded(part([(890, 285), (890, 345), (1232, 345), (1232, 285)], (200, 70)), 10), (220, 205)),
    (cut(nozzle, lambda d: d.polygon([(0, h), (w, h), (w * 0.68, 0), (w * 0.32, 0)], fill=255)), (272, 22)),
    (cut(can.crop((128, 612, 216, 780)).convert("RGBA"), lambda d: (d.ellipse((5, 82, 82, 165), fill=255), d.polygon([(46, 0), (52, 0), (60, 50), (80, 112), (7, 112), (36, 50)], fill=255))), (470, 300)),
):
    tin.alpha_composite(im, at)
tin = tin.crop(tin.getchannel("A").getbbox())
wide = round(HIGH * tin.width / tin.height)
tin.resize((wide * 6, HIGH * 6), Image.LANCZOS).save(HERE / "relic.oil.webp", quality=88, method=6)
file = HERE / "sizes.json"
file.write_text(json.dumps(dict(sorted({**json.loads(file.read_text()), "relic.oil": {"w": wide, "h": HIGH}}.items())), indent=1) + "\n")
print("relic.oil", wide, HIGH)
