# strip.py <out.jpg> <dir> <from> <to> <every ms> [cols]: frames of a press (named 10000 + ms) in one picture
import sys, glob, os
from PIL import Image, ImageDraw
out, d, a, b, every = sys.argv[1], sys.argv[2], *map(int, sys.argv[3:6]); cols = int(sys.argv[6]) if len(sys.argv) > 6 else 5
fs = [(int(os.path.basename(f)[:-4]) - 10000, f) for f in sorted(glob.glob(d + '/*.jpg'))]; ims = []
for t in range(a, b, every):
    had = [f for f in fs if f[0] <= t]
    if had: ims.append((t, had[-1][0], Image.open(had[-1][1])))
w, h = ims[0][2].size; w2 = 384 if w > h else 200; h2 = h * w2 // w; rows = -(-len(ims) // cols); s = Image.new('RGB', (cols * w2, rows * h2))
for i, (t, at, im) in enumerate(ims):
    im = im.resize((w2, h2)); ImageDraw.Draw(im).rectangle((0, 0, 90, 12), fill='black'); ImageDraw.Draw(im).text((2, 0), f'{t} ({at})', fill='yellow'); s.paste(im, (i % cols * w2, i // cols * h2))
s.save(out, quality=80)
