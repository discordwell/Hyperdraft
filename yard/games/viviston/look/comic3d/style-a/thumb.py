# The thumb of the hand that holds, in the clear line: on its own, for what she holds goes between it and the fingers. Its outline and its nail are those of the painted one. python3 thumb.py
from pathlib import Path; import numpy as np; from PIL import Image, ImageDraw; from scipy import ndimage as nd
A = Path(__file__).resolve().parents[2]/'art'; S = 4; LIGHT, SHADE, NAIL, TIP, INK = (136, 147, 172), (92, 101, 122), (120, 107, 103), (240, 226, 200), (24, 21, 29)
im = Image.open(A/'part-ink-plain-hold-thumb.webp').convert('RGBA'); W, H = im.size; big = im.resize((W*S, H*S), Image.LANCZOS); a = np.asarray(big).astype(float); solid = nd.gaussian_filter((a[..., 3] > 127).astype(float), 3*S) > .5
warm = nd.gaussian_filter(((a[..., 0]-a[..., 2] > 4) & (a[..., 3] > 200)).astype(float), 1.6*S) > .5; lab, n = nd.label(warm); nail = nd.binary_fill_holes(lab == 1+np.argmax(nd.sum(warm, lab, range(1, n+1)))) & solid; deep = nd.distance_transform_edt(solid)
o = np.zeros((H*S, W*S, 3)); o[:] = LIGHT; far = nd.shift(solid.astype(float), (-10*S, 17*S), order=0) > .5; o[solid & ~far] = SHADE; o[nail] = NAIL; high = nd.shift(nail.astype(float), (5*S, 0), order=0) > .5; o[nail & ~high] = TIP
line = Image.new('L', (W*S, H*S), 0); d = ImageDraw.Draw(line); ys, xs = np.where(solid)
def across(y0, bow, part=(.24, .76)):
    """a crease at this height, from side to side, square to the thumb"""
    row = np.where(solid[int(y0*S)])[0]; l, r = row.min(), row.max(); x = np.linspace(l+(r-l)*part[0], l+(r-l)*part[1], 24); t = np.linspace(-1, 1, 24); d.line([(px, y0*S+(-(1-q*q)*bow+q*7)*S) for px, q in zip(x, t)], fill=255, width=int(3.6*S), joint='curve')
top = ys.min()/S; high_ = (ys.max()-ys.min())/S; across(top+.235*high_, 5); across(top+.44*high_, 6); across(top+.72*high_, 6)
k = np.maximum(np.asarray(line)/255.*(deep > 3*S), np.clip(6.6*S-deep, 0, 1)*solid); rim = nd.distance_transform_edt(~nail); k = np.maximum(k, ((rim > 0) & (rim < 4*S) & solid)*1.); o = o*(1-k[..., None])+np.array(INK)*k[..., None]
t = Image.fromarray(np.dstack([o, solid*255]).astype(np.uint8), 'RGBA').convert('RGBa').resize((W, H), Image.LANCZOS).convert('RGBA'); save = lambda i, n: i.save(A/f'{n}.a.webp', quality=92, method=6, alpha_quality=96); save(t, 'part-ink-plain-hold-thumb'); save(t.transpose(Image.ROTATE_270), 'grip-ink-plain-hold-thumb')
