#!/usr/bin/env python3
"""bands.py OUT_DIR: set the words the client sets on the two intro papers, in the painted blanks measured on the finals
(looks/topup6/measure/*_grid.png), and save each frame at the client's panel widths (820 and 1100 px) to judge whether
the words fit and read. Printed words in a typewriter face, hands in a hand face (story-v3 art-list.md section 3):
on the carbon the X and the names in carbon violet; on the stove's original the X in black ink.

Boxes, as shares of the 1672 x 941 picture (x, y, w, h):
  desk  the carbon's middle third, between its two folds: (0.389, 0.616, 0.254, 0.128)
  stove the form's clean middle, below the pen and between the hands' shadows: (0.431, 0.515, 0.173, 0.223)"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

RUNS = Path(__file__).resolve().parents[3]
out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
TYPE = "/System/Library/Fonts/Supplemental/Courier New Bold.ttf"
HAND = "/System/Library/Fonts/Supplemental/Bradley Hand Bold.ttf"
VIOLET, INK, PRINT = (86, 58, 120, 230), (24, 22, 30, 240), (70, 62, 70, 230)
BOXES = {"panel.intro.desk": (0.389, 0.616, 0.254, 0.128), "panel.intro.stove": (0.431, 0.515, 0.173, 0.223)}


def frame(name):
    im = Image.open(RUNS / "final" / "B" / f"{name}.webp").convert("RGBA")
    W, H = im.size
    x, y, w, h = (round(v * s) for v, s in zip(BOXES[name], (W, H, W, H)))
    layer = Image.new("RGBA", im.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    if name == "panel.intro.desk":
        t, hd = ImageFont.truetype(TYPE, 26), ImageFont.truetype(HAND, 30)
        d.text((x + 14, y + 12), "IDA PRUITT,", font=hd, fill=VIOLET)
        d.text((x + 200, y + 16), "HER", font=t, fill=PRINT)
        d.text((x + 262, y + 8), "X", font=ImageFont.truetype(HAND, 40), fill=VIOLET)
        d.text((x + 300, y + 16), "MARK", font=t, fill=PRINT)
        d.text((x + 14, y + 66), "WITNESS", font=t, fill=PRINT)
        d.text((x + 140, y + 60), "A. Sloane, 4th Pct.", font=hd, fill=VIOLET)
    else:
        d.text((x + 100, y + 20), "X", font=ImageFont.truetype(HAND, 78), fill=INK)
        d.line([(x + 30, y + 130), (x + w - 30, y + 130)], fill=PRINT, width=2)
        d.text((x + 85, y + 138), "WITNESS", font=ImageFont.truetype(TYPE, 26), fill=PRINT)
    im.alpha_composite(layer)
    for wd in (820, 1100):
        im.convert("RGB").resize((wd, round(H * wd / W)), Image.LANCZOS).save(out / f"{name}_words_{wd}.png")


for n in BOXES:
    frame(n)
print("done")
