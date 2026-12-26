#!/usr/bin/env python3
"""Cuts the game's letters out of Averia Serif Libre and Averia Sans Libre (Dan Sayers) and Bodoni Moda (The Bodoni Moda Project
Authors), all under the Open Font License (OFL.txt), into the six files beside this one: only the signs the game writes (signs.txt),
and what neither family has of them drawn here: an arrow, a cross, three lines, the command key. They were 211 KB, and a visitor
on a slow line waited for them before anything else (asked for so, 2026-12-24). Nothing of a letter, its width or its line is changed. The
licence keeps the name Averia for the whole faces, so the files bear one of ours inside; the pages call them as before (theme.ts).

Again only when a sign is wanted that signs.txt has not (test/letters.test.ts names it). The whole faces are read as they lay
here before the first cut:

    uv run --with 'fonttools[woff]==4.55.3' python -I cut.py
"""
import io
import math
import subprocess
import sys
from pathlib import Path

from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont

HERE = Path(__file__).resolve().parent
WHOLE = "440094f81d"
SIGNS = sorted({ord(c) for c in (HERE / "signs.txt").read_text(encoding="utf-8") if c != "\n"} | set(range(0x20, 0x7F)))
FACES = {
    "serif": ("averia-serif-libre-latin-400-normal", "Hold Fast Serif", "Regular", 0.075),
    "serif-italic": ("averia-serif-libre-latin-400-italic", "Hold Fast Serif", "Italic", 0.075),
    "serif-bold": ("averia-serif-libre-latin-700-normal", "Hold Fast Serif", "Bold", 0.13),
    "sans": ("averia-sans-libre-latin-400-normal", "Hold Fast Sans", "Regular", 0.09),
    "sans-bold": ("averia-sans-libre-latin-700-normal", "Hold Fast Sans", "Bold", 0.14),
    "hard": ("bodoni-moda-latin-600-normal", "Hold Fast Hard", "Regular", 0.09),
}


def box(font, sign):
    glyphs = font.getGlyphSet()
    pen = BoundsPen(glyphs)
    glyphs[font.getBestCmap()[ord(sign)]].draw(pen)
    return pen.bounds


def line(pen, a, b, thick):
    """A stroke from a to b with round ends, as soft as the letters beside it."""
    way, r = math.atan2(b[1] - a[1], b[0] - a[0]), thick / 2
    ring = [(x + r * math.cos(way + turn + math.pi * i / 6), y + r * math.sin(way + turn + math.pi * i / 6)) for (x, y), turn in ((b, -math.pi / 2), (a, math.pi / 2)) for i in range(7)]
    ring = [(round(x), round(y)) for x, y in reversed(ring)]
    pen.moveTo(ring[0])
    for p in ring[1:]:
        pen.lineTo(p)
    pen.closePath()


def draw(font, thick):
    """The signs the family has not, as high as its capitals."""
    cap = box(font, "H")[3]
    mid, t, r = cap / 2, thick * cap / 0.7, cap * 0.3

    def sign(char, strokes, wide=None):
        if ord(char) in font.getBestCmap():
            return
        pen, name = TTGlyphPen(None), f"own{ord(char):04X}"
        for a, b in strokes:
            line(pen, a, b, t)
        glyph = pen.glyph()
        font.setGlyphOrder([*font.getGlyphOrder(), name])
        font["glyf"][name] = glyph
        if strokes:
            glyph.recalcBounds(font["glyf"])
            wide = glyph.xMax - glyph.xMin + round(0.16 * cap)
            glyph.coordinates.translate((round((wide - glyph.xMax - glyph.xMin) / 2), 0))
            glyph.recalcBounds(font["glyf"])
        font["hmtx"][name] = (wide, getattr(glyph, "xMin", 0))
        for table in font["cmap"].tables:
            if table.isUnicode():
                table.cmap[ord(char)] = name

    far = 1.08 * cap
    sign("→", [((0, mid), (far, mid)), ((far - r, mid + r), (far, mid)), ((far - r, mid - r), (far, mid))])
    sign("✕", [((0, 0.06 * cap), (0.88 * cap, 0.94 * cap)), ((0, 0.94 * cap), (0.88 * cap, 0.06 * cap))])
    sign("≡", [((0, mid + k * cap * 0.34), (0.86 * cap, mid + k * cap * 0.34)) for k in (-1, 0, 1)])
    sign("▸", [((0, mid - r), (0, mid + r)), ((0, mid + r), (1.6 * r, mid)), ((1.6 * r, mid), (0, mid - r)), *(((k * r, mid - (0.94 - 0.6 * k) * r), (k * r, mid + (0.94 - 0.6 * k) * r)) for k in (0.2, 0.4, 0.6, 0.8, 1, 1.2, 1.4))])
    # A square whose four lines go on past its corners, each two of them joined there by three quarters of a ring.
    half, q = cap * 0.17, cap * 0.15
    loops = [[(sx * (half + q + q * math.cos(w)), mid + sy * (half + q + q * math.sin(w))) for w in (math.pi - i * 1.5 * math.pi / 9 for i in range(10))] for sx in (1, -1) for sy in (1, -1)]
    whole, t = t, t * 0.62
    sign("⌘", [(a, b) for loop in loops for a, b in zip(loop, loop[1:])] + [((x, mid - half - q), (x, mid + half + q)) for x in (-half, half)] + [((-half - q, mid + y), (half + q, mid + y)) for y in (-half, half)])
    t = whole
    # What holds two words together, and where one may be broken, have no width and nothing to see.
    sign("\u2060", [], 0)
    sign("\u00ad", [], 0)


def cut(name, source, family, style, thick):
    path = f"{HERE.relative_to(Path(git('rev-parse', '--show-toplevel').decode().strip()))}/{source}.woff2"
    font = TTFont(io.BytesIO(git("show", f"{WHOLE}:{path}")), recalcTimestamp=False)
    draw(font, thick)
    missing = [chr(c) for c in SIGNS if c not in font.getBestCmap()]
    if missing:
        sys.exit(f"{source} has not: {' '.join(missing)}. Draw it (`draw`) or take it out of signs.txt.")
    subset = Subsetter(Options(hinting=False, layout_features=["kern", "liga", "tnum"], name_IDs=[0, 1, 2, 13, 14], notdef_outline=True, legacy_kern=True, drop_tables=["FFTM"]))
    subset.populate(unicodes=SIGNS)
    subset.subset(font)
    for record in font["name"].names:
        if record.nameID in (1, 2):
            record.string = family if record.nameID == 1 else style
    font.flavor = "woff2"
    font.save(HERE / f"{name}.woff2")
    print(f"{name}: {len(SIGNS)} signs, {(HERE / f'{name}.woff2').stat().st_size} bytes")


def git(*what):
    return subprocess.run(["git", "-C", str(HERE), *what], check=True, capture_output=True).stdout


if __name__ == "__main__":
    for name, how in FACES.items():
        cut(name, *how)
