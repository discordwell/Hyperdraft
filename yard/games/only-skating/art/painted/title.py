#!/usr/bin/env python3
"""The front of the game (client/cover.tsx): a bare wall for its name and a gateway with the city behind it: python3 title.py RAW

RAW has title.green.png, the wall with its opening green, and title.city.png, the city alone, both of one size. Written are the
picture whole (bg.city.rail, what stands there before anything moves), and of the opening alone the city and the wall round it,
which lie over that in the same place while the city goes to and fro. It prints where the opening is, for cover.tsx `GATE`.
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
from lay import OUT

MARGIN = 26  # px of the wall round the opening, and what the city has more to each side than is seen of it


def main():
    raw = Path(sys.argv[1]).resolve(); wall = np.asarray(Image.open(raw / "title.green.png").convert("RGB")).astype(float); city = Image.open(raw / "title.city.png").convert("RGB")
    r, g, b = wall[..., 0], wall[..., 1], wall[..., 2]
    open_ = np.clip((g - np.maximum(r, b) - 12) / 90, 0, 1); inside = np.asarray(Image.fromarray((open_ > .5).astype("uint8") * 255).filter(ImageFilter.MaxFilter(9))) > 0
    open_ = np.where(inside, open_, 0)
    # What of the green lies on the stone round it goes.
    clean = wall.copy(); clean[..., 1] = np.where(inside, np.minimum(g, np.maximum(r, b) * 1.02), g)
    cut = Image.fromarray(np.dstack([clean, 255 * (1 - open_)]).clip(0, 255).astype("uint8"), "RGBA")
    whole = city.convert("RGBA"); whole.alpha_composite(cut); whole.convert("RGB").save(OUT.parent / "bg.city.rail.webp", quality=88, method=6)
    ys, xs = np.where(open_ > .5); x0, x1, y0, y1 = xs.min() - MARGIN, xs.max() + 1 + MARGIN, max(0, ys.min() - MARGIN), ys.max() + 1 + MARGIN
    cut.crop((x0, y0, x1, y1)).save(OUT.parent / "thing.title_gate.webp", quality=88, method=6, alpha_quality=95); city.crop((x0 - MARGIN, y0, x1 + MARGIN, y1)).save(OUT.parent / "thing.title_city.webp", quality=86, method=6)
    w, h = city.size; print(f"GATE = {{ x: {x0 / w:.5f}, y: {y0 / h:.5f}, w: {(x1 - x0) / w:.5f}, h: {(y1 - y0) / h:.5f}, more: {MARGIN / w:.5f} }}", {f: (OUT.parent / f).stat().st_size // 1000 for f in ("bg.city.rail.webp", "thing.title_gate.webp", "thing.title_city.webp")})


if __name__ == "__main__": main()
