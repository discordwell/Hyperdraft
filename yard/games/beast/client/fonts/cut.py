#!/usr/bin/env python3
"""Cuts the game's two families out of Anton (The Anton Project Authors) and IBM Plex Sans Condensed (IBM Corp.), both under
the Open Font License (Anton-OFL.txt, Plex-OFL.txt), into the files beside this one:

    beast-loud.woff2        "Beast Loud": names, numbers, plates, buttons
    beast-plain.woff2       "Beast Plain": every sentence
    beast-plain-bold.woff2  the same for a word that matters
    widths.ts               how wide each of their signs stands: all that reckons with letters reads it there (client/letters.ts),
                            and how far a line reaches over and under where its letters stand (client/faces.ts)

What is ours in them: their size (a capital of the loud one is 0.78 of it, a small x of the plain one 0.53, so nothing looks
smaller than in the device's face they took the place of); a line's height, its capitals in its middle; the room between two words, half as
wide again in the loud one and a fifth in the plain (as asked, 2026-12-24); in the loud one the
figures, wider than its letters by the room in their middles alone, their strokes as they were, all ten of one width, so a
number is read at a glance, does not jump as it counts, and a nought is no O; its plus, minus, equals and cross, as large as a figure;
and in all of them ≡ ✕ ● ✻ ⌘, which neither family has. Again only when a sign is wanted that signs.txt has not
(client/test/letters.test.ts names it):

    python3 -m venv <folder> && <folder>/bin/pip install fonttools==4.55.3 brotli==1.1.0
    <folder>/bin/python -I cut.py <a copy of github.com/google/fonts at ba5b6e57f9ba58c967fbe54dafb5eaa12fcc77c9>
"""
import hashlib
import json
import math
import sys
from pathlib import Path

from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont

HERE = Path(__file__).resolve().parent
SIGNS = sorted({ord(c) for c in (HERE / "signs.txt").read_text(encoding="utf-8") if c != "\n"} | set(range(0x20, 0x7F)))
FIGURES = "0123456789"


def box(font, sign):
    """The least box round a sign: left, foot, right, head."""
    glyphs = font.getGlyphSet()
    pen = BoundsPen(glyphs)
    glyphs[font.getBestCmap()[ord(sign)]].draw(pen)
    return pen.bounds


def flat(font, name):
    """A glyph by itself, whatever it was put together from."""
    glyphs = font.getGlyphSet()
    rec, pen = DecomposingRecordingPen(glyphs), TTGlyphPen(None)
    glyphs[name].draw(rec)
    rec.replay(pen)
    return pen.glyph()


def put(font, sign, wide, glyph):
    """`sign` drawn by `glyph` in the middle of `wide`, under a name of its own, which the family's kerning does not know."""
    name = f"beast{ord(sign):04X}"
    if name not in font.getGlyphOrder():
        font.setGlyphOrder([*font.getGlyphOrder(), name])
    font["glyf"][name] = glyph
    if glyph.numberOfContours != 0:
        glyph.recalcBounds(font["glyf"])
        glyph.coordinates.translate((round((wide - glyph.xMax - glyph.xMin) / 2), 0))
        glyph.recalcBounds(font["glyf"])
    font["hmtx"][name] = (wide, getattr(glyph, "xMin", 0) if glyph.numberOfContours != 0 else 0)
    for table in font["cmap"].tables:
        if table.isUnicode():
            table.cmap[ord(sign)] = name


def wider(font, by):
    """The figures `by` as wide, each upright stroke as thick as it was, all of the widest one's width."""
    names, stem = font.getBestCmap(), box(font, "I")[2] - box(font, "I")[0]
    wide = round(max(font["hmtx"][names[ord(c)]][0] for c in FIGURES) * by)
    for sign in FIGURES:
        glyph, start = flat(font, names[ord(sign)]), 0
        old = [(x * by, y) for x, y in glyph.coordinates]
        for end in glyph.endPtsOfContours:
            ring = old[start : end + 1]
            for i, (x, y) in enumerate(ring):
                before = next(q for k in range(1, len(ring)) if (q := ring[i - k]) != (x, y))
                after = next(q for k in range(1, len(ring)) if (q := ring[(i + k) % len(ring)]) != (x, y))
                # Outwards is to the left of the way round; what an edge stands upright of it is taken back, a level one keeps all.
                out = max(((a[1] - b[1]) / math.dist(a, b) for a, b in ((before, (x, y)), ((x, y), after))), key=abs)
                glyph.coordinates[start + i] = (round(x - out * stem * (by - 1) / 2), y)
            start = end + 1
        put(font, sign, wide, glyph)


def poly(pen, points):
    """A shape through `points`, given against the clock's way (the outer rings of a TrueType glyph run with it)."""
    points = [(round(x), round(y)) for x, y in reversed(points)]
    pen.moveTo(points[0])
    for p in points[1:]:
        pen.lineTo(p)
    pen.closePath()


def bar(pen, x, y, wide, thick, turn=0.0):
    """A stroke `wide` long and `thick` through (x, y), turned by `turn`."""
    c, s = math.cos(turn), math.sin(turn)
    poly(pen, [(x + a * c - b * s, y + a * s + b * c) for a, b in ((-wide / 2, -thick / 2), (wide / 2, -thick / 2), (wide / 2, thick / 2), (-wide / 2, thick / 2))])


def band(pen, points, thick):
    """A stroke along `points`, `thick` across."""
    left, right = [], []
    for i, p in enumerate(points):
        a, b = points[max(0, i - 1)], points[min(len(points) - 1, i + 1)]
        d = math.dist(a, b)
        nx, ny = -(b[1] - a[1]) / d * thick / 2, (b[0] - a[0]) / d * thick / 2
        left.append((p[0] + nx, p[1] + ny))
        right.append((p[0] - nx, p[1] - ny))
    poly(pen, right + left[::-1])


def arc(x, y, r, start, end, n=14):
    return [(x + r * math.cos(start + (end - start) * i / n), y + r * math.sin(start + (end - start) * i / n)) for i in range(n + 1)]


def drawn(font, thick, sums):
    """The signs neither family has, `thick` the strokes, and with `sums` plus, minus, equals and the cross as large as a figure."""
    cap = box(font, "H")[3]
    mid, t, side = cap / 2, thick, round(cap * 0.09)

    def sign(char, draw, wide=None):
        pen = TTGlyphPen(None)
        draw(pen)
        glyph = pen.glyph()
        if wide is None:
            glyph.recalcBounds(font["glyf"])
            wide = glyph.xMax - glyph.xMin + 2 * side
        put(font, char, wide, glyph)

    if sums:
        a = cap * 0.56
        sign("+", lambda p: (bar(p, 0, mid, a, t), bar(p, 0, mid, a, t, math.pi / 2)))
        sign("−", lambda p: bar(p, 0, mid, a, t))
        sign("=", lambda p: [bar(p, 0, mid + k * cap * 0.16, a, t * 0.85) for k in (-1, 1)])
        # On its corners a cross looks smaller than a plus of the same strokes.
        sign("×", lambda p: [bar(p, 0, mid, a * 1.2, t, turn) for turn in (math.pi / 4, -math.pi / 4)])
    sign("✕", lambda p: (bar(p, 0, mid, cap * 1.12, t, math.pi / 4), bar(p, 0, mid, cap * 1.12, t, -math.pi / 4)))
    sign("≡", lambda p: [bar(p, 0, mid + k * cap * 0.36, cap * 0.92, t) for k in (-1, 0, 1)])
    sign("●", lambda p: poly(p, arc(0, mid, cap * 0.36, 0, math.tau, 28)[:-1]))
    # Six strokes from the middle, wider at their ends.
    ray = lambda w: [(math.cos(w) * r - math.sin(w) * s, mid + math.sin(w) * r + math.cos(w) * s) for r, s in ((0, -t * 0.12), (cap * 0.4, -t * 0.42), (cap * 0.5, 0), (cap * 0.4, t * 0.42), (0, t * 0.12))]
    sign("✻", lambda p: [poly(p, ray(math.pi / 2 + k * math.pi / 3)) for k in range(6)])

    # A square whose four lines go on past its corners, each two of them joined there by three quarters of a ring.
    half, r, thin = cap * 0.17, cap * 0.16, t * 0.62
    loops = [[(sx * (half + x), mid + sy * (half + y)) for x, y in arc(r, r, r, math.pi, -math.pi / 2)] for sx in (1, -1) for sy in (1, -1)]
    sides = [(-half, mid, math.pi / 2), (half, mid, math.pi / 2), (0, mid - half, 0), (0, mid + half, 0)]
    sign("⌘", lambda p: ([band(p, loop, thin) for loop in loops], [bar(p, x, y, 2 * (half + r), thin, turn) for x, y, turn in sides]))
    # What holds two words together has no width and nothing to see.
    sign("\u2060", lambda p: None, 0)


def cut(source, file, family, weight, by, size, thick, spaces, figures=None):
    """`source` cut to the signs into `file`, a `by` of it `size` high. Returns how wide each sign stands, and what a line has over and under its letters' foot, in thousandths of its size."""
    font = TTFont(source, recalcTimestamp=False)
    if figures is not None:
        wider(font, figures)
    drawn(font, thick * box(font, "H")[3], figures is not None)
    missing = [chr(c) for c in SIGNS if c not in font.getBestCmap()]
    if missing:
        sys.exit(f"{source.name} has not: {' '.join(missing)}. Draw it (`drawn`) or take it out of signs.txt.")
    for sign in " \u00a0":
        name = font.getBestCmap()[ord(sign)]
        font["hmtx"][name] = (round(font["hmtx"][name][0] * spaces), 0)
    subset = Subsetter(Options(hinting=False, layout_features=["kern"], name_IDs=[0, 1, 2, 13, 14], notdef_outline=True))
    subset.populate(unicodes=SIGNS)
    subset.subset(font)
    em = round(box(font, by)[3] / size)
    font["head"].unitsPerEm = em
    # Its capitals stand in the middle of its line; the line is 1.06 of its size.
    cap = box(font, "H")[3]
    over, under = round(0.53 * em + cap / 2), round(0.53 * em - cap / 2)
    line, os2 = font["hhea"], font["OS/2"]
    line.ascent, line.descent, line.lineGap = over, -under, 0
    os2.sTypoAscender, os2.sTypoDescender, os2.sTypoLineGap, os2.usWinAscent, os2.usWinDescent = over, -under, 0, over, under
    for record in font["name"].names:
        # The Open Font License: a changed face does not bear the name its makers keep.
        if record.nameID in (1, 2):
            record.string = family if record.nameID == 1 else weight
    font.flavor = "woff2"
    font.save(HERE / file)
    names = font.getBestCmap()
    print(f"{file}: {len(SIGNS)} signs, {(HERE / file).stat().st_size} bytes, capitals {cap / em:.3f}, x {box(font, 'x')[3] / em:.3f}")
    return {chr(c): round(1000 * font["hmtx"][names[c]][0] / em) for c in SIGNS}, [round(1000 * over / em), round(1000 * under / em)]


if __name__ == "__main__":
    fonts = Path(sys.argv[1]) / "ofl"
    widths = {
        "loud": cut(fonts / "anton/Anton-Regular.ttf", "beast-loud.woff2", "Beast Loud", "Regular", "H", 0.78, 0.165, 1.5, figures=1.28),
        "plain": cut(fonts / "ibmplexsanscondensed/IBMPlexSansCondensed-Medium.ttf", "beast-plain.woff2", "Beast Plain", "Regular", "x", 0.53, 0.13, 1.2),
        "bold": cut(fonts / "ibmplexsanscondensed/IBMPlexSansCondensed-Bold.ttf", "beast-plain-bold.woff2", "Beast Plain", "Bold", "x", 0.53, 0.18, 1.2),
    }
    said = "\n".join(f"  {name}: {json.dumps(of)}," for name, (of, _) in widths.items())
    lines = ", ".join(f"{name}: {line}" for name, (_, line) in widths.items())
    files = ", ".join(f'"{f.name}": "{hashlib.sha256(f.read_bytes()).hexdigest()[:12]}"' for f in sorted(HERE.glob("*.woff2")))
    (HERE / "widths.ts").write_text(f"// Written by cut.py, in thousandths of the letters' size: how wide each sign stands, and what a line has over and under their foot. `CUT`: of these files.\nexport const WIDTHS = {{\n{said}\n}} as const;\nexport const LINE = {{ {lines} }} as const;\nexport const CUT = {{ {files} }} as const;\n", encoding="utf-8")
