"""What the pages round the fight stand on: the goods car the title's menu is lettered on, the inside of the engine shed
with its arches open, the full moon by itself. Cuts each painting to what is painted and writes it as WebP into the
kept style's finals, in a folder of its own (`page/`), as gear.py and land.py do with theirs.

    python3 games/last-train/art/page.py <the folder they were painted into>        from yard/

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


main(pathlib.Path(sys.argv[1]))
