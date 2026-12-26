# The flat hand of `arm-offering-hand` by itself, turned so that its forearm comes from the left as with all the others: what lies on it is taken off.
import sys
import numpy as np
from PIL import Image, ImageFilter
src, out = sys.argv[1:]
im = Image.open(src).convert('RGBA'); a = np.asarray(im).astype(float); r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
skin = (al > 0) & (r - g > 38) & (r - b > 18)
# what is skin and holds together with the wrist
h, w = skin.shape; seen = np.zeros_like(skin); todo = [(h - 30, int(np.flatnonzero(skin[h - 30]).mean()))]
while todo:
    y, x = todo.pop()
    if 0 <= y < h and 0 <= x < w and skin[y, x] and not seen[y, x]:
        seen[y, x] = True; todo += [(y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)]
low = np.zeros_like(seen); low[h - 40:] = al[h - 40:] > 0
m = Image.fromarray(((seen | low) * 255).astype('uint8')).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(0.8))
a[..., 3] = np.minimum(al, np.asarray(m)); im = Image.fromarray(a.astype('uint8')); im = im.crop(im.getbbox()).transpose(Image.ROTATE_270); im.save(out, quality=92, method=6); print(im.size)
