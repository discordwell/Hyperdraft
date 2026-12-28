"""sheet.py OUT WIDTH PICTURE...: several pictures under each other, two a row."""
import sys
from PIL import Image
out, w, *files = sys.argv[1:]
w = int(w); ims = [Image.open(f).convert("RGB") for f in files]
ims = [i.resize((w, round(i.height * w / i.width))) for i in ims]
rows = [ims[i:i + 2] for i in range(0, len(ims), 2)]
sheet = Image.new("RGB", (w * min(2, len(ims)) + 10, sum(max(i.height for i in r) + 10 for r in rows)), "black")
y = 0
for r in rows:
    for k, i in enumerate(r): sheet.paste(i, (k * (w + 10), y))
    y += max(i.height for i in r) + 10
sheet.save(out, quality=88)
