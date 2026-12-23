import json, sys
from PIL import Image, ImageDraw, ImageFont
d = sys.argv[1]; o = json.load(open(f'{d}/list.json')); W = o['w']; ims = []
f = ImageFont.load_default(15)
for t, p in o['frames']:
    im = Image.open(p).convert('RGB'); im = im.resize((W, round(im.height * W / im.width)), Image.LANCZOS); ims.append((t, im))
h = ims[0][1].height + 20; c = o['cols']; rows = -(-len(ims) // c)
out = Image.new('RGB', (c * (W + 4), rows * h), 'white'); g = ImageDraw.Draw(out)
for i, (t, im) in enumerate(ims):
    x, y = (i % c) * (W + 4), (i // c) * h; out.paste(im, (x, y)); g.text((x + 3, y + h - 19), f'{t} ms', fill='black', font=f)
out.save(f'{d}.jpg', quality=82)
