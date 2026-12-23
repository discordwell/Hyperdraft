"""row.py out.jpg scale x0,y0,x1,y1 a.png b.png ...   crops (page px, times dpr of 2) set side by side."""
import sys
from PIL import Image
out, scale, box, *files = sys.argv[1:]; b = [float(v) for v in box.split(",")]
ims = []
for f in files:
    im = Image.open(f).convert("RGB"); x0, y0, x1, y1 = b if len(b) == 4 else (0, 0, im.width, im.height)
    im = im.crop((int(x0), int(y0), int(min(x1, im.width)), int(min(y1, im.height)))); ims.append(im.resize((int(im.width * float(scale)), int(im.height * float(scale))), Image.LANCZOS))
w = sum(i.width + 8 for i in ims); s = Image.new("RGB", (w, max(i.height for i in ims)), "white"); x = 0
for i in ims: s.paste(i, (x, 0)); x += i.width + 8
s.save(out, quality=92); print(s.size)
