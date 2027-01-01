#!/usr/bin/env python3
"""The house at the last fight: everybody who ever chased Scuff, small, out of the pictures they fight in; and what is thrown, held up and stood on there.

  python3 house.py RAW     (after lay.py, whose pictures the people are cut from)
  python3 house.py --her   her own sheet as the graphic of the last blow (prints.py does it too, and puts what is printed by hand over it)

RAW/hh-tens.png, hh-slabs.png, hh-arm.png, hh-gifts.png, hh-line.png and hh-label.png are the painted sheets (THINGS, LINE: what each has, left to right, row by row).
Written: cutouts/house.webp (the people, two poses each, 1 of theirs a Scuff high), cutouts/her-things.webp, cutouts/her-line.webp (the moves
on Her Highness's own line), cutouts/case-things.webp (CASE), and client/skin/cutouts/house-cuts.ts, which says where each lies (pane.ts reads it as any figure's).
"""
import json, re, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
from cut import bleed, cuts
from lay import OUT, TS

CUTS = TS.parent / "house-cuts.ts"
#: Who came: the picture he is cut from, how high he stands (Scuffs), how he watches, and how he is beside himself.
WHO = {
    "trooper": ("trooper", 1.35, "stands", "hit"), "sergeant": ("sergeant", 1.38, "stands", "draws"), "sister": ("sister", 1.38, "stands", "draws"), "provost": ("provost", 1.41, "stands", "second"),
    "knight": ("knight", 2.2, "stands", "draws"), "wright": ("wright", 1.44, "stands", "second"), "many": ("many", 1.8, "stands", "second"), "brute": ("brute", 2.05, "stands", "draws"),
    "huntsman": ("huntsman", 1.56, "stands", "draws"), "fighter": ("prizefighter", 2.3, "stands", "draws"), "cook": ("cook", 2.5, "stands", "draws"), "plates": ("mummer", 1.8, "stands", "lands"),
    "guard": ("attendant", 2.18, "stands", "draws"), "unpaid": ("unpaid", 1.35, "stands", "hit"),
    "skinner": ("skinner", 1.47, "stands", "draws"), "weeper": ("weeper", 1.41, "stands", "draws"), "heel": ("heel", 1.41, "stands", "draws"), "two_for_one": ("two_for_one", 1.28, "stands", "draws"),
}
#: What does not stand on its foot: the point of it that stays where it is, in shares of its cut (an arm by where it comes out).
FEET = {"arm_up": (.68, .82), "arm_out": (.89, .62)}
#: One Scuff, px, in the picture of the people; and how high each sheet of things is laid, px a row.
UNIT = 96
THINGS = {
    "hh-tens": (1, ["ten_spin", "ten_grind", "ten_flip", "ten_hands"], 300),
    "hh-slabs": (2, ["slab1", "slab2", "slab3", "slab4", "slab5", "broken1", "broken2", "broken3", "broken4", "broken5"], 64),
    "hh-arm": (1, ["arm_up", "arm_out"], 260),
    "hh-gifts": (2, ["wreath", "wreath_lies", "bouquet", "rose", "waves", "weeps", "plate", "helmet"], 170),
}
#: The graphic's inks: black, bone, pink for what is red, and teal for what is green.
INKS = [(22, 18, 18), (240, 230, 204), (236, 24, 142), (0, 158, 142)]
#: What is left of a glass case of the Collector's, and what stood in it (specimens.ts).
CASE = ["label", None, "shard", "base"]
LINE = ["arm", "leap", "arabesque", "stag", "spin", "toe"]

#: Round her tutu, in shares of those poses' cuts.
TUTUS = {"kneels": [(.45, .61), (.6, .34), (.71, .1), (.86, .15), (.98, .46), (1, .73), (.9, .84), (.72, .7), (.54, .73)], "lies": [(.37, .33), (.46, .06), (.56, .02), (.67, .28), (.66, .52), (.6, .9), (.51, 1), (.32, .95), (.28, .84)]}


def poses_of(name):
    """A figure's poses as sheets.ts has them, and how many px are 1 of him."""
    m = re.search(rf'  "{name}": \{{ wide: \d+, high: \d+, unit: ([\d.]+), cuts: \{{(.*)\}} \}},', TS.read_text())
    return float(m[1]), {q: [float(v) for v in c.split(",")] for q, c in re.findall(r'"(\w+)": \[([^\]]*)\]', m[2])}


def printed(page, px=1):
    """The same as a skateboard's graphic, for the last blow of the game (prints.py): flat inks inside a black line, the blacks and the bones first. `px`: how many times as large as the people of the house it is painted."""
    a = np.asarray(page).astype(float); on = a[..., 3] > 110; rgb = np.stack([ndimage.gaussian_filter(a[..., i], 1.1 * px) for i in range(3)], -1); lum = rgb.mean(-1); hue = rgb.max(-1) - rgb.min(-1)
    out = np.zeros_like(a); out[..., :3] = INKS[0]; out[lum > 104, :3] = INKS[1]
    for k, ink in ((0, INKS[2]), (1, INKS[3])): out[(hue > 46) & (lum < 132) & (rgb.argmax(-1) == k), :3] = ink
    edge = on & ~ndimage.binary_erosion(on, iterations=round(2 * px)); out[edge, :3] = INKS[0]; out[..., 3] = np.where(on, 255, 0)
    return Image.fromarray(out.astype("uint8"))


def packed(all_, name, unit, most=1024, q=88, prints=False):
    """Pictures (name, image, foot) onto one, shelf by shelf; and the row of the table."""
    x = y = shelf = 0; at = {}
    for key, im, _ in sorted(all_, key=lambda p: -p[1].height):
        if x + im.width + 8 > most: x, y, shelf = 0, y + shelf, 0
        at[key] = (x + 4, y + 4); x += im.width + 8; shelf = max(shelf, im.height + 8)
    page = Image.new("RGBA", (most, y + shelf))
    for key, im, _ in all_: page.paste(im, at[key])
    page.save(OUT / f"{name}.webp", quality=q, method=6, alpha_quality=92, exact=True)
    if prints: printed(page).save(OUT / "print" / f"{name}.webp", quality=80, method=6, alpha_quality=92, exact=True)
    print(f"{name}: {len(all_)} on {page.width} x {page.height}, {(OUT / f'{name}.webp').stat().st_size // 1024} KB")
    cut = ", ".join(f"{k}: [{at[k][0]}, {at[k][1]}, {im.width}, {im.height}, {fx:.1f}, {fy:.1f}, 0, 0]" for k, im, (fx, fy) in all_)
    return f"{{ wide: {most}, high: {page.height}, unit: {unit}, cuts: {{ {cut} }} }}"


def main(raw):
    people = []
    for key, (sheet, high, *two) in WHO.items():
        if not (OUT / f"{sheet}.webp").exists(): continue
        unit, at = poses_of(sheet); page = Image.open(OUT / f"{sheet}.webp").convert("RGBA"); k = high * UNIT / unit
        for pose, q in zip(("looks", "up"), two):
            x, y, w, h, fx, fy, *_ = at[q]; im = page.crop((int(x), int(y), int(x + w), int(y + h)))
            people.append((f"{key}_{pose}", im.resize((max(1, round(w * k)), max(1, round(h * k))), Image.LANCZOS), (fx * k, fy * k)))
    things = []
    for sheet, (rows, names, high) in THINGS.items():
        im = Image.open(raw / f"{sheet}.png").convert("RGBA"); px = np.asarray(im); got = cuts(im, len(names), rows); k = high / max(c[3] - c[1] for c in got[: len(names) // rows])
        for name, (x0, y0, x1, y1, mask) in zip(names, got):
            part = px[y0:y1, x0:x1].copy(); part[..., 3] = np.where(mask[y0:y1, x0:x1], part[..., 3], 0); one = Image.fromarray(bleed(part)).resize((max(1, round((x1 - x0) * k)), max(1, round((y1 - y0) * k))), Image.LANCZOS)
            fx, fy = FEET.get(name, (.5, 1)); things.append((name, one, (one.width * fx, one.height * fy)))
    im = Image.open(raw / "hh-line.png").convert("RGBA"); px = np.asarray(im); got = cuts(im, len(LINE), 1); k = 96 / max(c[3] - c[1] for c in got); low = max(c[3] for c in got); moves = []
    for name, (x0, y0, x1, y1, mask) in zip(LINE, got):
        part = px[y0:y1, x0:x1].copy(); part[..., 3] = np.where(mask[y0:y1, x0:x1], part[..., 3], 0); part[..., :3] = 255
        moves.append((name, Image.fromarray(part).resize((round((x1 - x0) * k), round((y1 - y0) * k)), Image.LANCZOS), (0, (low - y0) * k)))
    im = Image.open(raw / "hh-label.png").convert("RGBA"); px = np.asarray(im); case = []
    for name, (x0, y0, x1, y1, mask) in zip(CASE, cuts(im, len(CASE), 1)):
        if name is None: continue
        part = px[y0:y1, x0:x1].copy(); part[..., 3] = np.where(mask[y0:y1, x0:x1], part[..., 3], 0); k = 250 / (x1 - x0); one = Image.fromarray(bleed(part)).resize((250, max(1, round((y1 - y0) * k))), Image.LANCZOS); case.append((name, one, (125, one.height)))
    rows = {"CASE_THINGS": packed(case, "case-things", 100), "HOUSE": packed(people, "house", UNIT, prints=True), "HER_THINGS": packed(things, "her-things", 100, prints=True), "HER_LINE": packed(moves, "her-line", 96, 640)}
    CUTS.write_text("// Written by art/painted/house.py: do not edit. Where everybody and everything of the last fight's house lies on its picture, as sheets.ts has it.\n\nimport type { Sheet } from './sheets.ts';\n\n" + "\n".join(f"export const {k} = {v} as const satisfies Sheet;" for k, v in rows.items()) + "\n")


def her_print():
    """All of her poses printed by program, her skin in bone."""
    page = Image.open(OUT / "receiver.webp").convert("RGBA"); a = np.asarray(page).astype(float); skin = (a[..., 0] - a[..., 2] > 34) & (a[..., :3].mean(-1) > 78)
    a[skin, :3] = a[skin, :3].mean(-1, keepdims=True) * .6 + 78
    out = np.asarray(printed(Image.fromarray(a.astype("uint8")), 2.6)).copy(); light = ndimage.gaussian_filter(a[..., :3].mean(-1), 1.6)
    # Her tutu is pink on those printed by hand (prints.py), so it is in the two poses that come after one of them.
    _, at = poses_of("receiver")
    for pose, round_ in TUTUS.items():
        x, y, w, h, *_ = at[pose]; on = Image.new("L", page.size); ImageDraw.Draw(on).polygon([(x + w * u, y + h * v) for u, v in round_], fill=255); inside = (np.asarray(on) > 0) & (out[..., 3] > 0)
        rim = ndimage.binary_erosion(out[..., 3] > 0, iterations=5); out[inside & rim & (light > 40) & (out[..., 0] < 60), :3] = INKS[2]
    return Image.fromarray(out)


def her():
    her_print().save(OUT / "print/receiver.webp", quality=80, method=6, alpha_quality=92, exact=True)


if __name__ == "__main__": her() if sys.argv[1] == "--her" else main(Path(sys.argv[1]).resolve())
