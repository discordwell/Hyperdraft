# The hands of four people who work at a dock, out of one painted sheet: python3 look/body/trades.py <hands4-cut.png>
# Writes look/art/trade-NAME.webp, half as large, each with its wrist in the middle column told below, and trade-blood.webp: the bag, that is carried off, by itself.
import sys; from pathlib import Path; import numpy as np; from PIL import Image; from scipy import ndimage as nd
LOOK = Path(__file__).resolve().parent.parent; S = .5; sheet = Image.open(sys.argv[1]).convert('RGBA'); a = np.asarray(sheet); lab, n = nd.label(a[..., 3] > 60)
big = sorted(range(1, n+1), key=lambda i: -(lab == i).sum())[:4]; big.sort(key=lambda i: np.where(lab == i)[1].mean())
def saved(q, name, box):
    im = Image.fromarray(q, 'RGBA').crop(box).convert('RGBa'); im = im.resize((round(im.width*S), round(im.height*S)), Image.LANCZOS).convert('RGBA'); im.save(LOOK/'art'/f'trade-{name}.webp', quality=88, method=6, alpha_quality=95); return im.size
for i, name in zip(big, ('fitter', 'nurse', 'keeper', 'docker')):
    q = a.copy(); q[nd.binary_dilation(lab == i, iterations=3) == False] = 0; ys, xs = np.where(q[..., 3] > 60); foot = np.where(q[ys.max()-6, :, 3] > 60)[0]; mid = (foot[0]+foot[-1])/2; x0, y0, x1, y1 = xs.min()-2, ys.min()-2, xs.max()+3, ys.max()+1
    if name == 'nurse':
        r, g, b = (nd.gaussian_filter(q[..., k].astype(float), 2.5) for k in range(3)); Y, X = np.mgrid[:q.shape[0], :q.shape[1]]
        # the glove is as green as it is red, and has far less blue; what is above and right of the wrist and is no glove is the bag
        glove = nd.binary_opening((r-g < 11) & (g-b > 20) & (q[..., 3] > 60), iterations=1); glove = nd.binary_dilation(nd.binary_closing(glove, iterations=7), iterations=4); lg, m = nd.label(glove); glove = lg == (1+np.argmax([(lg == k).sum() for k in range(1, m+1)]))
        zone = (Y < 590) & (X > 500); bag = zone & ~glove & (q[..., 3] > 60); lb, m = nd.label(bag); bag = lb == (1+np.argmax([(lb == k).sum() for k in range(1, m+1)]))
        # behind the fingers it goes on: it is alike on both sides, so what they hide on the left is taken from the right
        up = np.where(bag[:300])[1]; axis = int(up.min()+up.max()); other = np.zeros_like(q); xs_ = np.arange(q.shape[1]); ok = (axis-xs_ >= 0) & (axis-xs_ < q.shape[1]); other[:, xs_[ok]] = np.where(bag[..., None], q, 0)[:, (axis-xs_)[ok]]
        c = np.where(bag[..., None], q, 0); low = (Y > 300) & (X < axis/2) & (Y < 424); c[low & ~nd.binary_erosion(bag, iterations=3)] = other[low & ~nd.binary_erosion(bag, iterations=3)]
        solid = c[..., 3] > 200; hole = nd.binary_closing(solid, iterations=9) & ~nd.binary_erosion(solid, iterations=2) & (Y > 330) & (Y < 415) & (np.abs(X-axis/2) < 34); near = nd.distance_transform_edt(~(nd.binary_erosion(solid, iterations=5) & (c[..., 0].astype(int)-c[..., 1] > 60)), return_distances=False, return_indices=True); c[hole] = c[near[0], near[1]][hole]
        # the soft rim of the cut
        by, bx = np.where(c[..., 3] > 60); box = (bx.min()-2, by.min()-2, bx.max()+3, by.max()+3); size = saved(c, 'blood', box); print('blood', size, 'at', round((box[0]-x0)*S), round((box[1]-y0)*S)); q[zone & ~nd.binary_dilation(glove, iterations=1)] = 0
    print(name, saved(q, name, (x0, y0, x1, y1)), 'wrist', round((mid-x0)*S))
