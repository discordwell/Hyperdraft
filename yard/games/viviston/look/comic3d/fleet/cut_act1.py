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
def fires(f, clay, high=None):
    """the open end of every engine, out of the model; `high`: how high the painting came out, if it is a little flatter or higher than the clay"""
    import json; k = 1 if high is None else (high-12)/(f.size[1]-12); J = json.load(open(f'{WORK}/clay/{clay}.json')); print('   fires', [[round(f.at(x, y)[0]), round(6+(f.at(x, y)[1]-6)*k), round(r*f.k*.62)] for x, y, r in J['fires']])
def lurker():
    im = load(f'{WORK}/cut/lurker.png'); f = Fit(im); save(f.whole(im), 'lurker-ink-page', ART); hull = f.whole(load(f'{WORK}/cut/lurker-hull.png')); save(hull, 'lurker-ink', ART); m, at = f.close(load(f'{WORK}/cut/lurker-missile.png')); save(m, 'lurker-ink-missile', ART); print('   missile lies', at, 'nose', f.at(47, 480)); fires(f, 'lurker_a'); halves(hull, 'lurker-ink', 830)
def catcher():
    im = load(f'{WORK}/cut/catcher-sheet.png'); f = Fit(im); w = f.whole(im); save(w, 'catcher-ink', ART); fires(Fit(load(f'{WORK}/clay/catcher_a.png')), 'catcher_a', w.height); halves(w, 'catcher-ink', 640)
def scavenger():
    im = load(f'{WORK}/cut/scavenger.png'); f = Fit(im); save(f.whole(im), 'scavenger-ink-page', ART); hull = f.whole(load(f'{WORK}/cut/scavenger-hull.png')); save(hull, 'scavenger-ink', ART); m, at = f.close(load(f'{WORK}/cut/scavenger-lump.png')); save(m, 'scavenger-ink-lump', ART); print('   lump lies', at, 'eye', f.at(385, 340), 'bite', f.at(190, 790), 'wheel', f.at(470, 160)); fires(f, 'scavenger_b'); halves(hull, 'scavenger-ink', 860)
def runner(): one('runner', 'runner_a', 640)
def boarder(): one('boarder', 'boarder_a', 560)
def fuse(): one('fuse', 'fuse_a', 600)
def ambush():
    im = load(f'{WORK}/cut/ambush-sheet.png'); L = im.crop((0, 0, 1190, im.height)); full = largest(im); f = Fit(full); w = f.whole(full); save(w, 'ambush-ink', ART); halves(w, 'ambush-ink', 600)
    a = np.asarray(im).copy(); a[:, :1192] = 0; b = largest(Image.fromarray(a, 'RGBA')); bb = box(b); k = f.k*.92/1.55; c = b.crop(bb); c = c.resize((round(c.width*k), round(c.height*k)), Image.LANCZOS); save(c, 'ambush-ink-blade', ART); print('   root', round((1580-bb[0])*k), round((150-bb[1])*k), 'tip', round((1201-bb[0])*k), round((866-bb[1])*k))
def mocker():
    im = load(f'{WORK}/cut/mocker-sheet.png'); f = Fit(im); w = f.whole(im); save(w, 'mocker-ink-page', ART); halves(w, 'mocker-ink', f.at(960, 0)[0]); hub = (916, 490); r = 113
    # Its three tools hang on one wheel: they are cut off round its red rim, and turn behind that.
    y, x = np.mgrid[0:im.height, 0:im.width]; A = np.asarray(im); rim = (np.hypot((x-hub[0])/1.0, (y-hub[1])/1.03) < r+3) | ((x > 755) & (x < 905) & (y > 352) & (y < 420) & (x+.9*y > 1165)) ; left = (x < 912) | ((x < 960) & (y > 640)) | ((y < 352) & (x < 900)); a = A.copy(); a[..., 3] = np.where(left & ~rim, a[..., 3], 0); t = Image.fromarray(a, 'RGBA'); h = A.copy(); h[..., 3] = np.where(left & ~rim, 0, h[..., 3]); h = largest(Image.fromarray(h, 'RGBA'))
    save(f.whole(t), 'mocker-ink-tools', ART); save(f.whole(h), 'mocker-ink', ART); print('   hub', f.at(*hub), 'jaws', f.at(322, 495), 'pad', f.at(372, 830)); fires(Fit(load(f'{WORK}/clay/mocker_a.png')), 'mocker_a', w.height)
def flayer():
    im = load(f'{WORK}/cut/flayer-sheet.png'); f = Fit(im); w = f.whole(im); save(w, 'flayer-ink', ART); halves(w, 'flayer-ink', 640); fires(Fit(load(f'{WORK}/clay/flayer_a.png')), 'flayer_a', w.height); print('   edge', f.at(240, 510))
    # And once more with every row of teeth half a tooth further, where nothing lies before it, and a few quick lines round them: by turns with the first its saws run.
    A = np.asarray(im).astype(float); P = A.copy(); P[..., :3] *= P[..., 3:]/255; o = P.copy(); from scipy.ndimage import map_coordinates as at
    for cx, cy, R, a0, a1, n in ((440, 520, 208, 132, 262, 26), (578, 275, 172, 178, 322, 24), (990, 215, 218, 208, 362, 30), (630, 745, 236, 28, 172, 30), (836, 236, 104, 170, 384, 20), (540, 393, 92, 130, 312, 18), (573, 652, 96, 96, 262, 18), (862, 768, 80, 12, 168, 18)):
        y, x = np.mgrid[max(0, cy-R-8):min(im.height, cy+R+8), max(0, cx-R-8):min(im.width, cx+R+8)]; q = np.hypot(x-cx, y-cy); t = np.degrees(np.arctan2(y-cy, x-cx)) % 360; u = np.where(t < a0, t+360, t); edge = np.clip(np.minimum(u-a0, a1-u)/9, 0, 1)*np.clip((q/R-.74)/.05, 0, 1)*(q < R+8); edge = (edge > .5).astype(float); b = np.radians(t+180/n); mean = np.stack([at(P[..., c], [cy+q*np.sin(b), cx+q*np.cos(b)], order=1, cval=0) for c in range(4)], -1)
        s_ = np.s_[max(0, cy-R-8):min(im.height, cy+R+8), max(0, cx-R-8):min(im.width, cx+R+8)]; o[s_] = o[s_]*(1-edge[..., None])+mean*edge[..., None]
    o[..., :3] = np.where(o[..., 3:] > 1, o[..., :3]*255/np.maximum(o[..., 3:], 1), 0); v = Image.fromarray(o.clip(0, 255).astype(np.uint8), 'RGBA'); d = ImageDraw.Draw(v)
    for cx, cy, R, a0, a1 in ((440, 520, 216, 150, 214), (440, 520, 226, 164, 200), (990, 215, 228, 226, 262), (990, 215, 228, 300, 334), (630, 745, 244, 60, 118), (630, 745, 254, 78, 104), (578, 275, 190, 212, 262)): d.arc((cx-R, cy-R, cx+R, cy+R), a0, a1, fill=(38, 33, 44, 235), width=3)
    save(f.whole(v), 'flayer-ink-strikes', ART)
def forty():
    # Its bow is twenty bows of others. As it strikes every other one of them is driven out of it, as far as they go.
    im = load(f'{WORK}/cut/forty-sheet.png'); M = 90; q = Image.new('RGBA', (im.width+M, im.height), (0, 0, 0, 0)); q.paste(im, (M, 0)); hit = q.copy()
    for y0, y1, x0, out in ((22, 76, 240, 70), (198, 253, 318, 78), (313, 370, 324, 74), (388, 446, 324, 82), (534, 586, 320, 76), (612, 659, 322, 80), (687, 733, 322, 74), (814, 869, 276, 78), (894, 932, 300, 74)):
        r = q.crop((0, y0, M+x0, y1)); b = box(r); r = r.crop((b[0], 0, r.width, r.height)); blank = Image.new('RGBA', (r.width, r.height), (0, 0, 0, 0)); hit.paste(r.resize((r.width+out, r.height), Image.LANCZOS), (b[0]-out, y0))
    f = Fit(hit, 1500); save(f.whole(hit), 'forty-ink-strikes', ART); w = f.whole(q); save(w, 'forty-ink', ART); print('   high', f.size[1], 'bow', f.at(M+70, 640), 'gate', f.at(M+820, 170), 'root', f.at(M+230, 640), 'plates', f.at(M+330, 300), f.at(M+330, 700)); fires(Fit(load(f'{WORK}/clay/forty_b.png'), 1500), 'forty_b', w.height)
    a, b = torn(w, f.at(M+470, 0)[0], 5, 24)
    for c, n in ((a, 'bow'), (b, 'hull')): e = box(c); save(c.crop(e), f'forty-ink-{n}', ART); print('  ', n, 'lies', e[:2], 'size', (e[2]-e[0], e[3]-e[1]))
    t = piece(im, [(62, 436), (72, 414), (160, 398), (262, 389), (322, 397), (324, 444), (72, 446)], 0, 2); save(t.resize((396, round(t.height*396/t.width)), Image.LANCZOS), 'forty-ink-tine', ART)
    # Fourteen of the plates it is patched with, by themselves, for when it breaks.
    P = [(560, 95, 700, 180), (388, 142, 572, 214), (700, 160, 832, 262), (852, 248, 980, 328), (1120, 296, 1240, 380), (334, 342, 452, 408), (556, 424, 672, 510), (747, 426, 900, 516), (968, 394, 1076, 504), (1050, 448, 1166, 560), (708, 600, 840, 684), (614, 682, 718, 786), (998, 498, 1098, 592), (688, 540, 784, 604)]
    save(lay((455, 104), [(piece(im, [(a, b), (c, b), (c, d), (a, d)], 0, 3), (i % 7*65+5, i//7*52+4, i % 7*65+60, i//7*52+48), 'in') for i, (a, b, c, d) in enumerate(P)]), 'harrow-plates.ink', ART)
def winch():
    hull, up, low = (load(f'{WORK}/cut/winch-{n}.png') for n in ('hull', 'up', 'low')); all_ = low.copy(); all_.alpha_composite(up); all_.alpha_composite(hull); f = Fit(all_, 1400); w = f.whole(all_); save(w, 'winch-ink-page', ART); halves(w, 'winch-ink', f.at(905, 0)[0])
    for im, n in ((hull, 'winch-ink'), (up, 'winch-ink-up'), (low, 'winch-ink-low')): save(f.whole(im), n, ART)
    import json; print('   hinge', f.at(915, 530), 'mouth', f.at(560, 610), 'high', f.size[1], 'fires', [[round(v) for v in (*f.at(x*1.2, y*1.2), r*1.2*f.k*.62)] for x, y, r in json.load(open(f'{WORK}/clay/winch_a.json'))['fires']])
def muster():
    im = load(f'{WORK}/cut/darts-sheet.png'); D = []
    for n, b in (('ram', (0, 0, 845, 450)), ('hammer', (850, 0, 1672, 450)), ('beak', (380, 470, 1260, 941))):
        c = largest(im.crop(b)); f = Fit(c, 800); w = f.whole(c); save(w, f'muster-ink-{n}', ART); D.append(w); halves(w, f'muster-ink-{n}', 400); print('   high', f.size[1])
        if n == 'hammer':                                                                          # its rail is run out: the head goes forward, and the bar behind it is drawn as long as that takes
            x0, x1, out = f.at(136, 0)[0], f.at(196, 0)[0], 74; o = Image.new('RGBA', (w.width+out, w.height), (0, 0, 0, 0)); head = w.crop((0, 0, round(x0), w.height)); bar = w.crop((round(x0), 0, round(x1), w.height)); bar = keep(bar, [(0, f.at(0, 190)[1]), (bar.width, f.at(0, 190)[1]), (bar.width, f.at(0, 290)[1]), (0, f.at(0, 290)[1])], soft=.3).crop((3, 0, bar.width-6, bar.height)); o.alpha_composite(bar.resize((bar.width+out, bar.height), Image.LANCZOS), (round(x0), 0)); o.alpha_composite(w.crop((round(x0), 0, w.width, w.height)), (round(x0)+out, 0)); o.alpha_composite(head, (0, 0)); save(o, 'muster-ink-hammer-strikes', ART); q = Image.new('RGBA', o.size, (0, 0, 0, 0)); q.paste(w, (out, 0)); save(q, 'muster-ink-hammer', ART); print('   both begin so much further left', out)
    # All twelve, hooked on one another by the clamps on back and belly: three columns, each its own sort, four rows.
    W, k = 1400, .62; rows, cols = [530, 392, 254, 116], [1150, 712, 274]; S = Image.new('RGBA', (W, 652), (0, 0, 0, 0))
    for y in rows[::-1]:
        for w, x in zip(D, cols): c = w.resize((round(w.width*k), round(w.height*k)), Image.LANCZOS); S.alpha_composite(c, (max(0, round(x-c.width/2)), max(0, round(y-c.height/2)))) if y-c.height/2 >= 0 else S.alpha_composite(c.crop((0, round(c.height/2-y), c.width, c.height)), (max(0, round(x-c.width/2)), 0))
    save(S, 'muster-ink-great', ART); print('   box', box(S))
def one(name, clay, x):
    """one that is painted in one piece"""
    im = load(f'{WORK}/cut/{name}-sheet.png'); f = Fit(im); w = f.whole(im); save(w, f'{name}-ink', ART); fires(Fit(load(f'{WORK}/clay/{clay}.png')), clay, w.height); halves(w, f'{name}-ink', x)
def halves(w, name, x, seed=3):
    for q, n in zip(torn(w, x, seed), ('bow', 'stern')): b = box(q); save(q.crop(b), f'{name}-{n}', ART); print('  ', n, 'lies', b[:2], 'size', (b[2]-b[0], b[3]-b[1]))
if __name__ == '__main__':
    for n in names: globals()[n]()
