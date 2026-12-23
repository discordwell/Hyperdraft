# Takes the veins and sinews out of a painted hand: at the size it is seen they are noise. What parts its fingers, and its nails, stays.
import sys
import numpy as np
from PIL import Image, ImageFilter
src, out = sys.argv[1:3]; turn = len(sys.argv) > 3
im = Image.open(src).convert('RGBA')
if turn: im = im.transpose(Image.ROTATE_270); im = im.crop(im.getbbox())
a = np.asarray(im).astype(float) / 255; al = a[..., 3:]
def soft(x, r): return np.stack([np.asarray(Image.fromarray((x[..., k] * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(r))).astype(float) / 255 for k in range(x.shape[2])], -1)
def mean(r): return soft(a[..., :3] * al, r) / np.maximum(soft(al, r), 1e-3)
wide, near = mean(20), mean(3); lum = lambda x: (x @ np.array([.3, .59, .11]))[..., None]
gap = lum(a[..., :3]) - lum(wide); keep = np.clip((-gap - 0.10) / 0.10, 0, 1)
rgb = wide + 0.32 * (near - wide); rgb = rgb * (1 - keep) + a[..., :3] * keep
o = np.concatenate([np.clip(rgb, 0, 1), al], -1); im = Image.fromarray((o * 255).round().astype('uint8')); im.save(out, quality=92, method=6); print(out, im.size)
