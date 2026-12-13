"""The kept style's places: each act's painted plate with its horizon put on the rail's row and the roadbed, the ties
and the rail drawn into it.

  python3 plates.py            raw/night-line/painted/bg.<place>.<name>.png  ->  raw/night-line/bg.<place>.<name>.png
  python3 plates.py --check    exits 1 when a plate on disk is not what this script writes

The image tool paints a place with its horizon about two fifths of the way down (the packet's stage lines). It cannot
be held to a row, so this script finds the horizon (the strongest change from one row to the next between 25% and
55% of the height, over the whole width) and makes a 16:9 window whose row RAIL is the horizon, the sky kept whole.
The open ground then shades toward the act's own dark at the bottom edge, where the hand lies. The rail is then on
one row of every plate, which the client reads as a share of the plate's height at every size: a plate is shown
cover-cropped, and no screen of the size grid is wider than 16:9, so only its sides are cut.

`pnpm art:finals --game last-train` finishes what this script writes.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent))
from kit import ASH, DUST, LEMON_WHITE, PLUM_LINE, RAW, SLAG, SLATE, SLATE_MID, STEEL, VIOLET_ROCK, hexc, mix  # noqa: E402

RAIL = 0.39  # the rail's top, as a share of a plate's height: under every wheel of the train
SIZE = (1672, 941)  # a plate as the catalog sizes it (tools/art/jobs.ts SIZE.plate)

# Each act's plate, and its roadbed: the ballast under the rail and the ties in it.
# `shade`: the act's own dark (story 5.2), which the open ground shades toward at the plate's bottom edge, under the hand.
PLATES = {
    "bg.low_country.line": {"ballast": mix(DUST, SLATE_MID, .45), "tie": mix(SLATE, DUST, .35), "shade": hexc("#8d4576")},
    "bg.steerworks.flats": {"ballast": mix(SLAG, SLATE, .45), "tie": mix(SLATE, SLAG, .2), "shade": hexc("#5a48c0")},
    "bg.over_the_moon.trestles": {"ballast": mix(ASH, VIOLET_ROCK, .5), "tie": mix(SLATE, VIOLET_ROCK, .4), "shade": hexc("#2f6b58"), "trestle": True},
}
SHADE = (0.62, 0.55)  # where the shade starts, as a share of the plate's height, and how strong it is at the bottom edge


def horizon(im):
    """The horizon's row as a share of the picture's height: the strongest row-to-row change between 25% and 55%."""
    a = np.asarray(im.convert("RGB")).astype(float).mean(axis=1)  # each row's mean colour
    d = np.abs(np.diff(a, axis=0)).sum(axis=1)
    lo, hi = round(.25 * im.height), round(.55 * im.height)
    return (lo + int(np.argmax(d[lo:hi])) + 1) / im.height


def window(im, h):
    """A 16:9 window of the picture whose row RAIL is the horizon at share `h`. The sky is kept whole, so what the
    packet puts high in it (Act 1's moon) is not cut. A horizon painted low leaves too little ground under it: the
    ground, which is plain, is stretched down to fill. A horizon painted high leaves too much: its bottom is cut."""
    W, H = im.size
    sky = round(h * H)
    total = round(sky / RAIL)  # the window's height, the sky kept whole
    ground = im.crop((0, sky, W, H))
    if total - sky > ground.height:
        ground = ground.resize((W, total - sky), Image.LANCZOS)
    else:
        ground = ground.crop((0, 0, W, total - sky))
    whole = Image.new("RGB", (W, total))
    whole.paste(im.crop((0, 0, W, sky)), (0, 0))
    whole.paste(ground, (0, sky))
    box_w = min(W, round(total * 16 / 9))
    if box_w < round(total * 16 / 9):  # the picture is too narrow for its height: cut the top of the sky after all
        box_h = round(W * 9 / 16)
        top = sky - round(RAIL * box_h)
        return whole.crop((0, top, W, top + box_h)).resize(SIZE, Image.LANCZOS)
    left = (W - box_w) // 2
    return whole.crop((left, 0, left + box_w, total)).resize(SIZE, Image.LANCZOS)


def roadbed(im, a):
    """The line side-on along the horizon: a low bank of ballast, the ties' ends in it, and one pale steel rail on top."""
    W, H = im.size
    d = ImageDraw.Draw(im)
    u = H / 1000
    y = RAIL * H
    if a.get("trestle"):
        # Act 3: the line crosses on a low timber trestle, the lime light of the moon below showing between its posts.
        timber = mix(VIOLET_ROCK, PLUM_LINE, .55)
        # A few big timbers, far apart: the trestle stands in the rows the figures are read in.
        deck_b = y + 10 * u
        foot = y + 46 * u
        step = 168 * u
        x = -step / 2
        while x < W + step:
            d.line([(x, deck_b), (x, foot)], fill=timber, width=max(2, round(8 * u)))
            d.line([(x, deck_b + 4 * u), (x + step, foot)], fill=timber, width=max(1, round(4 * u)))
            x += step
        d.rectangle([0, y + 3 * u, W, deck_b + 3 * u], fill=timber)
    else:
        bottom = y + 26 * u
        d.polygon([(0, y + 2 * u), (W, y + 2 * u), (W, bottom), (0, bottom)], fill=a["ballast"])
        d.line([(0, bottom), (W, bottom)], fill=mix(a["ballast"], PLUM_LINE, .35), width=max(1, round(2 * u)))
        step = 46 * u
        x = 0
        while x < W:
            d.rectangle([x, y + 6 * u, x + 14 * u, y + 14 * u], fill=a["tie"])
            x += step
    d.rectangle([0, y - 1 * u, W, y + 5 * u], fill=STEEL)
    d.line([(0, y - 1 * u), (W, y - 1 * u)], fill=LEMON_WHITE, width=max(1, round(1.5 * u)))
    d.line([(0, y + 5 * u), (W, y + 5 * u)], fill=PLUM_LINE, width=max(1, round(1.5 * u)))


def shade(im, colour):
    """The open ground shading toward the act's own dark at the plate's bottom edge, where the hand lies."""
    W, H = im.size
    top = round(SHADE[0] * H)
    m = Image.new("L", (1, H - top))
    px = m.load()
    for y in range(H - top):
        px[0, y] = round(255 * SHADE[1] * (y / max(1, H - top - 1)) ** 1.3)
    im.paste(Image.new("RGB", (W, H - top), colour), (0, top), m.resize((W, H - top)))


def make(name):
    src = RAW / "painted" / f"{name}.png"
    if not src.exists():
        raise SystemExit(f"no painted plate at {src}: run the catalog's jobs first")
    painted = Image.open(src).convert("RGB")
    h = horizon(painted)
    im = window(painted, h)
    shade(im, PLATES[name]["shade"])
    roadbed(im, PLATES[name])
    return im, h


def main(argv):
    check = "--check" in argv
    bad = 0
    record = {}
    for name in PLATES:
        im, h = make(name)
        record[name] = {"horizon": round(h, 4), "rail": RAIL}
        out = RAW / f"{name}.png"
        if check:
            same = out.exists() and Image.open(out).convert("RGB").tobytes() == im.tobytes()
            print(f"{name}: horizon painted at {h:.3f}; {'is' if same else 'is NOT'} what this script writes")
            bad += 0 if same else 1
        else:
            im.save(out)
            print(f"{name}: horizon painted at {h:.3f}, put on row {RAIL}; wrote raw/night-line/{name}.png")
    if not check:
        (Path(__file__).resolve().parent / "plates.json").write_text(json.dumps({"by": "art-runs/yard-last-train/style/night-line/compose/plates.py", "plates": record}, indent=1) + "\n")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
