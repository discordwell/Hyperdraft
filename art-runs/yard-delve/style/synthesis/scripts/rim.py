"""The graft from draft-2 onto draft-1: a moonlight rim on a figure past the light, measured.

Draft-1 prints the unread arrival in the dark's own ink and leaves it out of its outline measure; the judges read it
at about half its edge lost. Draft-2 drew a rim of light on any figure past the light. This builds draft-1's Act 1
fight with draft-1's own code (style/draft-1/scripts/compose.py, unchanged), once as drawn and once with the rim, and
reads the arrival's outline both times with draft-1's own measure (measure_all.py outline: for ground pixels 3 to 7 px
outside the silhouette, the nearest keyline and body pixels; lost where both are under dE 10).

The rim: the outer 3 px of the arrival's silhouette (scaled with the screen) printed in pale sky blue (#B9D8EE), the
moonlight ink of the treatment, flat and at full strength, as a second block would print it.

    python3 rim.py      writes ../screens/fight_fell.{as-drawn,rim}.<size>.png and ../measure/rim.json
"""

import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

HERE = Path(__file__).resolve().parent
D1 = HERE.parents[1] / "draft-1" / "scripts"
sys.path.insert(0, str(D1))
import compose  # noqa: E402  draft-1's composer, unchanged
import measure_all  # noqa: E402  draft-1's measures, unchanged
from print_kit import rgb  # noqa: E402

OUT = HERE.parent / "screens"
MEAS = HERE.parent / "measure"
TINT = (0x3A, 0x46, 0x84)  # draft-1's ink for an arrival unread past the light (compose.py)
MOON = (0xB9, 0xD8, 0xEE)  # pale sky blue: snow and frost light


def is_arrival(sprite):
    w, h = sprite.size
    a = np.asarray(sprite)
    solid = a[..., 3] > 0
    return solid.any() and bool((a[solid][:, :3] == TINT).all())


def build(W, H, rim):
    """Draft-1's Act 1 fight at W x H; the arrival's mask beside it; with the rim when asked."""
    stand0 = compose.stand
    seen = {}

    def stand(plate, sprite, cx, feet, shadow=True):
        if is_arrival(sprite):
            alpha = np.asarray(sprite.getchannel("A")) > 127
            seen["mask"] = (alpha, round(cx - sprite.width / 2), round(feet - sprite.height + 4))
            if rim:
                px = max(2, round(3 * H / 900))
                ring = alpha & ~ndimage.binary_erosion(alpha, iterations=px)
                a = np.asarray(sprite).copy()
                a[ring, :3] = MOON
                a[ring, 3] = 255
                sprite = Image.fromarray(a, "RGBA")
        return stand0(plate, sprite, cx, feet, shadow)

    compose.stand = stand
    try:
        pl, _ = compose.fight(1, W, H)
    finally:
        compose.stand = stand0
    alpha, x, y = seen["mask"]
    mask = Image.new("L", (W, H), 0)
    mask.paste(Image.fromarray((alpha * 255).astype(np.uint8), "L"), (x, y))
    return pl.done(), mask


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    MEAS.mkdir(parents=True, exist_ok=True)
    report = {}
    for W, H in compose.SIZES:
        for name, rim in (("as-drawn", False), ("rim", True)):
            im, mask = build(W, H, rim)
            path = OUT / f"fight_fell.{name}.{W}x{H}.png"
            mpath = OUT / f"fight_fell.arrival-mask.{W}x{H}.png"
            im.save(path)
            mask.save(mpath)
            r = measure_all.outline(path, mpath)
            report[path.name] = r
            print(f"{path.name}: arrival keyline dE {r['dE_key']}, body dE {r['dE_body']}, lost {100 * r['lost_share']:.1f}%")
    (MEAS / "rim.json").write_text(json.dumps(report, indent=1) + "\n")
    return 0


if __name__ == "__main__":
    sys.exit(main())
