#!/usr/bin/env python3
"""Freezes final/B at the sizes the screens draw it, so the page's first scene and hand arrive soon on a slow line.

  screen_sizes.py FROM TO [--keep LIVE] [-j N]    copies the finals folder FROM to TO (which must not exist), these
                                                  kinds made smaller:

A card is at most 768 px wide, a keepsake or a bust 640, a panel, a close or a background 1400: scaled whole (the same
shape, never enlarged) and written as WebP at quality 82, a cut-out's alpha kept lossless. Every other file is copied
byte for byte, the figures (char, person) above all: the client places them by their pixels, and the manifest holds
those. Of these kinds the client reads the shape alone (the stage fits a plate by its aspect, the words set on a panel
stand by shares of it). A file that would not get lighter is copied as it is. Prints each kind's weight before and after.

--keep LIVE: every file and every manifest entry of the frozen set LIVE that FROM lacks is carried into TO, so a page
that shows LIVE loses nothing (the tables retired person/old_sandhog's row, and the client still reads his height).
"""
import argparse
import json
import shutil
from concurrent.futures import ProcessPoolExecutor
from io import BytesIO
from pathlib import Path

from PIL import Image

WIDEST = {"card": 768, "relic": 640, "bust": 640, "panel": 1400, "close": 1400, "bg": 1400}
QUALITY = 82


def write(job):
    src, dst = job
    widest = WIDEST.get(src.name.split(".")[0])
    data = src.read_bytes()
    if widest is not None and src.suffix in (".webp", ".png"):
        im = Image.open(src)
        w, h = im.size
        small = im if w <= widest else im.resize((widest, round(h * widest / w)), Image.LANCZOS)
        buf = BytesIO()
        small.save(buf, "WEBP", quality=QUALITY, method=6, alpha_quality=100)
        if len(buf.getvalue()) < len(data):
            dst.with_suffix(".webp").write_bytes(buf.getvalue())
            return src.name, len(data), len(buf.getvalue())
    shutil.copyfile(src, dst)
    return src.name, len(data), len(data)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("src", type=Path)
    ap.add_argument("dst", type=Path)
    ap.add_argument("--keep", type=Path)
    ap.add_argument("-j", type=int, default=2)
    a = ap.parse_args()
    a.dst.mkdir()
    files = sorted(f for f in a.src.iterdir() if f.is_file())
    if a.keep is not None:
        have = {f.stem for f in files}
        files += sorted(f for f in a.keep.iterdir() if f.is_file() and f.stem not in have)
    by = {}
    with ProcessPoolExecutor(a.j) as pool:
        for name, before, after in pool.map(write, [(f, a.dst / f.name) for f in files], chunksize=8):
            for k in (name.split(".")[0], "all"):
                n, b, s = by.get(k, (0, 0, 0))
                by[k] = (n + 1, b + before, s + after)
    if a.keep is not None:
        manifest = json.loads((a.dst / "manifest.json").read_text())
        live = json.loads((a.keep / "manifest.json").read_text())
        for part in ("characters", "people", "backgrounds", "casts"):
            for key in live[part].keys() - manifest[part].keys():
                manifest[part][key] = live[part][key]
                print(f"kept {part} {key}")
        (a.dst / "manifest.json").write_text(json.dumps(manifest, indent=1, ensure_ascii=False) + "\n")
    for k, (n, b, s) in sorted(by.items(), key=lambda x: (x[0] == "all", x[0])):
        print(f"{k:9} {n:4} files  {b / 1e6:7.2f} MB -> {s / 1e6:6.2f} MB")
