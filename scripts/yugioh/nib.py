"""Makes the numerals and capitals of the Yu-Gi-Oh! board, `frontend/src/table/games/yugioh/nib.woff2`.

Each sign is one or more strokes of a broad nib held at one angle, the way a letter is painted on stone before it is cut.
Run it after changing a stroke:  pip install fonttools brotli skia-pathops; python scripts/yugioh/nib.py
"""
from __future__ import annotations

import math
import re
from pathlib import Path

from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.cu2quPen import Cu2QuPen
import pathops

OUT = Path(__file__).resolve().parents[2] / "frontend/src/table/games/yugioh/nib.woff2"
EM, CAP, GAP = 1000, 740, 0.115  # units; the height of a capital; the space after a sign, in cap heights
FAT, THIN, LEAN = 0.21, 0.09, -0.42  # the nib: its length and width in cap heights, and how it is held

# width, then strokes; a sign is 1 high, 0 at its top. SVG path letters M, L and C.
SIGNS: dict[str, tuple] = {
    "0": (.66, "M.33,.06 C.13,.06 .07,.3 .07,.5 C.07,.7 .13,.94 .33,.94 C.53,.94 .59,.7 .59,.5 C.59,.3 .53,.06 .33,.06"),
    "1": (.46, "M.07,.22 C.16,.18 .23,.13 .27,.06 L.27,.94", "M.1,.94 L.44,.94"),
    "2": (.64, "M.09,.25 C.11,.1 .21,.05 .32,.05 C.46,.05 .55,.14 .55,.27 C.55,.5 .3,.66 .08,.93 L.6,.93"),
    "3": (.64, "M.1,.13 C.17,.07 .24,.05 .32,.05 C.45,.05 .53,.13 .53,.25 C.53,.38 .42,.46 .26,.46 C.46,.46 .58,.55 .58,.7 C.58,.86 .46,.95 .3,.95 C.2,.95 .12,.92 .05,.85"),
    "4": (.68, "M.45,.95 L.45,.06 L.05,.67 L.65,.67"),
    "5": (.63, "M.55,.06 L.18,.06 L.14,.45 C.2,.4 .27,.38 .33,.38 C.48,.38 .58,.49 .58,.65 C.58,.84 .46,.95 .3,.95 C.2,.95 .12,.92 .05,.85"),
    "6": (.66, "M.52,.07 C.26,.13 .07,.38 .07,.65 C.07,.84 .18,.95 .33,.95 C.48,.95 .59,.84 .59,.67 C.59,.5 .49,.4 .35,.4 C.22,.4 .11,.49 .08,.62"),
    "7": (.6, "M.05,.07 L.56,.07 C.4,.34 .28,.62 .24,.95"),
    "8": (.66, "M.33,.47 C.17,.42 .11,.34 .11,.25 C.11,.12 .2,.05 .33,.05 C.46,.05 .55,.12 .55,.25 C.55,.34 .49,.42 .33,.47 C.14,.53 .06,.62 .06,.73 C.06,.87 .17,.95 .33,.95 C.49,.95 .6,.87 .6,.73 C.6,.62 .52,.53 .33,.47"),
    "9": (.66, "M.14,.93 C.4,.87 .59,.62 .59,.35 C.59,.16 .48,.05 .33,.05 C.18,.05 .07,.16 .07,.33 C.07,.5 .17,.6 .31,.6 C.44,.6 .55,.51 .58,.38"),
    "-": (.5, "M.06,.52 L.44,.52"), "+": (.6, "M.06,.52 L.54,.52", "M.3,.28 L.3,.78"), "×": (.5, "M.08,.36 L.42,.72", "M.42,.36 L.08,.72"),
    "?": (.56, "M.08,.2 C.12,.09 .19,.05 .28,.05 C.41,.05 .49,.13 .49,.25 C.49,.42 .27,.44 .27,.66", "M.27,.93 L.275,.93"),
    "!": (.26, "M.14,.05 L.12,.66", "M.12,.93 L.125,.93"), ".": (.22, "M.1,.93 L.105,.93"), ",": (.24, "M.12,.9 L.08,1.06"),
    "'": (.22, "M.12,.04 L.09,.24"), "/": (.5, "M.42,.02 L.08,1.0"),
    "A": (.74, "M.05,.95 L.37,.05 L.69,.95", "M.17,.64 L.57,.64"),
    "B": (.66, "M.13,.05 L.13,.95", "M.06,.06 L.27,.06 C.42,.06 .5,.14 .5,.25 C.5,.38 .42,.46 .27,.46 C.48,.46 .58,.55 .58,.7 C.58,.86 .46,.94 .27,.94 L.06,.94", "M.13,.46 L.27,.46"),
    "C": (.7, "M.62,.2 C.56,.1 .48,.05 .38,.05 C.17,.05 .07,.26 .07,.5 C.07,.74 .18,.95 .4,.95 C.5,.95 .58,.9 .64,.81"),
    "D": (.72, "M.13,.05 L.13,.95", "M.05,.06 L.28,.06 C.52,.06 .65,.24 .65,.5 C.65,.76 .52,.94 .28,.94 L.05,.94"),
    "E": (.56, "M.13,.05 L.13,.95", "M.06,.06 L.5,.06", "M.13,.48 L.43,.48", "M.06,.94 L.52,.94"),
    "F": (.54, "M.13,.05 L.13,.95", "M.06,.06 L.5,.06", "M.13,.48 L.43,.48"),
    "G": (.76, "M.63,.2 C.57,.1 .49,.05 .39,.05 C.17,.05 .07,.26 .07,.5 C.07,.74 .18,.95 .4,.95 C.52,.95 .61,.9 .66,.84 L.66,.55 L.45,.55"),
    "H": (.76, "M.13,.05 L.13,.95", "M.63,.05 L.63,.95", "M.13,.49 L.63,.49"), "I": (.28, "M.14,.05 L.14,.95"),
    "J": (.46, "M.33,.05 L.33,.7 C.33,.87 .25,.95 .12,.95 C.08,.95 .05,.94 .02,.92"),
    "K": (.66, "M.13,.05 L.13,.95", "M.56,.05 L.15,.52 L.6,.95"), "L": (.54, "M.13,.05 L.13,.94 L.51,.94"),
    "M": (.92, "M.1,.95 L.17,.05 L.46,.72 L.75,.05 L.82,.95"), "N": (.78, "M.12,.95 L.12,.05 L.66,.95 L.66,.05"),
    "O": (.82, "M.41,.05 C.18,.05 .07,.26 .07,.5 C.07,.74 .18,.95 .41,.95 C.64,.95 .75,.74 .75,.5 C.75,.26 .64,.05 .41,.05"),
    "P": (.6, "M.13,.05 L.13,.95", "M.06,.06 L.27,.06 C.46,.06 .55,.15 .55,.3 C.55,.45 .45,.54 .27,.54 L.13,.54"),
    "Q": (.82, "M.41,.05 C.18,.05 .07,.26 .07,.5 C.07,.74 .18,.95 .41,.95 C.64,.95 .75,.74 .75,.5 C.75,.26 .64,.05 .41,.05", "M.47,.76 L.76,1.05"),
    "R": (.64, "M.13,.05 L.13,.95", "M.06,.06 L.27,.06 C.44,.06 .53,.14 .53,.27 C.53,.41 .43,.49 .26,.49 L.13,.49", "M.3,.49 L.6,.95"),
    "S": (.6, "M.51,.16 C.45,.08 .38,.05 .3,.05 C.18,.05 .09,.13 .09,.25 C.09,.5 .53,.44 .53,.71 C.53,.86 .43,.95 .29,.95 C.19,.95 .11,.91 .05,.83"),
    "T": (.62, "M.31,.06 L.31,.95", "M.03,.06 L.59,.06"), "U": (.74, "M.12,.05 L.12,.6 C.12,.84 .21,.95 .37,.95 C.53,.95 .62,.84 .62,.6 L.62,.05"),
    "V": (.72, "M.04,.05 L.36,.95 L.68,.05"), "W": (1.0, "M.04,.05 L.26,.95 L.5,.2 L.74,.95 L.96,.05"),
    "X": (.68, "M.07,.05 L.61,.95", "M.61,.05 L.07,.95"), "Y": (.66, "M.04,.05 L.33,.5 L.62,.05", "M.33,.5 L.33,.95"),
    "Z": (.62, "M.07,.06 L.55,.06 L.06,.94 L.58,.94"), " ": (.3,),
}
NAMES = {"-": "hyphen", "+": "plus", "×": "multiply", "?": "question", "!": "exclam", ".": "period", ",": "comma", "'": "quotesingle",
         "/": "slash", " ": "space", **{str(i): n for i, n in enumerate("zero one two three four five six seven eight nine".split())}}


def walked(d: str) -> list[tuple[float, float]]:
    """The points of a stroke, close together."""
    token = re.findall(r"[MLC]|-?[\d.]+", d)
    out, i, x, y, kind = [], 0, 0.0, 0.0, "M"
    while i < len(token):
        if token[i] in "MLC":
            kind, i = token[i], i + 1
        n = 6 if kind == "C" else 2
        p, i = [float(v) for v in token[i:i + n]], i + n
        if kind == "M":
            out.append((p[0], p[1]))
        elif kind == "L":
            out += [(x + (p[0] - x) * j / 2, y + (p[1] - y) * j / 2) for j in (1, 2)]
        else:
            for j in range(1, 13):
                t = j / 12
                s = 1 - t
                q = (s ** 3, 3 * s * s * t, 3 * s * t * t, t ** 3)
                out.append((q[0] * x + q[1] * p[0] + q[2] * p[2] + q[3] * p[4], q[0] * y + q[1] * p[1] + q[2] * p[3] + q[3] * p[5]))
        x, y = p[-2], p[-1]
    return out


def hull(points):
    points = sorted(set(points))

    def half(row):
        out = []
        for p in row:
            while len(out) > 1 and (out[-1][0] - out[-2][0]) * (p[1] - out[-2][1]) - (out[-1][1] - out[-2][1]) * (p[0] - out[-2][0]) <= 0:
                out.pop()
            out.append(p)
        return out[:-1]
    return half(points) + half(points[::-1])


def drawn(strokes) -> pathops.Path:
    c, s = math.cos(LEAN), math.sin(LEAN)
    nib = [(u * c - v * s, u * s + v * c) for u, v in ((-FAT / 2, -THIN / 2), (FAT / 2, -THIN / 2), (FAT / 2, THIN / 2), (-FAT / 2, THIN / 2))]
    parts = []
    for d in strokes:
        points = walked(d)
        for a, b in zip(points, points[1:]):
            path, pen = pathops.Path(), None
            pen = path.getPen()
            corners = hull([(q[0] + n[0], q[1] + n[1]) for q in (a, b) for n in nib])
            for j, (x, y) in enumerate(corners):
                (pen.lineTo if j else pen.moveTo)((x * CAP, (1 - y) * CAP))
            pen.closePath()
            parts.append(path)
    whole = pathops.Path()
    pathops.union(parts, whole.getPen())
    return whole


def main() -> None:
    order, glyphs, widths, cmap = [".notdef"], {".notdef": TTGlyphPen(None).glyph()}, {".notdef": (500, 0)}, {}
    for sign, (width, *strokes) in SIGNS.items():
        name = NAMES.get(sign, sign)
        pen = TTGlyphPen(None)
        if strokes:
            drawn(strokes).draw(Cu2QuPen(pen, 1.0))
        glyph = pen.glyph()
        order.append(name)
        glyphs[name] = glyph
        side = round(GAP * CAP / 2)
        widths[name] = (round(width * CAP) + 2 * side, side)
        cmap[ord(sign)] = name
        if sign.isalpha():
            cmap[ord(sign.lower())] = name
    cmap[0x2212] = "hyphen"
    font = FontBuilder(EM, isTTF=True)
    font.setupGlyphOrder(order)
    font.setupCharacterMap(cmap)
    font.setupGlyf(glyphs)
    side = round(GAP * CAP / 2)
    table = font.font["glyf"]
    for name in order[1:]:  # the strokes begin a little left of 0; the advance keeps the space between two signs
        table[name].coordinates.translate((side, 0)) if table[name].numberOfContours > 0 else None
        table[name].recalcBounds(table)
        widths[name] = (widths[name][0], getattr(table[name], "xMin", 0) or 0)
    font.setupHorizontalMetrics(widths)
    font.setupHorizontalHeader(ascent=860, descent=-140)
    font.setupNameTable({"familyName": "Nib", "styleName": "Regular"})
    font.setupOS2(sTypoAscender=860, sTypoDescender=-140, usWinAscent=900, usWinDescent=200, sCapHeight=CAP)
    font.setupPost()
    font.font.flavor = "woff2"
    OUT.parent.mkdir(parents=True, exist_ok=True)
    font.font.save(OUT)
    print(OUT, OUT.stat().st_size, "bytes")


if __name__ == "__main__":
    main()
