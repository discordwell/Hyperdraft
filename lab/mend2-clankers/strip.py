"""strip.py <dir> <out.jpg> <from ms> <to ms> <cols> <width> [x0 y0 x1 y1 of the picture, in parts]"""
import sys, os
from PIL import Image, ImageDraw
d, out, a, b, cols, w = sys.argv[1], sys.argv[2], *map(int, sys.argv[3:7]); box = [float(x) for x in sys.argv[7:11]] or [0, 0, 1, 1]
fs = [f for f in sorted(os.listdir(d)) if a <= int(f[:5]) <= b]; ims = []
for f in fs:
    im = Image.open(f'{d}/{f}'); W, H = im.size; im = im.crop((int(box[0]*W), int(box[1]*H), int(box[2]*W), int(box[3]*H))); im = im.resize((w, round(im.height * w / im.width))); ImageDraw.Draw(im).text((6, 4), f[:5].lstrip('0') or '0', fill='red'); ims.append(im)
h = ims[0].height; S = Image.new('RGB', (cols * (w + 4), -(-len(ims) // cols) * (h + 4)), 'white')
for i, im in enumerate(ims): S.paste(im, ((i % cols) * (w + 4), i // cols * (h + 4)))
S.save(out, quality=82); print(len(ims), S.size)
