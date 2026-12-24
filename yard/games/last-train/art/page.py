"""What the pages round the fight stand on: the goods car the title's menu is lettered on, the inside of the engine shed
with its arches open, the full moon by itself. Cuts each painting to what is painted and writes it as WebP into the
kept style's finals, in a folder of its own (`page/`), as gear.py and land.py do with theirs. HARD's carriage and the
tutorial's are the goods car in other paint, made here from its picture.

    python3 games/last-train/art/page.py <the folder they were painted into>        from yard/
    python3 games/last-train/art/page.py                                            only the two in other paint

The words they are painted from: art-runs/yard-last-train/place/front.jobs-1.json."""
import pathlib
import sys

import numpy as np
from PIL import Image

OUT = pathlib.Path(__file__).resolve().parents[4] / "art-runs/yard-last-train/final/night-line/page"

# Name, the painter's file, how wide it is written. The shed is a whole scene and keeps its frame.
PAGES = (
    ("menu_car", "char.car_menu.idle.png", 1300, True),
    ("shed", "panel.shed.png", 1672, False),
    ("moon", "prop.moon.png", 900, True),
)


# The other paints, a board's and its frame's: the plum board is dark and its frame lamp red for HARD, night blue and lemon for
# the tutorial. A board's pixel is turned channel by channel (times, plus); a frame's takes the new paint at its own light.
PAINTS = {
    "menu_car_hard": (((0.42, 8), (0.5, 6), (0.5, 10)), (235, 62, 70)),
    "menu_car_small": (((0.5, 8), (0.95, 10), (1.15, 18)), (244, 236, 90)),
}
# Where the frame is in the picture (left, top, right, bottom): green stands elsewhere on it, on the running gear.
FRAME = (95, 120, 1205, 470)


def paints() -> None:
    car = np.asarray(Image.open(OUT / "menu_car.webp").convert("RGBA")).astype(np.float32)
    r, g, b = car[..., 0], car[..., 1], car[..., 2]
    board = (r > 1.35 * g) & (r >= 0.95 * b) & (r < 150)
    left, top, right, bottom = FRAME
    inside = np.zeros(board.shape, bool)
    inside[top:bottom, left:right] = True
    frame = inside & ~board & (g > 110) & (g > 1.3 * r) & (g > 1.4 * b)
    for name, (turn, paint) in PAINTS.items():
        out = car.copy()
        for c, (times, plus) in enumerate(turn):
            out[..., c][board] = car[..., c][board] * times + plus
            out[..., c][frame] = paint[c] * g[frame] / 200
        Image.fromarray(np.clip(np.rint(out), 0, 255).astype(np.uint8), "RGBA").save(OUT / f"{name}.webp", quality=88, method=6)
        print(name, f"board {board.mean():.0%}, frame {frame.mean():.1%}")


def main(raw: pathlib.Path) -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for name, file, width, cut in PAGES:
        im = Image.open(raw / file).convert("RGBA")
        a = np.asarray(im)[..., 3]
        if cut:
            ys, xs = np.where(a > 8)
            im = im.crop((int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1))
        # The moon is a circle whatever the painter's hand did: it is written as wide as it is high.
        height = width if name == "moon" else round(width * im.height / im.width)
        print(name, im.size, "->", (width, height), "clear", f"{(a < 8).mean():.0%}")
        im.resize((width, height), Image.LANCZOS).save(OUT / f"{name}.webp", quality=88, method=6)


if len(sys.argv) > 1:
    main(pathlib.Path(sys.argv[1]))
paints()
