"""pick13.py <film dir> <out.jpg> <cols> <t>...   the frames nearest to those times, large"""
import json, sys
from PIL import Image, ImageDraw
d, out, cols = sys.argv[1], sys.argv[2], int(sys.argv[3]); fs = json.load(open(f'{d}/film.json'))['frames']
got = [min(fs, key=lambda x: abs(x[0] - float(t))) for t in sys.argv[4:]]
ims = [Image.open(f'{d}/{f}').convert('RGB') for _, f in got]; w, h = ims[0].size
O = Image.new('RGB', (w * cols, h * -(-len(ims) // cols)))
for i, im in enumerate(ims): O.paste(im, (i % cols * w, i // cols * h)); ImageDraw.Draw(O).text((i % cols * w + 6, i // cols * h + 24), f'{got[i][0]} ms', fill='red')
O.save(out, quality=85); print(out, O.size, [t for t, _ in got])
