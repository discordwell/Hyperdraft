#!/usr/bin/env python3
"""The painted piano (a sheet of its own, on one flat ground) made as low as the board needs it: art/grand.webp and art/grand.leg.webp.

  python3 games/put-it-down/art/grand.py SHEET.png

The board's piano is long and its body is only THICK high (fight/moves.ts), so the high black front over the keys is left out, and of a leg
only its foot stays. What is left is as it was painted; nothing is squeezed. Its lines are read off the painting of 1656 by 470.
"""
import subprocess, sys, tempfile
from pathlib import Path

from PIL import Image

HERE = Path(__file__).resolve().parent
TOOL = HERE.parents[2] / "tools/art/codex_image.py"
# The lid with its rim, the ledge over the keys, the keys with the ledge under them, the foot of the front.
PARTS = ((0, 76), (150, 164), (164, 227), (250, 266))
LEG = (386, 470)

with tempfile.TemporaryDirectory() as tmp:
    subprocess.run([sys.executable, str(TOOL), "matte", sys.argv[1], f"{tmp}/cut.png", "--key", "auto"], check=True, stdout=subprocess.DEVNULL)
    im = Image.open(f"{tmp}/cut.png").convert("RGBA")
im = im.crop(im.getbbox())
out = Image.new("RGBA", (im.width, sum(b - a for a, b in PARTS)))
y = 0
for a, b in PARTS:
    out.paste(im.crop((0, a, im.width, b)), (0, y))
    y += b - a
out.save(HERE / "grand.webp", quality=90, method=6)
leg = im.crop((60, LEG[0], 180, LEG[1]))
leg.crop(leg.getbbox()).save(HERE / "grand.leg.webp", quality=90, method=6)
print("grand", out.size, "leg", leg.crop(leg.getbbox()).size)
