#!/usr/bin/env python3
"""Cuts Delve!'s two typefaces, both under the Open Font License, into the three files beside this one:

    delve-names.woff2    Londrina Solid Black (Marcelo Magalhaes, LondrinaSolid-OFL.txt): names, numbers, buttons; and under
                         18 px its Regular, in the same file
    delve-words.woff2    Fira Sans Condensed Medium (Carrois, for Mozilla and Telefonica, FiraSansCondensed-OFL.txt): what a card says
    delve-strong.woff2   the same, Bold: a word to be learned

What is ours in them. In the first: the ten figures are of one width, so that a number that counts does not jump; the cross
of "×3", the minus, the arrows, the three bars, the bound and the closing cross are drawn here, for the face has none; the
space between two words is half as wide again; and its line is set so that capitals stand in the middle of it. It has an axis
of its own size (`opsz`), which a browser sets by itself to the size a letter is written at: under 18 px every letter is the
Regular's, for the Black's 3, 5, 6 and 8 fill up there. Both weights are of one width by their maker, so nothing moves where
one takes over from the other, and a browser that knows no such axis writes the Black at every size. In the other two files:
the signs they lack. All three have names of their own, as the licence asks of a changed face. Beside them `widths.ts`: how wide each letter stands, which everything that reckons
with letters reads (client/type.ts).

Again only when a sign is wanted that signs.txt has not (client/test/type.test.tsx names it):

    python3 -m venv <folder> && <folder>/bin/pip install fonttools==4.55.3 brotli==1.1.0
    <folder>/bin/python -I cut.py <folder with the four .ttf of github.com/google/fonts at ba5b6e57f9ba58c967fbe54dafb5eaa12fcc77c9>
"""
import json
import math
import sys
from pathlib import Path

from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
from fontTools.otlLib.builder import buildStatTable
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont, newTable
from fontTools.ttLib.tables._f_v_a_r import Axis
from fontTools.varLib.featureVars import addFeatureVariations

HERE = Path(__file__).resolve().parent
SIGNS = sorted({ord(c) for c in (HERE / "signs.txt").read_text(encoding="utf-8") if c != "\n"} | set(range(0x20, 0x7F)) | {0xA0, 0xAD, 0x200B, 0x2060})
BLANK = (0x200B, 0x2060)


def bar(pen, a, b, thick, slant=0):
    """A stroke cut straight at both ends, from `a` to `b`; `slant`: how much further its one end's corner stands, as a knife leaves it."""
    way = math.atan2(b[1] - a[1], b[0] - a[0])
    ox, oy = -math.sin(way) * thick / 2, math.cos(way) * thick / 2
    dx, dy = math.cos(way) * slant, math.sin(way) * slant
    corners = [(a[0] + ox, a[1] + oy), (b[0] + ox + dx, b[1] + oy + dy), (b[0] - ox, b[1] - oy), (a[0] - ox - dx, a[1] - oy - dy)]
    pen.moveTo(tuple(map(round, corners[0])))
    for c in corners[1:]:
        pen.lineTo(tuple(map(round, c)))
    pen.closePath()


def poly(pen, points):
    pen.moveTo(points[0])
    for p in points[1:]:
        pen.lineTo(p)
    pen.closePath()


def ring(pen, cx, cy, r, thick, start, end, steps=9):
    """A stroke along a circle, from the angle `start` down to `end` (clockwise)."""
    at = lambda rad, t: (round(cx + rad * math.cos(t)), round(cy + rad * math.sin(t)))
    ts = [start + (end - start) * i / steps for i in range(steps + 1)]
    poly(pen, [at(r + thick / 2, t) for t in ts] + [at(r - thick / 2, t) for t in reversed(ts)])


def drawn(thick, mid, x, cap):
    """Ours, of a stroke `thick` thick: `mid` the height a sign stands about, `x` and `cap` the small letters' and the capitals' height."""
    t, out = thick, {}

    def sign(c, wide, draw):
        pen = TTGlyphPen(None)
        draw(pen)
        out[c] = (round(wide), pen.glyph())

    s = x * 0.5
    arm = s * 0.72
    head = 1.35 * t
    long = 620 if t > 120 else 560
    cross = lambda half: lambda p: (bar(p, (half + 40 + -half, mid - half), (half + 40 + half, mid + half), t, 0.06 * t), bar(p, (40, mid + half), (40 + 2 * half, mid - half), t, 0.06 * t))
    sign("×", 2 * arm + 80, cross(arm))
    sign("✕", 2 * (cap * 0.42) + 80, cross(cap * 0.42))
    sign("−", 420 if t > 120 else 480, lambda p: bar(p, (40, mid), ((420 if t > 120 else 480) - 40, mid), t))

    def right(p, flip=False):
        w, shaft, tall = long, 0.86 * t, head
        points = [(40, mid + shaft / 2), (w - 40 - tall, mid + shaft / 2), (w - 40 - tall, mid + tall), (w - 40, mid), (w - 40 - tall, mid - tall), (w - 40 - tall, mid - shaft / 2), (40, mid - shaft / 2)]
        points = [(round(a), round(b)) for a, b in points]
        poly(p, [(w - a, b) for a, b in reversed(points)] if flip else points)

    sign("→", long, right)
    sign("←", long, lambda p: right(p, True))
    sign("≡", 600, lambda p: [bar(p, (60, y), (540, y), 0.72 * t) for y in (mid + 230, mid, mid - 230)])

    def bound(p, flip):
        k, foot = 0.8 * t, mid - 250
        a, b, c = (470, mid + 260), (60, mid + 60), (470, mid - 140)
        turn = (lambda q: (530 - q[0], q[1])) if flip else (lambda q: q)
        for u, v in ((a, b), (b, c)):
            bar(p, turn(u), turn(v), k) if not flip else bar(p, turn(v), turn(u), k)
        bar(p, (60, foot), (470, foot), k)

    sign("≤", 530, lambda p: bound(p, False))

    def round_again(p, start, end):
        r = cap * 0.34
        ring(p, 330, mid, r, 0.62 * t, start, end)
        tip = (330 + r * math.cos(end), mid + r * math.sin(end))
        way = end - math.pi / 2
        k = 0.95 * t
        poly(p, [(round(tip[0] + k * math.cos(way + a)), round(tip[1] + k * math.sin(way + a))) for a in (math.pi / 2, 0, -math.pi / 2)])

    sign("↻", 660, lambda p: round_again(p, math.radians(60), math.radians(-230)))
    sign("↷", 660, lambda p: round_again(p, math.radians(190), math.radians(20)))
    return out


def put(font, c, wide, glyph):
    """`c` drawn by `glyph`, under a name of its own, which the face's kerning does not know."""
    name = f"delve{ord(c):04X}"
    font.setGlyphOrder([*font.getGlyphOrder(), name])
    font["glyf"][name] = glyph
    glyph.recalcBounds(font["glyf"])
    font["hmtx"][name] = (wide, getattr(glyph, "xMin", 0) or 0)
    for table in font["cmap"].tables:
        if table.isUnicode():
            table.cmap[ord(c)] = name


def flat(font, name):
    """A glyph by itself, whatever it was put together from."""
    glyphs = font.getGlyphSet()
    rec, pen = DecomposingRecordingPen(glyphs), TTGlyphPen(None)
    glyphs[name].draw(rec)
    rec.replay(pen)
    return pen.glyph()


def high(font, c):
    pen = BoundsPen(font.getGlyphSet())
    font.getGlyphSet()[font.getBestCmap()[ord(c)]].draw(pen)
    return pen.bounds


def figures(font):
    """All ten as wide as the widest, each in the middle of that."""
    cmap = font.getBestCmap()
    glyphs = {c: flat(font, cmap[ord(c)]) for c in "0123456789"}
    wide = max(font["hmtx"][cmap[ord(c)]][0] for c in glyphs)
    for c, g in glyphs.items():
        g.recalcBounds(font["glyf"])
        g.coordinates.translate((round((wide - g.xMax - g.xMin) / 2), 0))
        put(font, c, wide, g)


def signs(source, thick, ours, even=False, space=None):
    """The face with our own signs, each letter by itself and nothing in it but SIGNS."""
    font = TTFont(source)
    x, cap = high(font, "x")[3], high(font, "H")[3]
    if even:
        figures(font)
    for c, (wide, glyph) in drawn(thick, cap / 2, x, cap).items():
        if c in ours:
            put(font, c, wide, glyph)
    for c in BLANK:
        put(font, chr(c), 0, TTGlyphPen(None).glyph())
    if space is not None:
        for c in " \u00a0":
            put(font, c, space, TTGlyphPen(None).glyph())
    missing = [chr(c) for c in SIGNS if c not in font.getBestCmap()]
    if missing:
        sys.exit(f"{Path(source).name} has not: {' '.join(missing)}. Draw it (`drawn`) or take it out of signs.txt.")
    options = Options(hinting=False, layout_features=["kern"], name_IDs=[0, 1, 2, 13, 14], notdef_outline=True)
    subset = Subsetter(options)
    subset.populate(unicodes=SIGNS)
    subset.subset(font)
    return font


def pairs(font):
    """How much closer the maker sets each pair of letters (his `kern`)."""
    names, out = set(font.getBestCmap().values()), {}
    for lookup in font["GPOS"].table.LookupList.Lookup:
        for table in lookup.SubTable:
            table = getattr(table, "ExtSubTable", table)
            for a in names.intersection(table.Coverage.glyphs):
                if table.Format == 1:
                    found = [(r.SecondGlyph, r.Value1) for r in table.PairSet[table.Coverage.glyphs.index(a)].PairValueRecord]
                else:
                    row = table.Class1Record[table.ClassDef1.classDefs.get(a, 0)].Class2Record
                    found = [(b, row[table.ClassDef2.classDefs.get(b, 0)].Value1) for b in names]
                for b, value in found:
                    if b in names and getattr(value, "XAdvance", 0):
                        out.setdefault((a, b), value.XAdvance)
    return out


UNDER = 17.5


def with_small(font, small):
    """`font`, which under UNDER px writes the letters of `small`."""
    near, swaps = pairs(font), {}
    for c in SIGNS:
        big, own = font.getBestCmap()[c], small.getBestCmap()[c]
        # Of the signs we draw a few come out some units narrower; every letter of the maker's is as wide as its other.
        less = font["hmtx"][big][0] - small["hmtx"][own][0]
        if abs(less) > 10:
            sys.exit(f"{chr(c)} is {less} narrower where it is small.")
        name = f"{big}.small"
        if name in font.getGlyphOrder():
            continue
        glyph = flat(small, own)
        if glyph.numberOfContours > 0:
            glyph.coordinates.translate((round(less / 2), 0))
        font.setGlyphOrder([*font.getGlyphOrder(), name])
        font["glyf"][name] = glyph
        glyph.recalcBounds(font["glyf"])
        font["hmtx"][name] = (font["hmtx"][big][0], getattr(glyph, "xMin", 0) or 0)
        swaps[big] = name
    for table in ("GSUB", "GPOS", "GDEF"):
        if table in font:
            del font[table]
    addOpenTypeFeaturesFromString(font, "feature kern {" + "".join(f"pos {a}{of} {b}{of} {n};" for of in ("", ".small") for (a, b), n in sorted(near.items())) + "} kern;")
    axis = Axis()
    axis.axisTag, axis.minValue, axis.defaultValue, axis.maxValue = "opsz", 6, 18, 144
    axis.axisNameID = font["name"].addMultilingualName({"en": "Optical Size"}, mac=False)
    font["fvar"] = newTable("fvar")
    font["fvar"].axes = [axis]
    # No outline changes with the size; but a reader takes a face for one with an axis only where it has this table.
    font["gvar"] = newTable("gvar")
    font["gvar"].version, font["gvar"].reserved, font["gvar"].variations = 1, 0, {name: [] for name in font.getGlyphOrder()}
    buildStatTable(font, [{"tag": "opsz", "name": "Optical Size", "values": [{"value": 6, "name": "Small"}, {"value": 18, "name": "Large", "flags": 2}]}])
    addFeatureVariations(font, [([{"opsz": (-1, (UNDER - 18) / 12)}], swaps)], featureTag="rvrn")


def cut(font, file, family, line=None):
    em = font["head"].unitsPerEm
    if line is not None:
        hhea, os2, (over, under) = font["hhea"], font["OS/2"], (round(line[0] * em), round(line[1] * em))
        hhea.ascent, hhea.descent, hhea.lineGap = over, -under, 0
        os2.sTypoAscender, os2.sTypoDescender, os2.sTypoLineGap, os2.usWinAscent, os2.usWinDescent = over, -under, 0, over, under
    for record in font["name"].names:
        if record.nameID == 1:
            record.string = family
    font.flavor = "woff2"
    font.save(HERE / file)
    cmap, hmtx = font.getBestCmap(), font["hmtx"]
    print(f"{file}: {len(SIGNS)} signs, {(HERE / file).stat().st_size} bytes")
    return {chr(c): round(hmtx[cmap[c]][0] / em, 4) for c in SIGNS}


if __name__ == "__main__":
    of = Path(sys.argv[1])
    names, small = (signs(of / f"LondrinaSolid-{weight}.ttf", thick, "×−→←≡≤✕↻↷", True, 300) for weight, thick in (("Black", 170), ("Regular", 125)))
    with_small(names, small)
    widths = {
        "names": cut(names, "delve-names.woff2", "Delve Names", (0.86, 0.14)),
        "words": cut(signs(of / "FiraSansCondensed-Medium.ttf", 84, "≡✕↻↷"), "delve-words.woff2", "Delve Words"),
        "strong": cut(signs(of / "FiraSansCondensed-Bold.ttf", 118, "≡✕↻↷"), "delve-strong.woff2", "Delve Words Strong"),
    }
    said = "\n".join(f"  {name}: {json.dumps(of_each, ensure_ascii=False, separators=(',', ':'))}," for name, of_each in widths.items())
    (HERE / "widths.ts").write_text(f"// How wide each letter of the three files beside this one stands, in ems. Written by cut.py.\nexport const WIDTHS = {{\n{said}\n}} as const satisfies Readonly<Record<string, Readonly<Record<string, number>>>>;\n", encoding="utf-8")
