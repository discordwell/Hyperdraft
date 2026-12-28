#!/usr/bin/env python3
"""The letters of the ink dress: Patrick Hand for whatever is read as a text, Patrick Hand SC (its small capitals) for names,
numbers and short labels, both by Patrick Wagesreiter under the Open Font License (OFL.txt), cut to the signs the game writes
(../../fonts/signs.txt) and with the ones they have not drawn in the same thick line (../../fonts/cut.py does both).

    curl -LO https://raw.githubusercontent.com/google/fonts/main/ofl/patrickhand/PatrickHand-Regular.ttf
    curl -LO https://raw.githubusercontent.com/google/fonts/main/ofl/patrickhandsc/PatrickHandSC-Regular.ttf
    uv run --with 'fonttools[woff]==4.55.3' python -I cut.py DIRECTORY_OF_THE_TWO
"""
import importlib.util
import sys
from pathlib import Path

from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("cut", HERE.parents[1] / "fonts" / "cut.py")
shared = importlib.util.module_from_spec(spec)
spec.loader.exec_module(shared)
LARGER = {"hand": 1.1, "caps": 1.14}
FACES = {"hand": ("PatrickHand-Regular.ttf", "Hold Fast Hand"), "caps": ("PatrickHandSC-Regular.ttf", "Hold Fast Caps")}

for name, (source, family) in FACES.items():
    font = TTFont(Path(sys.argv[1]) / source, recalcTimestamp=False)
    shared.draw(font, 0.1)
    missing = [chr(c) for c in shared.SIGNS if c not in font.getBestCmap()]
    if missing:
        sys.exit(f"{source} has not: {' '.join(missing)}")
    subset = Subsetter(Options(hinting=False, layout_features=["kern", "liga", "tnum"], name_IDs=[0, 1, 2, 13, 14], notdef_outline=True, drop_tables=["DSIG", "FFTM"]))
    subset.populate(unicodes=shared.SIGNS)
    subset.subset(font)
    for record in font["name"].names:
        if record.nameID in (1, 2):
            record.string = family if record.nameID == 1 else "Regular"
    # The hand is small and narrow for its size: here a letter is as large as the game's others were, and its capitals stand in the middle of a line.
    font["head"].unitsPerEm = em = round(font["head"].unitsPerEm / LARGER[name])
    high = shared.box(font, "H")[3]
    up, down = round(0.6 * em + high / 2), round(0.6 * em - high / 2)
    font["hhea"].ascent, font["hhea"].descent, font["hhea"].lineGap = up, -down, 0
    font["OS/2"].sTypoAscender, font["OS/2"].sTypoDescender, font["OS/2"].sTypoLineGap = up, -down, 0
    font["OS/2"].usWinAscent, font["OS/2"].usWinDescent = up, down
    font.flavor = "woff2"
    font.save(HERE / f"{name}.woff2")
    print(name, len(shared.SIGNS), "signs,", (HERE / f"{name}.woff2").stat().st_size, "bytes")
