# The painter drew the three sleeping arms larger than the model has them: each is brought back to its place and size. python3 fit-naps.py
import numpy as np; from PIL import Image; from skimage.measure import label, regionprops
def parts(f):
    im = Image.open(f).convert('RGBA'); L = label(np.asarray(im)[..., 3] > 100); r = sorted(regionprops(L), key=lambda q: -q.area)[:3]; return im, L, sorted(r, key=lambda q: q.bbox[1])
P, LP, A = parts('game/nap-arms-raw.png'); C, _, B = parts('game/nap-arms-clean.png'); o = Image.new('RGBA', C.size, (0, 0, 0, 0))
for a, b in zip(A, B):
    (y0, x0, y1, x1), (v0, u0, v1, u1) = a.bbox, b.bbox; q = np.asarray(P).copy(); q[LP != a.label] = 0; q = Image.fromarray(q, 'RGBA').crop((x0, y0, x1, y1)).convert('RGBa'); print(round((u1-u0)/(x1-x0), 3), round((v1-v0)/(y1-y0), 3)); q = q.resize((u1-u0+4, v1-v0+4), Image.LANCZOS).convert('RGBA'); t = Image.new('RGBA', C.size, (0, 0, 0, 0)); t.paste(q, (u0-2, v0-2)); o.alpha_composite(t)
o.save('game/nap-arms-cut.png')
