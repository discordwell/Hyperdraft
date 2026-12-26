#!/usr/bin/env python3
"""The comic's letters: Patrick Hand SC (Open Font License, letters-OFL.txt), cut to the signs a balloon can hold, with two
more hands of every capital, so that two of one letter beside each other are not the same: each a little turned, lifted and
sized. They take turns by `calt`; a letter's width never changes, so `letters.json` (widths, in thousandths of the size)
holds for all of them, and a balloon can be measured without a page.

    curl -LO https://raw.githubusercontent.com/google/fonts/main/ofl/patrickhandsc/PatrickHandSC-Regular.ttf
    uv run --with 'fonttools[woff]==4.55.3' python -I letters.py PatrickHandSC-Regular.ttf
"""
import json
import math
import sys
from pathlib import Path

from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont

HERE = Path(__file__).resolve().parent
CAPS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
MORE = "ÀÂÄÇÈÉÊËÎÏÔÖÙÛÜŒÑ"
SIGNS = CAPS + CAPS.lower() + MORE + "0123456789" + " .,:;!?'\"()-–—…‘’“”&+%/#°×"
# How another hand of a letter stands: turned (degrees), lifted (thousandths), as large as.
HANDS = [(1.7, 9, 1.015), (-1.5, -8, 0.985)]


def main(source):
    font = TTFont(source, recalcTimestamp=False)
    missing = [c for c in SIGNS if ord(c) not in font.getBestCmap()]
    if missing:
        print("has not:", " ".join(missing))
    subset = Subsetter(Options(hinting=False, layout_features=[], name_IDs=[0, 1, 2, 13, 14], notdef_outline=True, drop_tables=["DSIG"]))
    subset.populate(unicodes=[ord(c) for c in SIGNS])
    subset.subset(font)
    cmap, glyf = font.getBestCmap(), font["glyf"]
    base = [cmap[ord(c)] for c in CAPS]
    for k, (turn, lift, size) in enumerate(HANDS, 1):
        for i, name in enumerate(base):
            wide = font["hmtx"][name][0]
            glyphs, box = font.getGlyphSet(), glyf[name]
            cx, cy = wide / 2, (box.yMax + box.yMin) / 2
            # Neighbours of one hand do not all lean one way.
            a = math.radians(turn * (1 if i % 2 else -0.8))
            c, s = math.cos(a) * size, math.sin(a) * size
            pen = TTGlyphPen(None)
            rec = DecomposingRecordingPen(glyphs)
            glyphs[name].draw(rec)
            rec.replay(TransformPen(pen, (c, s, -s, c, cx - c * cx + s * cy, cy - s * cx - c * cy + lift * (1 if i % 3 else -1))))
            new = f"{name}.h{k}"
            font.setGlyphOrder([*font.getGlyphOrder(), new])
            glyf[new] = pen.glyph()
            glyf[new].recalcBounds(glyf)
            font["hmtx"][new] = (wide, glyf[new].xMin)
    one, two, three = ("[" + " ".join(f"{n}{end}" for n in base) + "]" for end in ("", ".h1", ".h2"))
    addOpenTypeFeaturesFromString(font, f"feature calt {{ sub {one} {one}' by {two}; sub {two} {one}' by {three}; }} calt;", tables=["GSUB"])
    for record in font["name"].names:
        if record.nameID in (1, 2):
            record.string = "Hold Fast Album" if record.nameID == 1 else "Regular"
    font.flavor = "woff2"
    font.save(HERE / "letters.woff2")
    per = 1000 / font["head"].unitsPerEm
    wide = {c: round(font["hmtx"][cmap[ord(c)]][0] * per) for c in SIGNS if ord(c) in cmap and c not in CAPS.lower()}
    (HERE / "letters.json").write_text(json.dumps(wide, ensure_ascii=False) + "\n", encoding="utf-8")
    print(len(cmap), "signs,", (HERE / "letters.woff2").stat().st_size, "bytes")


main(sys.argv[1])
