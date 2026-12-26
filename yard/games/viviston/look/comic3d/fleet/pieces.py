# Small things for cutting a painting into what moves by itself: places are in dots of the painting, and come out in dots of the game's picture.
from PIL import Image, ImageDraw, ImageFilter; import numpy as np, math
def load(f): return Image.open(f).convert('RGBA')
def box(im): return im.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox()
def keep(im, line, out=False, soft=.7):
    """only what lies in this outline, or only what lies outside it"""
    m = Image.new('L', im.size, 0); ImageDraw.Draw(m).polygon([tuple(p) for p in line], fill=255); m = m.filter(ImageFilter.GaussianBlur(soft)); a = np.asarray(im).copy(); q = np.asarray(m)/255; a[..., 3] = (a[..., 3]*(1-q if out else q)).astype(np.uint8); return Image.fromarray(a, 'RGBA')
def largest(im):
    from scipy import ndimage as nd; a = np.asarray(im).copy(); l, n = nd.label(a[..., 3] > 24); k = np.bincount(l.ravel()); k[0] = 0; a[..., 3] = np.where(l == k.argmax(), a[..., 3], 0); return Image.fromarray(a, 'RGBA')
class Fit:
    """the close cut of a whole ship, so many dots wide, with clear dots round it; every part of it is cut with the same measure"""
    def __init__(s, im, wide=1200, edge=6): s.b = box(im); s.e = edge; s.k = (wide-2*edge)/(s.b[2]-s.b[0]); s.size = (wide, round((s.b[3]-s.b[1])*s.k)+2*edge)
    def at(s, x, y): return [round(s.e+(x-s.b[0])*s.k, 1), round(s.e+(y-s.b[1])*s.k, 1)]
    def whole(s, im): w, h = s.size; c = im.crop(s.b).resize((w-2*s.e, h-2*s.e), Image.LANCZOS); o = Image.new('RGBA', s.size, (0, 0, 0, 0)); o.paste(c, (s.e, s.e)); return o
    def close(s, im, edge=4):
        """a part by itself, and where its left upper corner lies in the whole"""
        o = s.whole(im); b = box(o); b = (max(0, b[0]-edge), max(0, b[1]-edge), min(o.width, b[2]+edge), min(o.height, b[3]+edge)); return o.crop(b), [b[0], b[1]]
def save(im, name, out): im.save(f'{out}/{name}.webp', quality=88, method=6); print(name, im.size)
def strip(im, P, Q, high, k=1., blend=5):
    """a stretch from P to Q laid level, so that it can be laid again and again (a chain by one pair of links)"""
    (x, y), (u, v) = P, Q; L = math.hypot(u-x, v-y); c, s = (u-x)/L, (v-y)/L; w, h = round(L*k), round(high*k); e = blend; f = lambda x0, n: im.transform((n, h), Image.AFFINE, (c/k, -s/k, x+c*x0/k+s*high/2, s/k, c/k, y+s*x0/k-c*high/2), Image.BICUBIC); a = np.asarray(f(0, w)).astype(float); b = np.asarray(f(w, e)).astype(float); t = (np.arange(e)/e)[None, :, None]; a[:, :e] = b*(1-t)+a[:, :e]*t; return Image.fromarray(a.round().astype(np.uint8), 'RGBA')
def torn(im, x, seed=3, deep=26, dark=(38, 33, 44), raw=(150, 138, 126)):
    """a ship torn across at x, both halves as they lie in the whole: a ragged edge, on it a rim of bare metal and a pen line, and dark within"""
    r = np.random.default_rng(seed); h = im.height; ys = np.arange(-20, h+20, max(9, h//26)); xs = x+r.uniform(-deep, deep, len(ys)); A = np.asarray(im); out = []
    for side in (1, -1):
        off = side*deep*.55; line = [(float(a), float(b)) for a, b in zip(xs+off*.0, ys)]; far = -10 if side > 0 else im.width+10; body = keep(im, line+[(far, h+20), (far, -20)]); Z = 3; rim = Image.new('RGBA', (im.width*Z, im.height*Z), (*dark, 0)); d = ImageDraw.Draw(rim); L = lambda q: [((a-side*q)*Z, b*Z) for a, b in line]; d.line(L(0), fill=(*dark, 255), width=17*Z, joint='curve'); d.line(L(3), fill=(*raw, 255), width=8*Z, joint='curve'); d.line(L(0), fill=(*dark, 255), width=4*Z, joint='curve'); rim = rim.resize(im.size, Image.LANCZOS)
        q = np.asarray(rim).copy(); q[..., 3] = (q[..., 3]*(np.asarray(body)[..., 3] > 90)).astype(np.uint8); body.alpha_composite(Image.fromarray(q, 'RGBA')); out.append(body)
    return out
