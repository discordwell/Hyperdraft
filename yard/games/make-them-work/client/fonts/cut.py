# The game's narrow letters, cut from Archivo Narrow (SIL Open Font License, ArchivoNarrow-OFL.txt beside this file):
#
#   python3 cut.py ArchivoNarrow[wght].ttf     (github.com/google/fonts, ofl/archivonarrow, as of 297d52b66c8ea55c95f8c0c09ff6c535fdb0dc76; needs fonttools and brotli)
#   sha256 of that file: adbe027f625c8393ae0f6e174e32e233dda485bc3eda5153ce428275394ef97f
#
# The page had named Arial Narrow, which a Mac has and a phone has not: there its lines were 22 % wider and stuck out (30 December 2026). Archivo Narrow has the widths of Arial
# Narrow, letter for letter, in both weights. How high a line stands is Arial Narrow's too, written into the file: Safari does not hear of it from the page.
import os, sys
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

HERE = os.path.dirname(os.path.abspath(__file__))
SIGNS = set(range(0x20, 0x7F)) | {ord(c) for c in "\u00a0\u00ad·±×éèàçñöü–—‑‘’“”…‹›←→↑↓↔−≤≥≡€£"}
ABOVE, UNDER = 0.9355, 0.2119

for weight in (400, 700):
    font = instancer.instantiateVariableFont(TTFont(sys.argv[1]), {"wght": weight})
    options = subset.Options()
    options.flavor, options.layout_features, options.hinting = "woff2", ["kern", "liga", "ccmp", "mark"], False
    cut = subset.Subsetter(options)
    cut.populate(unicodes=SIGNS & set(font.getBestCmap()))
    cut.subset(font)
    em, line, os2 = font["head"].unitsPerEm, font["hhea"], font["OS/2"]
    line.ascent = os2.sTypoAscender = os2.usWinAscent = round(ABOVE * em)
    line.descent = os2.sTypoDescender = -round(UNDER * em)
    os2.usWinDescent, line.lineGap, os2.sTypoLineGap = round(UNDER * em), 0, 0
    font.flavor = "woff2"
    font.save(os.path.join(HERE, f"narrow-{weight}.woff2"))
