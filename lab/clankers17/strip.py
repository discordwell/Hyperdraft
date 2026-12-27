"""strip.py <film dir> <out.jpg> <ms,ms,...> [cols] [width]: the pictures nearest to those times after the last mark."""
import json, sys
from PIL import Image, ImageDraw
d, out, ms = sys.argv[1], sys.argv[2], [int(x) for x in sys.argv[3].split(',')]; cols = int(sys.argv[4]) if len(sys.argv) > 4 else 2; w2 = int(sys.argv[5]) if len(sys.argv) > 5 else 800
F = json.load(open(f'{d}/film.json')); m = F['marks'][-1]['ms'] if len(sys.argv) < 7 else F['marks'][int(sys.argv[6])]['ms']; ims = []
for w in ms:
    t, f = min(F['frames'], key=lambda x: abs(x[0] - m - w)); ims.append((t - m, Image.open(f'{d}/{f}')))
w, h = ims[0][1].size; h2 = int(h * w2 / w); S = Image.new('RGB', (w2 * cols, h2 * -(-len(ims) // cols))); D = ImageDraw.Draw(S)
for i, (t, im) in enumerate(ims): S.paste(im.resize((w2, h2)), ((i % cols) * w2, (i // cols) * h2)); D.text(((i % cols) * w2 + 4, (i // cols) * h2 + 2), str(t), fill='red')
S.save(out, quality=84); print([x[0] for x in ims], [(s['ms'] - m, s['name'], s['gain']) for s in F['sounds'] if s['ms'] > m - 100])
