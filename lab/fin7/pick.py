"""pick.py <film dir> <out.jpg> <cols> <width> <ms,ms,...> [x0,y0,x1,y1]: the pictures at these moments of the film, side by side."""
import json, sys
from PIL import Image, ImageDraw
d, out, cols, w, times = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), [float(v) for v in sys.argv[5].split(',')]
box = [float(v) for v in sys.argv[6].split(',')] if len(sys.argv) > 6 else [0, 0, 1, 1]
f = json.load(open(d + '/film.json')); ims = []
for t in times:
    at, p = max((x for x in f['frames'] if x[0] <= t), default=f['frames'][0], key=lambda x: x[0])
    im = Image.open(f'{d}/{p}').convert('RGB'); im = im.crop((int(box[0]*im.width), int(box[1]*im.height), int(box[2]*im.width), int(box[3]*im.height)))
    ims.append((at, im.resize((w, round(im.height * w / im.width)))))
h = ims[0][1].height + 16; S = Image.new('RGB', (cols * (w + 6), -(-len(ims) // cols) * h), 'white'); D = ImageDraw.Draw(S)
for k, (t, im) in enumerate(ims):
    x, y = k % cols * (w + 6), k // cols * h; S.paste(im, (x, y)); D.text((x + 2, y + h - 14), f'{t:.0f} ms', fill='#b00020')
S.save(out, quality=85)
