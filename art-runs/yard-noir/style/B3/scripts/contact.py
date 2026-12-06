"""Tile images into one contact sheet with a label under each.

usage: python3 -I contact.py <out.png> <cell_height> <cols> <image> [<image> ...]
"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

out, ch, cols, paths = Path(sys.argv[1]), int(sys.argv[2]), int(sys.argv[3]), [Path(p) for p in sys.argv[4:]]
ims = []
for p in paths:
    im = Image.open(p)
    im = im.convert('RGBA')
    bg = Image.new('RGBA', im.size, (128, 128, 128, 255))
    bg.alpha_composite(im)
    im = bg.convert('RGB')
    ims.append((p.stem, im.resize((round(im.width * ch / im.height), ch), Image.LANCZOS)))
cw = max(i.width for _, i in ims)
rows = (len(ims) + cols - 1) // cols
sheet = Image.new('RGB', (cols * (cw + 8) + 8, rows * (ch + 30) + 8), (40, 40, 40))
d = ImageDraw.Draw(sheet)
f = ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf', 16)
for k, (name, im) in enumerate(ims):
    x, y = 8 + (k % cols) * (cw + 8), 8 + (k // cols) * (ch + 30)
    sheet.paste(im, (x + (cw - im.width) // 2, y))
    d.text((x, y + ch + 4), name, fill=(230, 230, 230), font=f)
out.parent.mkdir(parents=True, exist_ok=True)
sheet.save(out)
print(out, sheet.size)
