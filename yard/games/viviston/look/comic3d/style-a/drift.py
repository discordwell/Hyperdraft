# The folds of dust of a quiet place in the clear line: each one flat pale tone over the sky of the act, with one thin line along its crest; and the moon. python3 drift.py
from pathlib import Path; import numpy as np; from PIL import Image, ImageDraw
A = Path(__file__).resolve().parents[2]/'art'; K = 2; LINE = (112, 82, 118)
def crest(w, base, waves, x): return base+sum(a*np.sin(2*np.pi*(f*x/w+p)) for a, f, p in waves)
def folds(w, h, rows, line, moon=None):
    o = Image.new('RGBA', (w*K, h*K), (0, 0, 0, 0)); x = np.arange(0, w+9, 8)
    if moon:
        cx, cy, r = moon; m = Image.new('L', o.size, 0); d = ImageDraw.Draw(m); d.ellipse([(cx-r)*K, (cy-r)*K, (cx+r)*K, (cy+r)*K], fill=255); q = (cx-.42*r, cy-.2*r); d.ellipse([(q[0]-r)*K, (q[1]-r)*K, (q[0]+r)*K, (q[1]+r)*K], fill=0); from PIL import ImageFilter
        a = np.asarray(m) > 127; from scipy.ndimage import distance_transform_edt as far; t = np.zeros((h*K, w*K, 4), np.uint8); t[a] = (250, 240, 226, 255); t[a & (far(a) < line*K)] = LINE+(255,); o.alpha_composite(Image.fromarray(t))
    for base, waves, tone in rows:
        y = crest(w, base, waves, x); s = Image.new('RGBA', o.size, (0, 0, 0, 0)); d = ImageDraw.Draw(s); P = [(float(a)*K, float(b)*K) for a, b in zip(x, y)]
        d.polygon(P+[(w*K, h*K), (0, h*K)], fill=tone); cut = Image.new('L', o.size, 0); ImageDraw.Draw(cut).polygon(P+[(w*K, h*K), (0, h*K)], fill=255)
        if moon: a = np.asarray(o).copy(); a[np.asarray(cut) > 0] = 0; o = Image.fromarray(a); moon = None                    # it goes down behind the farthest
        o.alpha_composite(s); ImageDraw.Draw(o).line(P, fill=LINE+(255,), width=round(line*K), joint='curve')
    return o.resize((w, h), Image.LANCZOS)
pale = lambda a: (244, 230, 240, round(255*a))
back = folds(2480, 974, [(250, [(22, 1.0, .1), (9, 2.3, .4)], pale(.24)), (372, [(28, .9, .55), (10, 2.1, .0)], pale(.24)), (500, [(26, 1.1, .2), (12, 1.9, .7)], pale(.25)), (640, [(30, .8, .8), (10, 2.4, .3)], pale(.26)), (800, [(24, 1.0, .45), (9, 2.0, .1)], pale(.27))], 1.7, moon=(2005, 236, 128))
back.save(A/'drift-back.a.webp', quality=88, method=6, alpha_quality=92)
front = folds(2304, 468, [(60, [(34, 1.0, .62), (9, 2.0, .2)], (240, 226, 238, 140)), (190, [(30, .9, .15), (8, 2.2, .5)], (228, 208, 228, 170))], 1.9)
front.save(A/'drift-front.a.webp', quality=88, method=6, alpha_quality=92); print(back.size, front.size)
