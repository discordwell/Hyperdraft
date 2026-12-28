# A wound at the foot of a rib, drawn by hand in code: the image service refuses it, and what it refuses we draw ourselves. python3 wound.py -> wound-cut.png
import math; import numpy as np; from PIL import Image, ImageDraw
S = 3; W, H = 420*S, 560*S; im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im); r = np.random.default_rng(7); INK = (38, 33, 44, 255)
def leaf(cx, cy, w, h, lean, jag, n=60, seed=0):
    """an upright gash, pointed at both ends, its edges torn"""
    q = np.random.default_rng(seed); L, R = [], []
    for i in range(n+1):
        t = i/n; y = cy-h/2+h*t; k = math.sin(math.pi*t)**.82; x = cx+lean*(t-.5)+8*math.sin(t*7); j = jag*(q.normal()*.6+(1.1 if i % 7 == 3 else -.3))*min(1, 4*k); L.append((x-w/2*k-j*k, y)); j = jag*(q.normal()*.6+(1.1 if i % 6 == 2 else -.3))*min(1, 4*k); R.append((x+w/2*k+j*k, y))
    return [(a*S, b*S) for a, b in L+R[::-1]], [(a*S, b*S) for a, b in L], [(a*S, b*S) for a, b in R]
def line(P, w, c=INK): d.line(P, fill=c, width=round(w*S), joint='curve')
lip, l1, l2 = leaf(205, 280, 190, 470, -46, 6, seed=1); d.polygon(lip, fill=(226, 196, 184, 255)); line(lip+lip[:1], 5.5)
mid, m1, m2 = leaf(205, 282, 132, 400, -40, 7, seed=2); d.polygon(mid, fill=(172, 58, 50, 255)); line(mid+mid[:1], 3.4)
deep, _, _ = leaf(213, 290, 72, 310, -32, 6, seed=3); d.polygon(deep, fill=(116, 30, 36, 255)); line(deep+deep[:1], 2.2)
# short strokes from the lip inwards, and along the flesh on the shaded side
for A, B in ((l1, m1), (l2, m2)):
    for i in range(5, 56): a, b = A[i], B[i]; k = r.uniform(.25, .75); (r.random() < .85) and line([(a[0]+(b[0]-a[0])*.10, a[1]+(b[1]-a[1])*.1), (a[0]+(b[0]-a[0])*(.1+k*.75), a[1]+(b[1]-a[1])*k+r.normal()*3)], 1.7)
for i in range(8, 54, 1): a, b = m2[i], (213*S, m2[i][1]); k = r.uniform(.18, .42); line([(a[0]-4*S, a[1]), (a[0]+(b[0]-a[0])*k, a[1]+5*S)], 1.7, (74, 18, 28, 255))
# the cut vessel, and drops that float
line([(206*S, 214*S), (196*S, 262*S), (208*S, 306*S), (200*S, 336*S)], 17); line([(206*S, 214*S), (196*S, 262*S), (208*S, 306*S), (200*S, 334*S)], 11.5, (206, 92, 78, 255)); d.ellipse([188*S, 326*S, 214*S, 344*S], fill=(74, 18, 28, 255), outline=INK, width=round(2.6*S))
for (x, y, q) in ((318, 206, 15), (346, 258, 8), (330, 330, 19), (366, 372, 9), (92, 418, 10)): d.ellipse([(x-q)*S, (y-q*1.06)*S, (x+q)*S, (y+q*1.06)*S], fill=(172, 48, 44, 255), outline=INK, width=round(3*S)); d.arc([(x-q*.55)*S, (y-q*.6)*S, (x+q*.55)*S, (y+q*.6)*S], 185, 265, fill=(232, 160, 140, 255), width=round(2*S))
im.resize((420, 560), Image.LANCZOS).save('wound-cut.png')
