#!/usr/bin/env python3
"""Cuts the page's typefaces to the letters its words are written in (src/shared/ui/faces/): a new player waits for them
before the first fight, whose words are measured in them. What else a face has stays in its whole file, which the browser
asks for only when a page uses one of those letters (faces.css, written here too).

    python3 -m venv <folder> && <folder>/bin/pip install fonttools==4.55.3 brotli==1.1.0
    <folder>/bin/python packages/client/tools/faces.py

Again only when a face or its version changes. The licence (OFL) keeps a face's own name from an altered copy, so the cut
files are called by another inside; the page's CSS calls each family what it always has.
"""
import re
from pathlib import Path

from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont

HERE = Path(__file__).resolve().parent.parent
OUT = HERE / "src/shared/ui/faces"
# Everything typed on a keyboard, and the signs the game's sentences use.
LETTERS = "U+0020-007E,U+00A0,U+00A7,U+00AB,U+00B1,U+00B7,U+00BB,U+00D7,U+00E9,U+2013,U+2014,U+2018,U+2019,U+201C,U+201D,U+2026,U+2039,U+203A,U+2212"
FACES = [("league-gothic", "400", "normal"), ("source-serif-4", "400", "normal"), ("source-serif-4", "400", "italic"), ("source-serif-4", "600", "normal"), ("courier-prime", "400", "normal")]


def codes(ranges: str) -> set[int]:
    out: set[int] = set()
    for r in ranges.split(","):
        a, _, b = r.strip()[2:].partition("-")
        out |= set(range(int(a, 16), int(b or a, 16) + 1))
    return out


def ranges(of: set[int]) -> str:
    runs: list[list[int]] = []
    for c in sorted(of):
        if runs and runs[-1][1] == c - 1:
            runs[-1][1] = c
        else:
            runs.append([c, c])
    return ",".join(f"U+{a:04X}" if a == b else f"U+{a:04X}-{b:04X}" for a, b in runs)


css = ["/* The page's typefaces, each in two files: the letters its words are written in, and the rest. Written by tools/faces.py. */"]
for name, weight, style in FACES:
    stem = f"{name}-latin-{weight}-{style}"
    whole = HERE / f"node_modules/@fontsource/{name}/files/{stem}.woff2"
    sheet = (HERE / f"node_modules/@fontsource/{name}/{weight}{'' if style == 'normal' else '-italic'}.css").read_text()
    rule = next(r for r in re.findall(r"@font-face \{(.*?)\}", sheet, re.S) if f"{stem}.woff2" in r)
    family = re.search(r"font-family: '([^']+)'", rule).group(1)
    has = codes(re.search(r"unicode-range: ([^;]+);", rule).group(1))
    font = TTFont(whole)
    cut = codes(LETTERS) & set(font.getBestCmap())
    # Courier Prime's hints are a third of it, and it sets the same without them; the others' are a few bytes that keep
    # their letters where they stood.
    options = Options(flavor="woff2", hinting=name != "courier-prime", layout_features=["*"])
    subset = Subsetter(options)
    subset.populate(unicodes=cut)
    subset.subset(font)
    for record in font["name"].names:
        if record.nameID in (1, 3, 4, 6, 16):
            record.string = f"Yard{'' if record.nameID == 6 else ' '}{''.join(w[0] for w in name.split('-')).upper()}{weight}{style[0]}"
    font.flavor = "woff2"
    file = OUT / f"{name}-{weight}-{style}.woff2"
    font.save(file)
    print(f"{file.name}: {len(cut)} letters, {whole.stat().st_size} to {file.stat().st_size} bytes")
    for src, letters in ((f"./{file.name}", ranges(cut)), (f"@fontsource/{name}/files/{stem}.woff2", ranges(has - cut))):
        css.append(f'@font-face {{ font-family: "{family}"; font-style: {style}; font-display: block; font-weight: {weight}; src: url("{src}") format("woff2"); unicode-range: {letters}; }}')
(OUT / "faces.css").write_text("\n".join(css) + "\n")
