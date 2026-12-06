"""Side-by-side preview of images for eyeballing: python3 preview.py out.png [--h 700] [--bg #rrggbb] a.png b.png ..."""
import argparse

from PIL import Image

ap = argparse.ArgumentParser()
ap.add_argument('out')
ap.add_argument('imgs', nargs='+')
ap.add_argument('--h', type=int, default=700)
ap.add_argument('--bg', default='#808080')
a = ap.parse_args()
ims = []
for p in a.imgs:
    im = Image.open(p).convert('RGBA')
    if im.getchannel('A').getextrema()[0] < 255:
        im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 16 else 0).getbbox())
    ims.append(im.resize((round(im.width * a.h / im.height), a.h), Image.LANCZOS))
out = Image.new('RGB', (sum(i.width for i in ims) + 20 * (len(ims) + 1), a.h + 40), a.bg)
x = 20
for im in ims:
    out.paste(im, (x, 20), im)
    x += im.width + 20
out.save(a.out)
print(out.size)
