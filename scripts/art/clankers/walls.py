"""Hangs each workshop's own wall into the hall that hall.mjs has painted: between its pillars, under its girder and down to its floor, so that no seam shows.

    python scripts/art/clankers/walls.py HALLS WALLS     from the repository's root; HALLS: hall.mjs's pictures without walls, WALLS: wall-<shop>.webp, 1536 x 1024

A half has two bays at a desk: the left part of a painting with its thing (a furnace, tape, spare heads, sandbags) hangs in the one, the right part in the other (hammers,
reels, aprons, shell cases). Upright on a phone the machine hides all but one, and each side shows another part. Needs numpy and Pillow.
"""
import sys

import numpy as np
from PIL import Image, ImageFilter

OUT = "frontend/src/table/games/clankers/hall"
SHOPS = ("forge", "ethos", "mirth", "bulwark")
TOP, FLOOR = 0.112, 1.0  # of a painting: under its own girder, down to its foot
#: Of a picture of hall.mjs, in its points: from where to where the bays go, and the rows between girder and floor.
BAYS = {"desk": {"left": ((262, 537), (577, 860)), "right": ((178, 461), (500, 774)), "rows": (104, 341)},
        "phone": {"left": ((193, 377),), "right": ((13, 197),), "rows": (56, 298)}}
QUIET = {"forge": 0.42, "mirth": 0.22, "ethos": 0.18, "bulwark": 0.1}  # how much the strong paint of its lower half is taken back: parts of the same colour lie before it
CALM = 0.16  # and all of it a little: it is the wall behind them


def part(wall, which, w, h):
    """The left or the right of a painting, as much of it as fits a bay `w` wide and `h` high."""
    top, foot = round(TOP * wall.height), round(FLOOR * wall.height)
    wide = round((foot - top) * w / h)
    x = 0 if which == "left" else wall.width - wide
    return np.asarray(wall.crop((x, top, x + wide, foot)).resize((w, h), Image.LANCZOS)).astype(np.float32)


def quiet(a, shop):
    pale = np.array([226, 216, 200], np.float32)
    down = np.clip((np.linspace(0, 1, a.shape[0]) - 0.45) / 0.25, 0, 1)[:, None, None]  # only where the band of paint is
    strong = np.clip((a.max(axis=2) - a.min(axis=2) - 40) / 60, 0, 1)[..., None]
    k = CALM + (QUIET[shop] - CALM) * down * strong if QUIET[shop] > CALM else CALM
    return a * (1 - k) + pale * k


def shaded(a, bay):
    """In the light of the hall as it falls on that bay: softer than the bay's own picture, or its windows would be seen through the wall."""
    grey = Image.fromarray(np.clip(bay, 0, 255).astype(np.uint8)).convert("L").filter(ImageFilter.GaussianBlur(60))
    light = np.asarray(grey).astype(np.float32)
    return a * (0.55 + 0.45 * light / light.max())[..., None]


def main(halls, walls):
    for shop in SHOPS:
        wall = Image.open(f"{walls}/wall-{shop}.webp").convert("RGB")
        for size, of in BAYS.items():
            y0, y1 = of["rows"]
            for side in ("left", "right"):
                file = f"{size}-{shop}-{side}.webp"
                hall = np.asarray(Image.open(f"{halls}/{file}").convert("RGB")).astype(np.float32).copy()
                which = ("left", "right") if size == "desk" else ("right" if side == "left" else "left",)
                for (x0, x1), one in zip(of[side], which):
                    a = shaded(quiet(part(wall, one, x1 - x0, y1 - y0), shop), hall[y0:y1, x0:x1])
                    m = np.ones(a.shape[:2], np.float32)
                    m[:3] *= np.linspace(0.2, 1, 3)[:, None]
                    m[-3:] *= np.linspace(1, 0.2, 3)[:, None]
                    m[:, :2] *= 0.6
                    m[:, -2:] *= 0.6
                    hall[y0:y1, x0:x1] = hall[y0:y1, x0:x1] * (1 - m[..., None]) + a * m[..., None]
                Image.fromarray(np.clip(hall, 0, 255).astype(np.uint8)).save(f"{OUT}/{file}", "WEBP", quality=82, method=6)


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(*sys.argv[1:])
