# Act 1's ships from their paintings into the game. python3 cut_act1.py WORK ART name ... (WORK: where the paintings lie)
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from pieces import *
WORK, ART, *names = sys.argv[1:]
def raider():
    im = load(f'{WORK}/../look-work/fight/raider-b-cut.png').rotate(13*-1, expand=True, resample=Image.BICUBIC); f = Fit(im); w = f.whole(im); save(w, 'raider-ink', ART); halves(w, 'raider-ink', 640)
def grinder():
    im = load(f'{WORK}/../look-work/fight3/grinder-cut.png').rotate(-10, expand=True, resample=Image.BICUBIC); f = Fit(im); w = f.whole(im); save(w, 'grinder-ink-page', ART); halves(w, 'grinder-ink', 640)
    # its blade by itself, so that it can turn: what the fork hides of it is filled from the same blade, turned on by a few teeth
    c = [326, 326]; R = 326; A = np.asarray(w).astype(float); y, x = np.mgrid[0:w.height, 0:w.width]; far = np.hypot(x-c[0], y-c[1]); disc = np.where((far < R)[..., None], A, 0); im_ = Image.fromarray(disc.astype(np.uint8), 'RGBA'); fork = Image.new('L', w.size, 0); d = ImageDraw.Draw(fork); d.polygon([(250, 250), (430, 235), (700, 150), (700, 330), (400, 415), (250, 400)], fill=255); d.ellipse([228, 238, 420, 430], fill=255)
    for turn in (9*360/26, 17*360/26, 5*360/26, 13*360/26): over = im_.rotate(turn, center=c, resample=Image.BICUBIC); hole = fork.rotate(turn, center=c); ok = np.asarray(fork).astype(bool) & ~np.asarray(hole).astype(bool); q = np.asarray(im_).copy(); q[ok] = np.asarray(over)[ok]; im_ = Image.fromarray(q, 'RGBA'); f_ = np.asarray(fork).copy(); f_[ok] = 0; fork = Image.fromarray(f_)
    save(largest(im_.crop((0, 0, 652, w.height))), 'grinder-ink-blade', ART); hub = Image.new('L', w.size, 0); d = ImageDraw.Draw(hub); d.polygon([(330, 286), (352, 290), (660, 243), (660, 200), (700, 140), (1210, -10), (1210, 660), (630, 420), (640, 352), (690, 316), (392, 363), (330, 380)], fill=255); d.polygon([(572, 239), (670, 222), (670, 252), (572, 264)], fill=255); d.ellipse([232, 242, 416, 426], fill=255); q = np.asarray(w).copy(); q[..., 3] = (q[..., 3]*(np.asarray(hub.filter(ImageFilter.GaussianBlur(.7)))/255)).astype(np.uint8); save(Image.fromarray(q, 'RGBA'), 'grinder-ink', ART)
def snatcher():
    im = load(f'{WORK}/../look-work/fight3/snatcher-cut.png'); f = Fit(im); v = lambda *P: [(100+x/2, 150+y/2) for x, y in P]                       # read off a view twice as large that began at 100, 150
    save(f.whole(im), 'snatcher-ink-page', ART); hook = keep(im, v((-10, 1000), (270, 850), (395, 846), (436, 896), (500, 868), (560, 910), (560, 1700), (-10, 1700))); h, at = f.close(hook); save(h, 'snatcher-ink-hook', ART); print('hook lies', at, 'eye', f.at(*v((398, 905))[0]), 'bite', f.at(*v((60, 1330))[0]), 'chain leaves', f.at(*v((985, 315))[0]))
    hull = f.whole(keep(im, v((940, -400), (4000, -400), (4000, 2000), (940, 2000)))); save(hull, 'snatcher-ink', ART); s = strip(im, *v((608, 630), (512, 772)), 86, f.k); save(s, 'links-ink', ART); halves(hull, 'snatcher-ink', 800)
def halves(w, name, x, seed=3):
    for q, n in zip(torn(w, x, seed), ('bow', 'stern')): b = box(q); save(q.crop(b), f'{name}-{n}', ART); print('  ', n, 'lies', b[:2], 'size', (b[2]-b[0], b[3]-b[1]))
if __name__ == '__main__':
    for n in names: globals()[n]()
