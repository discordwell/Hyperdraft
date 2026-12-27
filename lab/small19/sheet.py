import sys
from PIL import Image, ImageDraw
out, cols, w, *fs = sys.argv[1:]; cols, w = int(cols), int(w)
ims = []
for f in fs:
    crop = None
    if '@' in f: f, c = f.split('@'); crop = tuple(map(int, c.split(',')))
    im = Image.open(f).convert('RGB'); im = im.crop(crop) if crop else im
    ims.append((f.split('/')[-1][:-4], im.resize((w, im.height * w // im.width), Image.LANCZOS)))
h = max(i.height for _, i in ims) + 16; rows = -(-len(ims) // cols)
s = Image.new('RGB', (cols * w + (cols - 1) * 6, rows * h), (90, 90, 90)); d = ImageDraw.Draw(s)
for k, (n, i) in enumerate(ims): x, y = (k % cols) * (w + 6), (k // cols) * h; d.text((x + 2, y + 2), n, fill='white'); s.paste(i, (x, y + 15))
s.save(out)
