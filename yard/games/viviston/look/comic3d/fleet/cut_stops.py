# The seven kinds of stop, out of their one sheet. cut_stops.py SHEET ART: prints the size each has on the chart (client/berths.ts), where a stop is 64
import sys; import numpy as np; from PIL import Image; from scipy import ndimage as nd
from pieces import box, lined
S = Image.open(sys.argv[1]).convert('RGBA'); ART = sys.argv[2]; a = np.asarray(S).copy(); a[..., 3] = np.where(a[..., 3] < 60, 0, a[..., 3]); L, n = nd.label(nd.binary_dilation(a[..., 3] > 60, iterations=1), np.ones((3, 3))); size = np.bincount(L.ravel()); size[0] = 0; mid = nd.center_of_mass(L > 0, L, range(1, n+1))
def inside(x0, y0, x1, y1, least=300):
    ids = [i+1 for i, (y, x) in enumerate(mid) if x0 < x < x1 and y0 < y < y1 and size[i+1] > least]; b = a.copy(); b[..., 3] = np.where(np.isin(L, ids), b[..., 3], 0); im = Image.fromarray(b); return im.crop(box(im))
def group(parts):
    x0, y0 = min(x for _, x, _ in parts), min(y for _, _, y in parts); W = max(x+im.width for im, x, _ in parts)-x0; H = max(y+im.height for im, _, y in parts)-y0; o = Image.new('RGBA', (W, H)); [o.alpha_composite(im, (x-x0, y-y0)) for im, x, y in parts]; return o
R = [inside(60, y, 400, y+128) for y in (15, 140, 268)]; P = [inside(1320, 20, 1500, 180), inside(1480, 120, 1650, 280), inside(1320, 240, 1500, 400)]
from PIL import ImageDraw
def shaded(im):
    """the inside of the old hull, in the shade behind her: else the way is seen through its gaps"""
    o = Image.new('RGBA', im.size); W, H = im.size; ImageDraw.Draw(o).polygon([(W*.02, H*.5), (W*.12, H*.2), (W*.5, H*.06), (W*.88, H*.2), (W*.98, H*.5), (W*.9, H*.72), (W*.8, H*.74), (W*.2, H*.74), (W*.1, H*.7)], fill=(112, 101, 124, 255)); o.alpha_composite(im); return o
OF = {'fight': (group([(R[0], 0, 0), (R[1], 104, 88), (R[2], 208, 176)]), 112), 'graveyard': (inside(430, 60, 905, 345), 112), 'hard': (inside(920, 130, 1300, 280), 120), 'lifeboat': (group([(P[0], 0, 74), (P[1], 168, 0), (P[2], 262, 150)]), 100), 'port': (inside(40, 410, 490, 935), 86), 'quiet': (shaded(inside(498, 540, 1175, 845)), 124), 'signal': (inside(1230, 425, 1600, 925), 64)}
for name, (im, w) in OF.items():
    im = lined(im, 3); im = im.crop(box(im)); k = 340/im.width if im.width > im.height else 340/im.height; im = im.resize((round(im.width*k), round(im.height*k)), Image.LANCZOS); im.save(f'{ART}/stop-{name}.ink.webp', quality=90, method=6); print(f'{name}: [{w}, {w*im.height/im.width:.1f}],', im.size)
