#!/usr/bin/env python3
"""Cuts Pelagic's typeface out of Arima (by Natanael Gama, Joana Correia and Rosalie Wagner; Open Font License, Arima-OFL.txt)
into the three files beside this one:

    pelagic-paper.woff2   a card's rules, dark on pale paper; figures as wide as each is
    pelagic-plate.woff2   names, numbers and words on the dark plates, a little heavier: pale on dark a pen's thin strokes look thinner
    pelagic-heavy.woff2   a word to be learned

What is ours in them: an eleventh larger; the lines' height; the arrow, the cross, the three bars and the three dots; and in the last two
the figures, the heavy ones in both, their thin strokes thicker and all ten of one width, so that a number that counts does
not jump. Again only when a sign is wanted that signs.txt has not (client/test/fonts.test.ts names it):

    python3 -m venv <folder> && <folder>/bin/pip install fonttools==4.55.3 brotli==1.1.0
    <folder>/bin/python -I cut.py <Arima[wght].ttf of github.com/google/fonts, ofl/arima>
"""
import math
import sys
from pathlib import Path

from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

HERE = Path(__file__).resolve().parent
SIGNS = sorted({ord(c) for c in (HERE / "signs.txt").read_text(encoding="utf-8") if c != "\n"} | set(range(0x20, 0x7F)))
# In units of the whole face, 1000 to the em. The em is made 920 at the end, which draws all of it an eleventh larger: it runs
# narrower than the device's face it took the place of, and its small letters are lower. Now both are alike, and a line's capitals
# stand in its middle.
EM, OVER, UNDER = 920, 869, 201
FIGURE = 572
MIDDLE = 350


def flat(font, name):
    """A glyph by itself, whatever it was put together from."""
    glyphs = font.getGlyphSet()
    rec, pen = DecomposingRecordingPen(glyphs), TTGlyphPen(None)
    glyphs[name].draw(rec)
    rec.replay(pen)
    return pen.glyph()


def heavier(glyph, by):
    """Every edge of it moved outwards by `by`: the thin strokes gain as much as the thick."""
    start = 0
    old = [tuple(p) for p in glyph.coordinates]
    for end in glyph.endPtsOfContours:
        ring = old[start : end + 1]
        for i, (x, y) in enumerate(ring):
            before = next(q for k in range(1, len(ring)) if (q := ring[i - k]) != (x, y))
            after = next(q for k in range(1, len(ring)) if (q := ring[(i + k) % len(ring)]) != (x, y))
            a, b = (math.atan2(y - before[1], x - before[0]), math.atan2(after[1] - y, after[0] - x))
            turn = math.remainder(b - a, math.tau)
            # Outer rings of a TrueType glyph run clockwise: outwards is to the left of the way.
            way, far = a + turn / 2 + math.pi / 2, by / max(0.5, math.cos(turn / 2))
            glyph.coordinates[start + i] = (round(x + far * math.cos(way)), round(y + far * math.sin(way)))
        start = end + 1


def stroke(pen, a, ra, b, rb):
    """A stroke of the pen from `a` to `b`, round at both ends, `ra` and `rb` half its thickness there. Clockwise, as every outer ring."""
    way, eighth = math.atan2(b[1] - a[1], b[0] - a[0]), math.pi / 4
    at = lambda c, r, t: (round(c[0] + r * math.cos(t)), round(c[1] + r * math.sin(t)))
    pen.moveTo(at(a, ra, way - 2 * eighth))
    for c, r, first in ((a, ra, way - 2 * eighth), (b, rb, way + 2 * eighth)):
        if c == b:
            pen.lineTo(at(c, r, first))
        for k in range(4):
            pen.qCurveTo(at(c, r / math.cos(eighth / 2), first - (k + 0.5) * eighth), at(c, r, first - (k + 1) * eighth))
    pen.closePath()


def drawn(thick):
    """Ours, of the pen's own thickness."""
    s, e = 0.46 * thick, 0.6 * thick
    signs = {
        "→": (700, [((66, MIDDLE), s, (630, MIDDLE), e), ((444, MIDDLE + 186), s, (630, MIDDLE), e), ((444, MIDDLE - 186), s, (630, MIDDLE), e)]),
        "✕": (700, [((130, 570), e, (570, 130), s), ((570, 570), s, (130, 130), e)]),
        "≡": (700, [((100, y), e, (600, y), s) for y in (560, MIDDLE, 140)]),
    }
    out = {}
    for sign, (wide, strokes) in signs.items():
        pen = TTGlyphPen(None)
        for one in strokes:
            stroke(pen, *one)
        out[sign] = (wide, pen.glyph())
    return out


def put(font, sign, wide, glyph):
    """`sign` drawn by `glyph`, under a name of its own, which the face's kerning does not know."""
    name = f"pelagic{ord(sign):04X}"
    font.setGlyphOrder([*font.getGlyphOrder(), name])
    font["glyf"][name] = glyph
    glyph.recalcBounds(font["glyf"])
    font["hmtx"][name] = (wide, glyph.xMin)
    for table in font["cmap"].tables:
        if table.isUnicode():
            table.cmap[ord(sign)] = name


def dots(font):
    """Three full stops with air between them: in the heavier weights the face's own lie on each other."""
    stop, wide, pen = font.getBestCmap()[ord(".")], 230, TTGlyphPen(None)
    for k in range(3):
        font.getGlyphSet()[stop].draw(TransformPen(pen, (1, 0, 0, 1, k * wide, 0)))
    return font["hmtx"][stop][0] + 2 * wide, pen.glyph()


def figures(font, source):
    """The figures and the signs that stand beside them, from the heaviest the face has, and heavier."""
    heaviest = instantiateVariableFont(TTFont(source), {"wght": 700})
    names, by = heaviest.getBestCmap(), 13
    for sign in "0123456789+−/≤≥½":
        glyph = flat(heaviest, names[ord(sign)])
        if sign in "≤≥":
            # As tall as five sevenths of a figure: at the face's own size it was lost beside one.
            glyph.coordinates.scale((1.22, 1.22))
            glyph.coordinates.translate((0, round(MIDDLE - 1.22 * 334)))
        if sign == "/":
            # Steeper: "2/4" is the commonest number of all, on the narrowest plates.
            glyph.coordinates.scale((0.72, 1))
        heavier(glyph, by)
        glyph.recalcBounds(font["glyf"])
        wide = FIGURE if sign.isdigit() else glyph.xMax - glyph.xMin + (0 if sign == "/" else 110)
        glyph.coordinates.translate((round((wide - glyph.xMax - glyph.xMin) / 2), 0))
        put(font, sign, wide, glyph)


def cut(source, file, weight, numbers=False):
    font = instantiateVariableFont(TTFont(source), {"wght": weight})
    minus = flat(font, font.getBestCmap()[ord("−")])
    minus.recalcBounds(font["glyf"])
    if numbers:
        figures(font, source)
    for sign, (wide, glyph) in drawn(minus.yMax - minus.yMin + (22 if numbers else 0)).items():
        put(font, sign, wide, glyph)
    put(font, "…", *dots(font))
    missing = [chr(c) for c in SIGNS if c not in font.getBestCmap()]
    if missing:
        sys.exit(f"Arima has not: {' '.join(missing)}. Draw it (`drawn`) or take it out of signs.txt.")
    options = Options(hinting=False, layout_features=["kern", "liga"], name_IDs=[0, 1, 2, 13, 14], notdef_outline=True)
    subset = Subsetter(options)
    subset.populate(unicodes=SIGNS)
    subset.subset(font)
    font["head"].unitsPerEm = EM
    line, os2 = font["hhea"], font["OS/2"]
    line.ascent, line.descent, line.lineGap = OVER, -UNDER, 0
    os2.sTypoAscender, os2.sTypoDescender, os2.sTypoLineGap, os2.usWinAscent, os2.usWinDescent = OVER, -UNDER, 0, OVER, UNDER
    for record in font["name"].names:
        if record.nameID == 1:
            record.string = f"Pelagic {Path(file).stem.split('-')[1].title()}"
    font.flavor = "woff2"
    font.save(HERE / file)
    print(f"{file}: {len(SIGNS)} signs, {(HERE / file).stat().st_size} bytes")


if __name__ == "__main__":
    cut(sys.argv[1], "pelagic-paper.woff2", 540)
    cut(sys.argv[1], "pelagic-plate.woff2", 630, numbers=True)
    cut(sys.argv[1], "pelagic-heavy.woff2", 700, numbers=True)
