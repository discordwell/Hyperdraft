"""fr.py <film dir> t0 t1 every cols width out [x0,y0,x1,y1 as parts] : pictures of a film between two times (ms after the first mark)"""
import sys, json
from PIL import Image, ImageDraw
d, t0, t1, ev, cols, w, out = sys.argv[1], *map(int, sys.argv[2:7]), sys.argv[7]
F = json.load(open(d + '/film.json')); m0 = next((m['ms'] for m in F['marks'] if ' ' not in m['say']), F['marks'][0]['ms']); crop = [float(x) for x in sys.argv[8].split(',')] if len(sys.argv) > 8 else None
got, last = [], -1e9
for t, f in F['frames']:
    t -= m0
    if t0 <= t <= t1 and t - last >= ev: got.append((t, f)); last = t
ims = []
for t, f in got:
    im = Image.open(f'{d}/{f}').convert('RGB')
    if crop: im = im.crop([int(c * s) for c, s in zip(crop, (im.width, im.height) * 2)])
    im = im.resize((w, round(im.height * w / im.width))); ImageDraw.Draw(im).text((3, 3), f'{t:.0f}', fill='yellow'); ims.append(im)
h = ims[0].height; rows = -(-len(ims) // cols); S = Image.new('RGB', (cols * (w + 4), rows * (h + 4)), 'white')
for i, im in enumerate(ims): S.paste(im, (i % cols * (w + 4), i // cols * (h + 4)))
S.save(out, quality=80); print(S.size, len(ims))
