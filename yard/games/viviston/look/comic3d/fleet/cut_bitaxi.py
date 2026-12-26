# The Bitaxi from their paintings into the game. python3 cut_bitaxi.py WORK ART name ... (WORK: where the paintings lie, cut out, as cut/NAME-sheet.png)
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from pieces import *
WORK, ART, *names = sys.argv[1:]; BONE = dict(dark=(38, 33, 44), raw=(232, 214, 180))


def sheet(n): return load(f'{WORK}/cut/{n}-sheet.png')


def halves(w, name, x, seed=3, deep=22):
    for q, n in zip(torn(w, x, seed, deep, **BONE), ('bow', 'stern')): b = box(q); save(q.crop(b), f'{name}-ink-{n}', ART); print('  ', n, 'lies', b[:2], 'size', (b[2]-b[0], b[3]-b[1]))


def tell(f, **places):
    for k, p in places.items(): print('   ', k, f.at(*p))


def swift():
    im = sheet('swift'); f = Fit(im, 900); w = f.whole(im); save(w, 'swift-ink', ART); tell(f, nose=(372, 497), fire=(990, 478), wing=(440, 500))
    # It breaks where its body hangs in its wing, and the wing stays whole.
    body = [f.at(*p) for p in ((512, 408), (600, 398), (880, 430), (1020, 425), (1020, 535), (870, 562), (750, 584), (600, 594), (512, 572))]; hull = keep(w, body); wing = keep(w, body, out=True); stump, stern = torn(hull, f.at(560, 0)[0], 5, 16, **BONE); stump.alpha_composite(wing)
    for q, n in ((stump, 'bow'), (stern, 'stern')): b = box(q); save(q.crop(b), f'swift-ink-{n}', ART); print('  ', n, 'lies', b[:2], 'size', (b[2]-b[0], b[3]-b[1]))


def peregrine():
    im = sheet('peregrine'); f = Fit(im); w = f.whole(im); save(w, 'peregrine-ink', ART); halves(w, 'peregrine', 640); tell(f, tip=(22, 545), neck=(845, 485), fire=(1306, 462), mid=(1000, 480))
    # As it dives: its steel is longer, its wands are laid on, and its point is red from the blow that has grown: painted red, nothing glows. All of it lies so far further to the right.
    before, point = 100, 300; A = np.asarray(w).astype(float); h, W = A.shape[:2]; axis = f.at(1306, 462)[1]; neck = f.at(845, 485)[0]; out = Image.new('RGBA', (W+before, h), (0, 0, 0, 0))
    body = Image.fromarray(A.astype(np.uint8), 'RGBA'); step = 4
    for x in range(point, W, step):                                                            # narrower the farther behind the neck
        t = min(1, max(0, (x-neck)/260)); k = 1-.46*t*t*(3-2*t); c = body.crop((x, 0, min(W, x+step), h)).resize((min(W, x+step)-x, max(1, round(h*k))), Image.LANCZOS); out.paste(c, (x+before, round(axis*(1-k))))
    steel = body.crop((0, 0, point, h)).resize((point+before-6, h), Image.LANCZOS); a = np.asarray(steel).astype(float); u = np.linspace(0, 1, a.shape[1])[None, :]; red = (1-u)**.7*.86; paper = a[..., :3].mean(-1)/235
    for c, v in enumerate((214, 72, 46)): a[..., c] = a[..., c]*(1-red)+v*np.clip(paper, 0, 1.05)*red
    out.paste(Image.fromarray(a.clip(0, 255).astype(np.uint8), 'RGBA'), (6, 0)); save(out, 'peregrine-ink-strikes', ART)


def shrike():
    im = sheet('shrike'); f = Fit(im); w = f.whole(im); nest = sheet('magpie').crop((335, 215, 620, 425))
    # Its basket is a nest, and no cage: behind the open wands lies the close weave of the Magpie's.
    x0, y0 = f.at(925, 352); x1, y1 = f.at(1114, 534); size = (round(x1-x0), round(y1-y0)); n = nest.resize(size, Image.LANCZOS); m = Image.new('L', size, 0); ImageDraw.Draw(m).ellipse((5, 5, size[0]-6, size[1]-6), fill=255); d = np.asarray(n).astype(float); d[..., :3] *= .74; d[..., 3] = np.asarray(m); back = Image.new('RGBA', w.size, (0, 0, 0, 0)); back.paste(Image.fromarray(d.astype(np.uint8), 'RGBA'), (round(x0), round(y0))); back.alpha_composite(w); w = back
    save(w, 'shrike-ink', ART); halves(w, 'shrike', 704, deep=12); tell(f, joint=(873, 463), rim=(873, 395), upper=(28, 440), lower=(28, 545), fire=(1197, 440), cut=(420, 490))
    # Shut: both blades turned about the joint until they cross.
    hx, hy = f.at(873, 463); W, h = w.size; o = Image.new('RGBA', w.size, (0, 0, 0, 0)); turn = 9.2
    for side in (-1, 1):                                                                       # the lower one lies before the upper
        half = np.asarray(w).copy(); half[round(hy):, :round(hx)+16] = 0 if side < 0 else half[round(hy):, :round(hx)+16]
        if side > 0: half[:round(hy), :] = 0
        half[:, round(hx)+16:] = 0; o.alpha_composite(Image.fromarray(half, 'RGBA').rotate(-side*turn, center=(hx, hy), resample=Image.BICUBIC))
    rest = np.asarray(w).copy(); yy, xx = np.mgrid[0:h, 0:W]; rest[(xx < hx) & (np.hypot(xx-hx, yy-hy) > f.k*66)] = 0; o.alpha_composite(Image.fromarray(rest, 'RGBA')); save(o, 'shrike-ink-strikes', ART); print('    shuts', round(turn*math.pi/180, 3))


def magpie(): im = sheet('magpie'); f = Fit(im); w = f.whole(im); save(w, 'magpie-ink', ART); halves(w, 'magpie', 480); tell(f, beak=(60, 303), fire=(700, 302), belly=(480, 320), foot=(320, 925))


def eider():
    im = sheet('eider'); f = Fit(im); w = f.whole(im); save(w, 'eider-ink', ART); halves(w, 'eider', 640); tell(f, mid=(800, 470), collar=(905, 460), rub=(560, 700), fire=(1392, 452))
    # One of its blades, that goes on rubbing along her after it has gone.
    b = piece(im, [(1234, 416), (1262, 392), (1330, 368), (1420, 344), (1524, 336), (1522, 352), (1440, 380), (1340, 408), (1250, 422)], -14, 2); save(b.resize((640, round(b.height*640/b.width)), Image.LANCZOS), 'eider-blade.ink', ART)


def blade(w, f):
    """its blade comes off whole, with the cord that held it"""
    line = [f.at(*p) for p in ((230, 250), (596, 250), (596, 306), (490, 420), (440, 512), (496, 548), (500, 700), (436, 706), (480, 812), (566, 905), (566, 945), (230, 945))]
    for q, n in ((keep(w, line), 'bow'), (keep(w, line, out=True), 'stern')): q = lined(q, 2); b = box(q); save(q.crop(b), f'lapwing-ink-{n}', ART); print('  ', n, 'lies', (b[0]-4, b[1]-4), 'size', (b[2]-b[0], b[3]-b[1]))


def lapwing(): im = sheet('lapwing'); f = Fit(im); w = f.whole(im); save(w, 'lapwing-ink', ART); blade(w, f); tell(f, edge=(262, 610), mid=(700, 620), fire=(462, 497), cord=(440, 620))


def heron():
    im = sheet('heron'); f = Fit(im); w = f.whole(im); save(w, 'heron-ink', ART); tell(f, tip=(42, 246), root=(540, 420), nest=(730, 480), knee=(650, 728), mid=(720, 470), feet=(650, 1060))
    neck = [(20, 262), (20, 230), (500, 60), (600, 0), (980, 0), (980, 122), (724, 118), (724, 165), (706, 204), (662, 240), (604, 264), (562, 292), (541, 330), (536, 380), (566, 448), (548, 462), (512, 438), (462, 340), (474, 252), (556, 204), (636, 172), (636, 134), (560, 134), (380, 172)]
    save(f.whole(keep(im, neck, out=True)), 'heron-ink-strikes', ART)                          # so its body flies on, too, once the neck is broken off
    c = f.whole(keep(im, neck)); b = box(c); save(c.crop(b), 'heron-ink-bow', ART); print('   bow lies', b[:2], 'size', (b[2]-b[0], b[3]-b[1]))
    # Its neck and its beak drawn out straight: that is what it strikes with. The beak and the head as they are painted, laid level, and behind them as much neck as it can ever need, out of the Peregrine's shaft, bound with cord here and there.
    a = math.degrees(math.atan2(246-104, 566-42)); beak = keep(im, [(20, 262), (20, 230), (500, 62), (572, 60), (574, 124), (380, 172)]).rotate(-a, center=(42, 246), expand=False, resample=Image.BICUBIC); b = box(beak); beak = beak.crop((b[0], b[1], b[2]-4, b[3])); A = np.asarray(beak)[..., 3]; end = np.where(A[:, -6] > 128)[0]; top, bottom = end[0], end[-1]; thick = bottom-top+1
    P = sheet('peregrine'); shaft = strip(P, (630, 494), (790, 486), 66, 1); S = np.asarray(shaft)[..., 3]; rows = np.where(S[:, 40] > 128)[0]; shaft = shaft.crop((0, rows[0], shaft.width, rows[-1]+1)).resize((shaft.width, thick), Image.LANCZOS); cord = strip(P, (578, 497), (626, 494), 70, 1); rows = np.where(np.asarray(cord)[..., 3][:, 20] > 128)[0]; cord = cord.crop((0, rows[0], cord.width, rows[-1]+1)).resize((cord.width, thick+8), Image.LANCZOS)
    n = 9; o = Image.new('RGBA', (beak.width+n*shaft.width, beak.height+8), (0, 0, 0, 0))
    for i in range(n): o.alpha_composite(shaft, (beak.width-3+i*shaft.width, top+4))
    o.alpha_composite(beak, (0, 4))
    for i in range(n): o.alpha_composite(cord, (beak.width-10+i*shaft.width, top))
    k = f.k; q = o.resize((round(o.width*k), round(o.height*k)), Image.LANCZOS); save(q, 'heron-ink-neck', ART); print('    neck: its middle', round((top+4+thick/2)*k, 1), 'beak', round(beak.width*k), 'at rest', round(math.hypot(540-42, 420-246)*k))
    c = keep(im, [(590, 74), (610, 40), (700, 0), (980, 0), (980, 122), (760, 90), (640, 82)]); c = c.crop(box(c)); c = c.resize((round(c.width*k), round(c.height*k)), Image.LANCZOS); save(c, 'heron-ink-crest', ART)


def loose():
    """what they burst and tear into, in the places of the old sheets (splinter.ts): their own wands, sails, horn and little bells"""
    A, B, C = sheet('swift'), sheet('shrike'), sheet('peregrine'); cut = lambda im, line, turn=0, wide=2: piece(im, line, turn, wide)
    tip = cut(A, [(600, 262), (560, 232), (700, 130), (860, 84), (1000, 52), (1128, 28), (1128, 48), (1000, 86), (880, 132), (740, 182), (650, 236)], -24); lance = cut(C, [(16, 548), (300, 506), (590, 470), (625, 470), (612, 522), (400, 528), (200, 538)], -5)
    blade = cut(B, [(24, 445), (120, 340), (250, 262), (430, 220), (600, 236), (640, 262), (585, 292), (430, 298), (250, 330), (120, 385)], 2); arm = cut(B, [(1190, 238), (1310, 214), (1400, 224), (1500, 268), (1612, 376), (1560, 330), (1450, 262), (1330, 246), (1190, 268)], 18)
    root = cut(A, [(440, 640), (470, 690), (560, 780), (700, 850), (720, 830), (640, 750), (560, 660), (520, 610)], 38); wand = cut(C, [(960, 412), (1070, 340), (1200, 292), (1350, 272), (1500, 278), (1500, 292), (1350, 290), (1200, 316), (1070, 368), (975, 428)], -14)
    blue = cut(A, [(533, 368), (556, 336), (650, 332), (744, 321), (712, 366), (640, 400), (560, 398)], 6); sky = cut(A, [(572, 302), (610, 262), (700, 262), (794, 234), (770, 282), (700, 324), (620, 330)], 12); straw = cut(A, [(640, 250), (690, 196), (770, 184), (840, 166), (810, 214), (740, 250)], 20)
    coral = cut(B, [(1040, 326), (1136, 286), (1220, 318), (1288, 388), (1160, 350)], -22); linen = cut(B, [(1340, 610), (1440, 560), (1560, 500), (1648, 452), (1560, 560), (1440, 612)], 30); horn = cut(B, [(1114, 428), (1150, 424), (1190, 392), (1222, 430), (1212, 482), (1196, 492), (1150, 462), (1114, 464)], 0, 3); bell = cut(A, [(574, 408), (592, 436), (594, 456), (578, 470), (562, 456), (560, 436)], 0, 2); boot = cut(A, [(914, 466), (946, 462), (992, 438), (1010, 478), (992, 520), (946, 498), (916, 498)], 0, 3)
    R = lambda x, y, w, h: (x+1, y+1, x+w-1, y+h-1); fit = lambda im, b: (im, R(*b), 'in')
    save(lay((711, 585), [fit(p, b) for p, b in zip((tip, lance, blade, arm, root, wand), ((0, 463, 160, 52), (164, 463, 173, 54), (341, 463, 195, 51), (540, 463, 167, 35), (0, 521, 128, 55), (132, 521, 113, 47)))]+[fit(p, b) for p, b in zip((blue, coral, sky, straw, linen), ((447, 390, 83, 37), (534, 390, 171, 40), (249, 521, 163, 46), (416, 521, 125, 30), (545, 521, 145, 60)))], 3), 'torn-bitaxi.ink', ART)
    save(lay((758, 328), [fit(p, b) for p, b in ((lance, (0, 0, 400, 57)), (coral, (406, 0, 280, 72)), (horn, (0, 78, 230, 217)), (straw, (236, 78, 210, 244)), (blue, (452, 78, 110, 160)), (linen, (568, 78, 170, 133)), (bell, (692, 0, 60, 60)))], 1), 'pieces-bitaxi.ink', ART)
    # The place where a hand crushes one: wands snapped outward, their sails between them, and a dark hollow under it.
    o = Image.new('RGBA', (960, 800), (0, 0, 0, 0)); mid = (508, 380); r = np.random.default_rng(4); hole = [(mid[0]+math.cos(a)*q, mid[1]+math.sin(a)*q*.62) for a, q in zip(np.linspace(0, 2*math.pi, 19)[:-1], r.uniform(90, 175, 18))]
    nest = sheet('magpie').crop((320, 200, 640, 440)).resize((400, 300), Image.LANCZOS); n = np.asarray(nest).astype(float); n[..., :3] *= .42; n[..., 3] = 255; dark = Image.new('RGBA', o.size, (0, 0, 0, 0)); dark.paste(Image.fromarray(n.astype(np.uint8), 'RGBA'), (mid[0]-200, mid[1]-150)); o.alpha_composite(keep(dark, hole))
    for im, way, long, near, flip in ((linen, 200, 300, 60, 0), (blue, 20, 270, 90, 0), (tip, 168, 420, 40, 1), (sky, 125, 260, 60, 0), (arm, -28, 400, 50, 0), (coral, -60, 280, 60, 0), (blade, 28, 380, 70, 1), (straw, 250, 240, 70, 0), (root, 215, 330, 50, 1), (blue, 95, 240, 60, 0), (wand, 330, 420, 40, 0), (coral, 175, 250, 80, 0), (boot, 60, 90, 70, 0)):
        k = long/im.width; q = im.resize((long, round(im.height*k)), Image.LANCZOS); q = q.transpose(Image.FLIP_LEFT_RIGHT) if flip else q; a = math.radians(way); q = q.rotate(-way, expand=True, resample=Image.BICUBIC); c = (mid[0]+math.cos(a)*(near+long/2), mid[1]+math.sin(a)*(near+long/2)*.8); o.alpha_composite(q, (max(0, round(c[0]-q.width/2)), max(0, round(c[1]-q.height/2)))) if c[0]-q.width/2 < o.width and c[1]-q.height/2 < o.height else None
    save(o, 'burst-bitaxi.ink', ART)


if __name__ == '__main__':
    for n in names: print(n); globals()[n]()
