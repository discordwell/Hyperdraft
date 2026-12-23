"""crop.py <shots dir> <mark no> <from ms> <to ms> <x0,y0,x1,y1 as fractions> <out.jpg> [cols] [every]: a part of the pictures, larger."""
import json, sys
from PIL import Image, ImageDraw
d, act, a, b, box, out = sys.argv[1], int(sys.argv[2]), float(sys.argv[3]), float(sys.argv[4]), [float(v) for v in sys.argv[5].split(',')], sys.argv[6]
cols = int(sys.argv[7]) if len(sys.argv) > 7 else 5
every = float(sys.argv[8]) if len(sys.argv) > 8 else 0
f = json.load(open(d + '/film.json')); m = f['marks'][act]['ms']
picks, last = [], -1e9
for t, p in f['frames']:
    if a <= t - m <= b and t - last >= every: picks.append((t - m, p)); last = t
w = 1700 // cols; ims = []
for t, p in picks[:cols * 6]:
    im = Image.open(f'{d}/{p}').convert('RGB'); im = im.crop((int(box[0] * im.width), int(box[1] * im.height), int(box[2] * im.width), int(box[3] * im.height)))
    ims.append((t, im.resize((w - 4, round(im.height * (w - 4) / im.width)))))
h = ims[0][1].height + 18; S = Image.new('RGB', (cols * w, -(-len(ims) // cols) * h), 'white'); D = ImageDraw.Draw(S)
for k, (t, im) in enumerate(ims):
    x, y = k % cols * w, k // cols * h; S.paste(im, (x, y)); 
    D.text((x + 2, y + h - 15), f'{t:.0f}  ' + ' '.join(s['name'] for s in f['sounds'] if t <= s['ms'] - m < (ims[k + 1][0] if k + 1 < len(ims) else t + 60)), fill='#b00020')
S.save(out, quality=82)
