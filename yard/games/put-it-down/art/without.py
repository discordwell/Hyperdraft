#!/usr/bin/env python3
"""What was painted into a picture and does not belong there, taken out again: each place takes what is beside it in the same picture.

  python3 games/put-it-down/art/without.py OUTDIR      once, on the pictures as take_set.py makes them; then copy them into art/

A place is a polygon and how far off its paint comes from; "up" takes the rows over it, mirrored, where a wall or a window frame runs straight down."""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = Path(__file__).resolve().parent
OUT = {
    "card.shake": [([(506, 58), (520, 53), (531, 55), (545, 43), (556, 44), (566, 58), (565, 70), (552, 68), (543, 66), (536, 78), (512, 80)], (62, -6))],
    "bg.fight.whole": [([(1453, 246), (1482, 240), (1482, 230), (1501, 230), (1501, 240), (1518, 246), (1560, 216), (1578, 212), (1580, 226), (1562, 230), (1536, 250), (1536, 262), (1528, 276), (1460, 276)], "up")],
    "card.seasick": [([(116, 153), (124, 141), (143, 141), (188, 160), (190, 178), (174, 176), (158, 169), (141, 162), (130, 160), (120, 161)], (-8, -44)),
                     ([(107, 153), (118, 153), (127, 160), (125, 165), (109, 164)], (4, 12)),
                     ([(170, 176), (189, 178), (189, 190), (171, 186)], (-24, -10))],
    "card.shove": [([(100, 225), (156, 225), (165, 239), (152, 240), (150, 233), (114, 233), (113, 240), (99, 240)], (2, -15))],
}


def clone(a, mask, by):
    """The gradients of the paint `by` off, and the colours at the edge of the place: no seam."""
    ys, xs = np.nonzero(mask)
    box = np.s_[ys.min() - 2 : ys.max() + 3, xs.min() - 2 : xs.max() + 3]
    src, mask = np.roll(a, (-by[1], -by[0]), (0, 1))[box], mask[box]
    lap = sum(src - np.roll(src, s, ax) for s in (1, -1) for ax in (0, 1))
    out = a.copy()
    part = out[box]
    for _ in range(3000):
        part[mask] = ((sum(np.roll(part, s, ax) for s in (1, -1) for ax in (0, 1)) + lap) / 4)[mask]
    return out


def down(a, mask, rows=26):
    out = a.copy()
    for x in np.flatnonzero(mask.any(0)):
        ys = np.flatnonzero(mask[:, x])
        n = np.arange(len(ys)) % (2 * rows)
        out[ys, x] = a[ys[0] - 1 - np.where(n < rows, n, 2 * rows - 1 - n), x]
    return out


if __name__ == "__main__":
    to = Path(sys.argv[1])
    to.mkdir(parents=True, exist_ok=True)
    for name, places in OUT.items():
        im = Image.open(HERE / f"{name}.webp").convert("RGB")
        a = np.asarray(im).astype(float)
        for polygon, by in places:
            m = Image.new("L", im.size)
            ImageDraw.Draw(m).polygon(polygon, fill=255)
            mask = np.asarray(m.filter(ImageFilter.MaxFilter(3))) > 0
            a = down(a, mask) if by == "up" else clone(a, mask, by)
        Image.fromarray(a.round().clip(0, 255).astype("uint8")).save(to / f"{name}.webp", quality=86, method=6)
        print(name, im.size)
