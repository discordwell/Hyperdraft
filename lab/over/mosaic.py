import sys
from PIL import Image, ImageDraw
out, cols, w, *files = sys.argv[1:]; cols, w = int(cols), int(w)
import os
files = [f for f in files if os.path.exists(f'~/lab/over/shots/{f}.png')]
ims = [Image.open(f'~/lab/over/shots/{f}.png').convert('RGB') for f in files]
import os
files = [f for f in files if os.path.exists(f'~/lab/over/shots/{f}.png')]
ims = [i.resize((w, round(i.height * w / i.width)), Image.LANCZOS) for i in ims]
rows = [ims[i:i + cols] for i in range(0, len(ims), cols)]; hs = [max(i.height for i in r) + 16 for r in rows]
s = Image.new('RGB', (cols * (w + 6), sum(hs)), 'white'); d = ImageDraw.Draw(s); y = 0; k = 0
for r, h in zip(rows, hs):
    for c, i in enumerate(r):
        d.text((c * (w + 6) + 3, y + 2), files[k], fill='red'); s.paste(i, (c * (w + 6), y + 14)); k += 1
    y += h
s.save(f'~/lab/over/{out}.jpg', quality=82)
