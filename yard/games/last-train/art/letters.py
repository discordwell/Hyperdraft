#!/usr/bin/env python3
"""Last Train's own letters (client/fonts), cut from Archivo.

Usage, from yard/:
  python3 games/last-train/art/letters.py <a folder with Archivo-Italic[wdth,wght].ttf and Archivo[wdth,wght].ttf>

It needs fonttools and brotli. Archivo is under the SIL Open Font License (client/fonts/Archivo-OFL.txt):
https://github.com/Omnibus-Type/Archivo. Each file holds the signs the words use (letters.ts says which) at the weights
and widths client/letters.ts names, and no more: what a phone on a slow line has to fetch before it can read a page.
"""
import pathlib, subprocess, sys
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE.parent / "client/fonts"
# As client/letters.ts `CUT` and `WORDS` name them.
FILES = {
    "archivo-cut.woff2": ("Archivo-Italic[wdth,wght].ttf", {"wght": 800, "wdth": (62, 68)}),
    "archivo-words.woff2": ("Archivo[wdth,wght].ttf", {"wght": (450, 700), "wdth": (83, 90)}),
}

LETTERS = ["node", str(HERE / "letters.ts")]
signs = subprocess.run(LETTERS, check=True, capture_output=True, text=True).stdout
for name, (source, axes) in FILES.items():
    font = TTFont(pathlib.Path(sys.argv[1]) / source)
    lacks = sorted(s for s in signs if ord(s) not in font.getBestCmap())
    if lacks:
        sys.exit(f"{source} has no {' '.join(lacks)}: write them another way, or name them in letters.ts NOT_LETTERS")
    keep = subset.Options()
    keep.layout_features = ["kern", "tnum"]
    keep.hinting = False
    keep.flavor = "woff2"
    keep.notdef_outline = True
    cutter = subset.Subsetter(keep)
    cutter.populate(text=signs)
    cutter.subset(font)
    font = instancer.instantiateVariableFont(font, axes, overlap=instancer.OverlapMode.KEEP_AND_SET_FLAGS)
    subset.save_font(font, OUT / name, keep)
    print(f"{name}: {len(font.getBestCmap())} signs, {(OUT / name).stat().st_size} bytes")
subprocess.run([*LETTERS, "held"], check=True)
