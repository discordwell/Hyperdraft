"""strip.py <folder> : its frames, 12 of them, as strip.jpg with their times from the coming of the end"""
import glob, sys
from PIL import Image, ImageDraw
d = sys.argv[1]; fs = [(int(f[-9:-4]) - 10000, f) for f in sorted(glob.glob(f'{d}/frames/*.jpg'))]
want = [-1200, -700, -300, 0, 120, 250, 400, 600, 900, 1300, 2000, 3200]; got = []
for w in want:
    f = min(fs, key=lambda x: abs(x[0] - w), default=None)
    if f and f not in got: got.append(f)
ims = [(t, Image.open(f).convert('RGB')) for t, f in got]
if ims:
    w, h = ims[0][1].size; s = 560 / w if w > h else 1; w, h = round(w * s), round(h * s); n = 3 if w > h else 6; sheet = Image.new('RGB', (n * w, -(-len(ims) // n) * (h + 18)), 'white'); x = ImageDraw.Draw(sheet)
    for i, (t, im) in enumerate(ims): sheet.paste(im.resize((w, h)), (i % n * w, i // n * (h + 18))); x.text((i % n * w + 4, i // n * (h + 18) + h + 3), f'{t} ms', fill='black')
    sheet.save(f'{d}/strip.jpg', quality=85)
