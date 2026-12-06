"""Composite RGBA images side by side over a mid grey for review."""
import sys
from PIL import Image
out = sys.argv[1]; srcs = sys.argv[2:]
ims = []
for s in srcs:
    im = Image.open(s).convert("RGBA")
    bg = Image.new("RGBA", im.size, (128, 128, 128, 255))
    bg.alpha_composite(im)
    h = 900; w = round(im.width * h / im.height)
    ims.append(bg.convert("RGB").resize((w, h), Image.LANCZOS))
W = sum(i.width for i in ims) + 10 * (len(ims) - 1)
sheet = Image.new("RGB", (W, 900), (40, 40, 40))
x = 0
for i in ims:
    sheet.paste(i, (x, 0)); x += i.width + 10
sheet.save(out)
