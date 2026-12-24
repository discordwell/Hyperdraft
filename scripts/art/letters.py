"""letters.py <font.ttf> <out.json> : the outlines of a font's letters, for words that are cut from glass (Nine Fires' last page).

A letter is [how far to the next, its path]; a capital is about 100 high and stands on y = 0, down is positive. Only absolute M, L, Q, C
and Z, as `glass/draw.ts` wants them. `kern`: how much two letters move together. Needs fonttools.
"""
import json
import re
import sys

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 '’&.-:"


class Plain(SVGPathPen):
    """Without H and V, whose single numbers are no points."""

    def _lineTo(self, pt):
        self._commands.append(f"L{self._ntos(pt[0])} {self._ntos(pt[1])}")
        self._lastCommand, self._lastX, self._lastY = "L", *pt


def kerning(font):
    names = {font.getBestCmap()[ord(c)]: c for c in LETTERS if ord(c) in font.getBestCmap()}
    out = {}
    for lookup in font["GPOS"].table.LookupList.Lookup if "GPOS" in font else []:
        for sub in lookup.SubTable:
            sub = getattr(sub, "ExtSubTable", sub)
            if sub.LookupType != 2:
                continue
            for i, left in enumerate(sub.Coverage.glyphs):
                if left not in names:
                    continue
                if sub.Format == 1:
                    pairs = [(p.SecondGlyph, p.Value1) for p in sub.PairSet[i].PairValueRecord]
                else:
                    row = sub.Class1Record[sub.ClassDef1.classDefs.get(left, 0)].Class2Record
                    pairs = [(g, row[sub.ClassDef2.classDefs.get(g, 0)].Value1) for g in names]
                for right, value in pairs:
                    if right in names and value and getattr(value, "XAdvance", 0):
                        out.setdefault(names[left] + names[right], value.XAdvance)
    return out


font = TTFont(sys.argv[1])
glyphs, cmap = font.getGlyphSet(), font.getBestCmap()
k = 100 / (getattr(font["OS/2"], "sCapHeight", 0) or 700)
letters = {}
for c in LETTERS:
    if ord(c) not in cmap:
        continue
    pen = Plain(glyphs, ntos=lambda v: f"{round(v, 1):g}")
    glyphs[cmap[ord(c)]].draw(TransformPen(pen, (k, 0, 0, -k, 0, 0)))
    letters[c] = [round(glyphs[cmap[ord(c)]].width * k, 1), re.sub(r",", " ", pen.getCommands())]
kern = {pair: round(v * k, 1) for pair, v in kerning(font).items() if abs(v * k) >= 1}
json.dump({"letters": letters, "kern": kern}, open(sys.argv[2], "w"), ensure_ascii=False, separators=(",", ":"))
print(len(letters), "letters,", len(kern), "pairs")
