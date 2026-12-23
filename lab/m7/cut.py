"""cut.py <film dir> <mark> t0 t1 every cols width out [crop parts] : pictures of a film from t0 to t1 ms after a mark"""
import sys, json
from PIL import Image, ImageDraw
d, mark, t0, t1, ev, cols, w, out = sys.argv[1], sys.argv[2], *map(int, sys.argv[3:8]), sys.argv[8]
F = json.load(open(d + '/film.json')); m0 = next(m['ms'] for m in F['marks'] if m['say'] == mark); crop = [float(x) for x in sys.argv[9].split(',')] if len(sys.argv) > 9 else None
got, last = [], -1e9
for t, f in F['frames']:
    t -= m0
    if t0 <= t <= t1 and t - last >= ev: got.append((t, f)); last = t
ims = []
for t, f in got:
    im = Image.open(f'{d}/{f}').convert('RGB')
    if crop: im = im.crop([int(c * s) for c, s in zip(crop, (im.width, im.height) * 2)])
    im = im.resize((w, round(im.height * w / im.width))); q = ImageDraw.Draw(im); q.rectangle((0, 0, 44, 14), fill='black'); q.text((3, 2), f'{t:.0f}', fill='yellow'); ims.append(im)
h = ims[0].height; rows = -(-len(ims) // cols); S = Image.new('RGB', (cols * (w + 4), rows * (h + 4)), 'white')
for i, im in enumerate(ims): S.paste(im, (i % cols * (w + 4), i // cols * (h + 4)))
S.save(out, quality=82); print(S.size, len(ims))
snd = [f"{s['ms'] - m0}:{s['name']}({s['gain']})" for s in F['sounds'] if t0 <= s['ms'] - m0 <= t1]; print(' '.join(snd)[:1500])
