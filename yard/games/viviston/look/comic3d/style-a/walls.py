# The Court's two walls in the clear line, ruled by program out of the numbers of client/ink/walls.ts (Absolute) and out of where Appeal's edges stand in its painting. White, one pale cold lilac for what is turned from the light, dark blue-green openings, one line. python3 walls.py
from pathlib import Path; import numpy as np; from PIL import Image, ImageDraw; from scipy.ndimage import distance_transform_edt
A = Path(__file__).resolve().parents[2]/'art'; WHITE, SIDE, LILAC, DARK, INK = (251, 250, 247), (233, 230, 243), (203, 199, 225), (43, 58, 72), (24, 21, 29); K = 3
class Sheet:
    def __init__(s, w, h): s.im = Image.new('RGBA', (w*K, h*K), (0, 0, 0, 0)); s.d = ImageDraw.Draw(s.im); s.size = (w, h)
    def fill(s, pts, c): s.d.polygon([(x*K, y*K) for x, y in pts], fill=c+(255,))
    def line(s, pts, w, shut=False): p = [(x*K, y*K) for x, y in pts]; p = p+p[:2] if shut else p; s.d.line(p, fill=INK+(255,), width=round(w*K), joint='curve')
    def done(s): return s.im.resize(s.size, Image.LANCZOS)
def absolute(open_):
    STEP, FOOT, CORNER, END, GOES, HIGH = 192, 348, 1.5, 4.72, .23, 3.4; W, H = 3262, 633; q = W/(2*END*STEP); s = Sheet(W, H); large = lambda l: 1/(1+GOES*max(0, abs(l)-CORNER))
    def put(l, up): k = large(l); x = l if abs(l) <= CORNER else np.sign(l)*(END-(END-CORNER)*k); return ((x+END)*STEP*q, (FOOT-up*k*STEP)*q)
    far = np.concatenate([[CORNER], CORNER+np.geomspace(.05, 900, 90)]); run = lambda sign, up: [put(sign*l, up) for l in far]; M = 4.
    for g in (-1, 1): s.fill(run(g, HIGH)+run(g, 0)[::-1], SIDE)
    s.fill([put(-CORNER, HIGH), put(CORNER, HIGH), put(CORNER, 0), put(-CORNER, 0)], WHITE)
    for g in (-1, 1): s.fill(run(g, .075)+run(g, -.02)[::-1], LILAC)
    s.fill([put(-CORNER, .075), put(CORNER, .075), put(CORNER, -.02), put(-CORNER, -.02)], LILAC)
    for i in range(-46, 47):
        a, b, lo, hi, k = i-.23, i+.23, .5, 1.14, large(i); w = max(1.6, M*k**.35) if k > .3 else max(1.1, 6*k)
        if abs(i) > 26: continue
        box = [put(a, hi), put(b, hi), put(b, lo), put(a, lo)]; seat = open_ and abs(i) <= 2; near = a if i <= 0 else b; inn = near+(.035 if i <= 0 else -.035)
        s.fill(box, DARK if seat else WHITE if abs(i) <= 1 else SIDE); s.fill([put(a, hi), put(b, hi), put(b, hi-.06), put(a, hi-.06)], LILAC); s.fill([put(near, hi), put(inn, hi-.06), put(inn, lo), put(near, lo)], LILAC)
        if seat:
            for t in (.29, .52, .75) if i <= 0 else (.25, .48, .71): x = a+(b-a)*t; s.fill([put(x-.017, hi-.06), put(x+.017, hi-.06), put(x+.017, lo), put(x-.017, lo)], WHITE); s.line([put(x-.017, hi-.06), put(x-.017, lo)], w*.6); s.line([put(x+.017, hi-.06), put(x+.017, lo)], w*.6)
        if k > .2: s.line([put(a, hi-.06), put(b, hi-.06)], w*.7); s.line([put(inn, hi-.06), put(inn, lo)], w*.7)
        s.line(box, w, True)
    for g in (-1, 1):
        s.fill(run(g, .362)+run(g, .325)[::-1], INK); s.line(run(g, .075), 2.6); s.line(run(g, HIGH), M); s.line(run(g, 0), M)
        s.line([put(g*CORNER, HIGH), put(g*CORNER, -.02)], M)
    s.fill([put(-CORNER, .362), put(CORNER, .362), put(CORNER, .325), put(-CORNER, .325)], INK); s.line([put(-CORNER, .075), put(CORNER, .075)], 2.6); s.line([put(-CORNER, 0), put(CORNER, 0)], M)
    im = s.done(); old = np.asarray(Image.open(A/'absolute-ink.webp').convert('RGBA'))[..., 3]; a = np.asarray(im).astype(float).copy(); far = distance_transform_edt(np.pad(old > 127, ((4, 0), (0, 0)), mode='edge'))[4:]; k = np.clip(4.5-far, 0, 1); k[:5] = 0; k = k[..., None]; a[..., :3] = a[..., :3]*(1-k)+np.array(INK)*k; a[..., 3] = old; return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA')
def appeal():
    im = Image.open(A/'appeal-ink.webp').convert('RGBA'); a = np.asarray(im); W, H = im.size; hole = a[..., 3] < 90; xs = np.where(hole[H//2])[0]; cut = np.split(xs, np.where(np.diff(xs) > 3)[0]+1); l = a[..., :3].astype(float).mean(2); s = Sheet(W, H); s.fill([(0, 0), (W, 0), (W, H), (0, H)], WHITE)
    peak = lambda v, lo, hi: lo+int(np.argmin(v[lo:hi])); col = l[100:520].mean(0); row = l[:, 40:560].mean(1); y1 = peak(row, 30, 80); foot = peak(row, 600, 655); seams = [peak(col, 570, 630), peak(col, 1350, 1410)]
    s.fill([(0, foot), (W, foot), (W, H), (0, H)], LILAC)
    dl, dr, dm = peak(col, 240, 290), peak(col, 515, 555), peak(col, 385, 420); r2 = l[:, dl+20:dr-20].mean(1); dt, db = peak(r2, 105, 150), peak(r2, 500, 550)
    s.fill([(dl, dt), (dr, dt), (dr, dt+16), (dl+12, dt+16), (dl+12, db), (dl, db)], LILAC); [s.line(p, 4, q) for p, q in (([(dl, dt), (dr, dt), (dr, db), (dl, db)], True), ([(dm, dt+16), (dm, db)], False), ([(dl, dt+16), (dr, dt+16)], False), ([(dl+12, dt+16), (dl+12, db)], False))]
    for c in cut:
        x0, x1 = int(c[0]), int(c[-1]); ys = np.where(hole[:, (x0+x1)//2])[0]; y0, yb = int(ys[0]), int(ys[-1]); left = l[200:480].mean(0); band = l[60:y0-10, x0+60:x1-60].mean(1); t = 60+int(np.argmin(band[:60]))
        lx, rx = min(x0, 702) if x0 < 1000 else x0, x1 if x1 < 1300 else 1964 if x1 < 2000 else 2672          # only what looks to us of its sides: the first shows its left one, the others their right
        s.fill([(lx, t), (rx, t), (rx, yb), (lx, yb)], LILAC); s.d.rectangle([x0*K, y0*K, x1*K, yb*K], fill=(0, 0, 0, 0)); s.line([(lx, t), (rx, t), (rx, yb), (lx, yb)], 4, True); s.line([(x0, y0), (x1, y0), (x1, yb), (x0, yb)], 4, True)
        if lx < x0: s.line([(lx, t), (x0, y0)], 4)
        if rx > x1: s.line([(rx, t), (x1, y0)], 4)
        print('niche', lx, x0, x1, rx, t, y0, yb)
    for y in (y1, foot): s.line([(0, y), (W, y)], 4)
    for x in seams: s.line([(x, 0), (x, H)], 4)
    s.line([(0, 0), (W, 0), (W, H), (0, H)], 5, True); print('door', dl, dm, dr, dt, db, 'lines', y1, foot, seams); return s.done()
def lid():
    s = Sheet(336, 440); s.fill([(0, 0), (336, 0), (336, 440), (0, 440)], WHITE); s.fill([(28, 28), (308, 28), (308, 56), (40, 56), (40, 412), (28, 412)], LILAC); s.line([(28, 56), (308, 56)], 6); s.line([(40, 56), (40, 412)], 6); s.line([(28, 28), (308, 28), (308, 412), (28, 412)], 8, True); s.line([(4, 4), (332, 4), (332, 436), (4, 436)], 9, True); return s.done()
save = lambda im, n: im.save(A/f'{n}.a.webp', quality=94, method=6, alpha_quality=98)
a = absolute(False); save(a, 'absolute-ink'); save(a.resize((1200, 233), Image.LANCZOS), 'absolute-ink-page'); save(absolute(True), 'absolute-ink-open'); save(lid(), 'absolute-ink-lid')
p = appeal(); save(p, 'appeal-ink'); save(p.crop((0, 0, 600, 660)), 'appeal-ink-head'); save(p.resize((1200, 275), Image.LANCZOS), 'appeal-ink-page')
