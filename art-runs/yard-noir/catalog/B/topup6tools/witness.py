#!/usr/bin/env python3
"""witness.py RAW OUT_DIR: set "A. Sloane" in every row's witness column of panel.a1.pages, as the client will, in a
pencil-grey hand face, and save the frame at the two sizes the client plays a panel (min(1100 px, 80% of the window):
820 px at a 1024 window, 1100 px at 1440), to judge whether the name reads.

Rows and ruled lines were measured on the a1.pages repaint (t6a) on a 2x grid crop (looks/topup6/measure/pages_grid.png)
and by the rows' darkness profile."""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

raw, out = Path(sys.argv[1]), Path(sys.argv[2])
LEFT_ROWS = [65, 106, 142, 179, 220, 261, 300, 349, 394, 439, 481, 525, 568, 607, 649, 687, 730]
RIGHT_ROWS = [110, 144, 181, 220, 256, 293, 327, 365]
left_x = lambda y: 710 - 60 * (y - 45) / 730  # the left page's ruled line leans with the page
right_x = lambda y: 1170 - 10 * (y - 55) / 305
im = Image.open(raw).convert("RGBA")
layer = Image.new("RGBA", im.size, (0, 0, 0, 0))
d = ImageDraw.Draw(layer)
font = ImageFont.truetype("/System/Library/Fonts/Supplemental/Bradley Hand Bold.ttf", 27)
for rows, x_of in ((LEFT_ROWS, left_x), (RIGHT_ROWS, right_x)):
    for y in rows:
        d.text((x_of(y) + 16, y - 20), "A. Sloane", font=font, fill=(96, 92, 92, 205))
im.alpha_composite(layer)
out.mkdir(parents=True, exist_ok=True)
for w in (820, 1100):
    im.convert("RGB").resize((w, round(im.height * w / im.width)), Image.LANCZOS).save(out / f"a1_pages_witness_{w}.png")
    print(out / f"a1_pages_witness_{w}.png")
