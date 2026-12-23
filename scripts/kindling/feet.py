"""Where a painting ends, its figure used to end in a straight line, as if sawn off. This tears the paper there instead: a round foot
with a ragged edge and the cream rim of the rest. It works on the baked figures and can be run on them again: what is round stays.

    python scripts/kindling/feet.py [--look <picture.png>] [figure id ...]
"""
from __future__ import annotations

import random
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter

FIGURES = Path(__file__).resolve().parents[2] / "frontend/src/table/games/kindling/figures"
CREAM = (255, 244, 218)
FLAT = 0.14  # of its width: a shorter line is a paw or a hem
ROUND, RAGGED = 0.065, 0.011  # of its height
VAST, ITS_ROUND = 900, 0.025  # px: these stand behind the table, which hides the lowest tenth of them; with a rounder foot its ends would look over the edge as they lean


def lines(alpha: Image.Image) -> tuple[int, list[tuple[int, int]]]:
    """The lowest row of paper, and from where to where it is one straight line."""
    w, h = alpha.size
    px = alpha.load()
    low = next(y for y in range(h - 1, 0, -1) if sum(px[x, y] > 200 for x in range(w)) > w * 0.03)
    runs, start = [], None
    for x in range(w + 1):
        on = x < w and px[x, low] > 200
        if on and start is None:
            start = x
        elif not on and start is not None:
            if x - start > w * FLAT:
                runs.append((start, x))
            start = None
    return low, runs


def torn(figure: Image.Image, name: str) -> Image.Image | None:
    alpha = figure.getchannel("A")
    w, h = figure.size
    low, runs = lines(alpha)
    if not runs:
        return None
    rim = max(3, round(h * 0.0085))
    keep = Image.new("L", (w, h), 255)
    draw = ImageDraw.Draw(keep)
    chance = random.Random(name)
    for x0, x1 in runs:
        mid, half = (x0 + x1) / 2, (x1 - x0) / 2 + rim * 2
        deep, edge, x = (ITS_ROUND if h > VAST else ROUND) * h * min(1, 1.6 * (x1 - x0) / h), [], x0 - rim * 2
        while x < x1 + rim * 2:
            t = min(1, abs(x - mid) / half)
            edge.append((x, low - rim * 2.2 - deep * (1 - (1 - t ** 2.4) ** 0.5) - chance.random() * RAGGED * h))
            x += chance.uniform(0.006, 0.028) * h
        out = 0.17 * h  # what hangs down beside it was cut off by the same line
        left, right = (x0 - out, edge[0][1] - rim * 2), (x1 + out, edge[-1][1] - rim * 2)
        draw.polygon([(left[0], h), left, *edge, right, (right[0], h)], fill=0)
    keep = keep.filter(ImageFilter.GaussianBlur(0.8))
    cut = ImageChops.multiply(alpha, keep)
    solid = cut.point(lambda v: 255 if v > 200 else 0)
    band = solid.filter(ImageFilter.GaussianBlur(rim * 0.8)).point(lambda v: 255 if v > 26 else 0).filter(ImageFilter.GaussianBlur(0.9))
    glow = band.filter(ImageFilter.GaussianBlur(rim * 0.9)).point(lambda v: round(v * 0.34))
    under = Image.new("RGBA", (w, h), (*CREAM, 0))
    under.putalpha(ImageChops.multiply(ImageChops.lighter(band, glow), ImageChops.invert(keep)))  # only where it was torn off
    top = figure.copy()
    top.putalpha(cut)
    return Image.alpha_composite(under, top)


def main(args: list[str]) -> None:
    look = Path(args.pop(args.index("--look") + 1)) if "--look" in args else None
    only = [a for a in args if a != "--look"]
    seen = []
    for path in sorted(FIGURES.glob("*.webp")):
        name = path.name.removesuffix(".webp")
        if "." in name or only and name not in only:
            continue
        figure = Image.open(path).convert("RGBA")
        new = torn(figure, name)
        if not new:
            continue
        seen.append((name, figure, new))
        if not look:
            new.save(path, quality=88, method=6, alpha_quality=95)
    print(len(seen), *(name for name, _, _ in seen))
    if look and seen:
        sheet = Image.new("RGB", (6 * 330, -(-len(seen) // 6) * 330), (150, 146, 160))
        for i, (_, _, new) in enumerate(seen):
            small = new.resize((round(new.width * 300 / new.height), 300))
            sheet.paste(small, (i % 6 * 330 + 165 - small.width // 2, i // 6 * 330 + 15), small)
        sheet.save(look)


if __name__ == "__main__":
    main(sys.argv[1:])
