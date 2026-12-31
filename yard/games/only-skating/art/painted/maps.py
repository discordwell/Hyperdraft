#!/usr/bin/env python3
"""The ground printed on each act's paper map (client/paper-map.tsx): an act's painted view in one grey, its darks and lights pulled
apart, as pale as a print is that figures stand on: python3 maps.py RAW

A view is `at` a corner of its painting and so `wide` (16 to 9); `foot` is where its ground begins, as a share of the print's
height: from there down the print is left empty, for the act's lower road. `mid` lifts what lies between the darks and the lights.
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from lay import OUT

SIZE = (1280, 720)
INK = .42  # how much of the print's black there is on the paper
VIEWS = {1: dict(of="title.city", at=(0, 40), wide=1536), 2: dict(of="camp-plank", at=(330, 60), wide=1130, foot=.86), 3: dict(of="pool", at=(200, 0), wide=1136, foot=.8, mid=.8), 4: dict(of="last-park", at=(316, 0), wide=1220, foot=.82)}


def main():
    raw = Path(sys.argv[1]).resolve()
    for act, v in VIEWS.items():
        (x, y), w = v["at"], v["wide"]; im = Image.open(raw / f"{v['of']}.png").convert("RGB").crop((x, y, x + w, y + round(w * 9 / 16))).resize(SIZE, Image.LANCZOS)
        a = np.asarray(im).astype(float) / 255; grey = a @ np.array([.2126, .7152, .0722]); seen = grey[: round(720 * v.get("foot", 1))]; dark, light = np.percentile(seen, (6, 96))
        out = np.clip((grey - dark) / (light - dark), 0, 1) ** (1 / v.get("mid", 1.25))
        if "foot" in v: out *= np.clip((v["foot"] + .02 - np.linspace(0, 1, 720)[:, None]) / .06, 0, 1)
        Image.fromarray(np.uint8(255 * (1 - INK + INK * out)), "L").convert("RGB").save(OUT.parent / f"thing.map_print{act}.webp", quality=66, method=6); print(act, (OUT.parent / f"thing.map_print{act}.webp").stat().st_size // 1000, "KB")


if __name__ == "__main__": main()
