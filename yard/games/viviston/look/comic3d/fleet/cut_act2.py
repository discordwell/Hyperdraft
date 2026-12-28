# The Melk of act 2 from their paintings into the game. python3 cut_act2.py WORK ART name ... (WORK: where the paintings lie, cut out, as cut/NAME-sheet.png, and the clay)
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from pieces import *; from scipy import ndimage as nd
WORK, ART, *names = sys.argv[1:]


def sheet(n): return load(f'{WORK}/cut/{n}-sheet.png')


def halves(w, name, x, seed=3, deep=26):
    for q, n in zip(torn(w, x, seed, deep), ('bow', 'stern')): b = box(q); save(q.crop(b), f'{name}-{n}', ART); print(f"    {n} [{b[0]}, {b[1]}, {b[2]-b[0]}, {b[3]-b[1]}]")


def fires(f, clay, high):
    """the open end of every engine, out of the model; the painting may be a little flatter or higher than that"""
    k = (high-12)/(f.size[1]-12); J = json.load(open(f'{WORK}/clay/{clay}.json')); print('    fires', [[round(f.at(x, y)[0]), round(6+(f.at(x, y)[1]-6)*k), round(r*f.k*1.0)] for x, y, r in J['fires']])


def one(name, clay, x, wide=1200, im=None):
    im = im or largest(sheet(name)); f = Fit(im, wide); w = f.whole(im); save(w, f'{name}-ink', ART); fires(Fit(load(f'{WORK}/clay/{clay}.png'), wide), clay, w.height); halves(w, f'{name}-ink', x); return f


def sawline(): f = one('sawline', 'sawline_a', 560); print('    wheel', f.at(200, 760), 'axle', f.at(255, 700))
def anvil(): one('anvil', 'anvil_a', 620, 1100)
def leech(): f = one('leech', 'leech_a', 560); print('    tip', f.at(14, 502), 'belly', f.at(1110, 455), round(300*f.k), round(290*f.k))
def khan(): one('khan', 'khan_a', 470, 1000)


def sons():
    im = sheet('sons')
    for n, b in (('a', (0, 0, 780, 440)), ('b', (780, 0, 1672, 440)), ('c', (0, 440, 780, 941)), ('d', (780, 440, 1672, 941))): c = largest(im.crop(b)); f = Fit(c, 900); w = f.whole(c); save(w, f'son-ink-{n}', ART); halves(w, f'son-ink-{n}', 420)


def kennel():
    im = sheet('kennel'); keel = largest(im.crop((0, 0, 1672, 500))); hound = largest(im.crop((440, 540, 1240, 860))); racks = [(410, 473), (602, 456), (791, 443), (975, 430), (1154, 416), (1326, 406)]
    # Six of the young ones hang in its clamps, each on the clamp of its own.
    q = Image.new('RGBA', (1672, 640), (0, 0, 0, 0)); q.paste(keel, (0, 0)); full = q.copy(); h = hound.crop(box(hound)); k = 214/h.width; h = h.resize((214, round(h.height*k)), Image.LANCZOS); a = np.asarray(h).astype(float); a[..., :3] = np.clip((a[..., :3]-128)*1.35+104, 0, 255); h = lined(Image.fromarray(a.astype(np.uint8), 'RGBA'), 2)     # small as they are their pen lines are laid down once more
    for x, y in racks[::-1]: full.alpha_composite(h, (round(x-86), round(y-14)))
    full.alpha_composite(q); f = Fit(full); w = f.whole(full); e = f.whole(q); save(w, 'kennel-ink', ART); save(e.crop((0, 1, e.width, e.height)), 'kennel-ink-empty', ART); halves(e, 'kennel-ink', 560); fires(Fit(load(f'{WORK}/clay/kennel_a.png')), 'kennel_a', w.height)
    X = [f.at(x, y)[0] for x, y in racks]; print('    at', [0]+[round((a+b)/2) for a, b in zip(X, X[1:])]+[1200], 'sits', round(sum(f.at(x, y+34)[1] for x, y in racks)/6), 'racks', [round(x) for x in X], 'bow', f.at(24, 370))
    # A Hound: its two jaws turn about one hinge.
    o = (440, 540); P = lambda *p: [(x-o[0], y-o[1]) for x, y in p]; f = Fit(hound, 800); up = P((484, 672), (538, 600), (712, 565), (852, 578), (902, 620), (896, 652), (864, 650), (857, 693), (530, 714), (484, 692)); low = P((484, 704), (530, 715), (857, 694), (852, 724), (878, 738), (888, 792), (870, 806), (735, 828), (564, 818), (484, 724))
    save(f.whole(hound), 'hound-ink-page', ART); save(f.whole(keep(hound, up)), 'hound-ink-up', ART); save(f.whole(keep(hound, low)), 'hound-ink-low', ART); save(f.whole(keep(keep(keep(hound, up, out=True), low, out=True), P((846, 540), (1240, 540), (1240, 860), (846, 860)))), 'hound-ink', ART); halves(f.whole(hound), 'hound-ink', 470); print('    hinge', f.at(860-o[0], 705-o[1]), 'high', f.size[1], 'fire', f.at(1166-o[0], 672-o[1]))


def strongarm():
    im = largest(sheet('strongarm')); f = Fit(im, 1300); up = [(10, 360), (40, 336), (70, 300), (275, 262), (440, 280), (494, 328), (500, 396), (480, 414), (366, 428), (364, 452), (118, 486), (10, 446)]; low = [(160, 690), (342, 452), (398, 414), (452, 452), (482, 436), (505, 428), (536, 446), (540, 482), (402, 642), (292, 770), (228, 776), (160, 704)]
    beam = [(396, 294), (438, 280), (548, 262), (700, 160), (770, 100), (796, 128), (836, 156), (860, 258), (800, 306), (742, 288), (640, 366), (578, 404), (578, 446), (550, 474), (530, 445), (455, 470), (392, 440)]
    jaws = [keep(im, up), keep(im, low)]; fore = keep(keep(keep(im, beam), up, out=True), low, out=True); hull = largest(keep(keep(keep(keep(im, up, out=True), low, out=True), beam, out=True), [(370, 270), (742, 286), (724, 322), (742, 350), (735, 366), (560, 490), (370, 490)], out=True)); fore = largest(fore)
    save(f.whole(im), 'strongarm-ink-page', ART); [save(f.whole(q), f'strongarm-ink-{n}', ART) for q, n in ((jaws[0], 'up'), (jaws[1], 'low'), (fore, 'beam'))]; save(f.whole(hull), 'strongarm-ink', ART); halves(f.whole(im), 'strongarm-ink', f.at(980, 0)[0]); fires(Fit(load(f'{WORK}/clay/strongarm_a.png'), 1300), 'strongarm_a', f.size[1]); print('    elbow', f.at(912, 204), 'hinge', f.at(480, 402), 'grip', f.at(262, 500), 'high', f.size[1])
    # What it has taken: the hand that hung in the old one's loop, in the steel blue of her new arms, and drawn round.
    h = load(f'{ART}/hand-hang.webp'); a = np.asarray(h).astype(float); g = a[..., :3].mean(-1, keepdims=True)/205; a[..., :3] = np.clip(g*np.array([112, 118, 146]), 0, 255); save(lined(Image.fromarray(a.astype(np.uint8), 'RGBA'), 3), 'strongarm-ink-hand', ART)


def haul():
    im = sheet('haul'); rail = largest(im.crop((0, 0, 1672, 450))); q = Image.new('RGBA', im.size, (0, 0, 0, 0)); q.paste(rail, (0, 0)); f = Fit(q, 1900); w = f.whole(q); hook = [(205, 288), (292, 288), (292, 436), (205, 436)]
    save(w, 'haul-ink-page', ART); h, at = f.close(keep(q, hook)); save(h, 'haul-ink-hook', ART); hull = f.whole(keep(q, hook, out=True)); save(hull, 'haul-ink', ART); halves(hull, 'haul-ink', f.at(1010, 0)[0]); fires(Fit(load(f'{WORK}/clay/haul_a-hull.png'), 1900), 'haul_a', w.height)
    eye = f.at(258, 306); print('    hook lies', at, 'its eye', [round(eye[0]-at[0]), round(eye[1]-at[1])], 'at', eye, 'the others', [f.at(x, 418) for x in (507, 753, 1008)], 'bow', f.at(26, 230), 'high', f.size[1])
    # Its loads, in the places of the bulbs of the old one: 300 x 332, hung up at the top; and paler while they are still far down the line.
    for n, b in (('fruit-box', (10, 460, 500, 941)), ('fruit-blood', (520, 460, 1010, 941)), ('fruit-grip', (1030, 460, 1660, 941))):
        c = largest(im.crop(b)); c = c.crop(box(c)); k = min(296/c.width, 326/c.height); c = c.resize((round(c.width*k*2), round(c.height*k*2)), Image.LANCZOS); o = Image.new('RGBA', (600, 664), (0, 0, 0, 0)); ring = np.where(np.asarray(c)[6:26, :, 3].max(0) > 90)[0].mean(); o.alpha_composite(c, (max(0, min(600-c.width, round(300-ring))), 2)); save(o, f'{n}.ink', ART)
        a = np.asarray(o).astype(float); a[..., :3] = a[..., :3]*.5+np.array([226, 214, 216])*.5; save(Image.fromarray(a.astype(np.uint8), 'RGBA'), f'{n}-green.ink', ART)


def shieldwall():
    """registered on the clay: the bare frame, and each shield by itself, out of the painting of all of them"""
    def on(n, lay):
        J = json.load(open(f'{WORK}/paint/lay/{lay}.png.lay.json'))['parts'][0]; im = largest(sheet(n)); b = box(im); x0, y0, x1, y1 = J['box']; K = 1.3; o = Image.new('RGBA', (round(J['frame'][0]*K), round(J['frame'][1]*K)), (0, 0, 0, 0)); o.paste(im.crop(b).resize((round((x1-x0)*K), round((y1-y0)*K)), Image.LANCZOS), (round(x0*K), round(y0*K))); return o, K
    full, K = on('shieldwall', 'shieldwall'); bare, _ = on('shield-hull', 'shield-hull'); f = Fit(full, 1100); save(f.whole(full), 'shieldwall-ink-page', ART); hull = f.whole(bare); save(hull, 'shieldwall-ink', ART); halves(hull, 'shieldwall-ink', 640)
    # Read off the painting, each with its rim: from the bow on, row by row.
    ring = [(707+151*math.cos(t), 473+148*math.sin(t)) for t in np.linspace(0, 2*math.pi, 40)]
    S = [[(325, 12), (380, 6), (617, 32), (620, 60), (625, 90), (585, 95), (592, 130), (575, 165), (545, 200), (555, 235), (535, 275), (520, 305), (440, 295), (350, 285), (335, 270), (330, 255), (312, 200), (300, 190), (300, 175), (315, 165)],
         [(590, 82), (722, 38), (770, 32), (872, 98), (866, 130), (860, 345), (845, 363), (830, 355), (720, 338), (580, 326), (570, 318), (572, 300), (543, 198), (585, 105)],
         [(875, 90), (935, 65), (1190, 96), (1222, 132), (1215, 360), (1165, 385), (1135, 406), (1110, 402), (880, 374), (863, 345), (866, 110)],
         [(325, 283), (345, 288), (400, 292), (530, 305), (560, 300), (556, 345), (568, 370), (565, 450), (572, 565), (560, 592), (525, 586), (310, 546), (282, 546), (274, 530), (290, 510), (312, 360), (318, 305)],
         ring,
         [(852, 365), (870, 362), (1140, 395), (1211, 396), (1204, 625), (1160, 640), (1100, 652), (1020, 669), (905, 646), (860, 590), (852, 560)],
         [(290, 548), (310, 545), (540, 578), (560, 580), (606, 575), (600, 600), (565, 640), (552, 660), (552, 765), (557, 800), (470, 846), (455, 850), (280, 796), (277, 775), (295, 600)],
         [(620, 590), (640, 605), (740, 612), (765, 610), (830, 690), (846, 720), (832, 830), (832, 850), (790, 886), (750, 901), (590, 871), (585, 850), (548, 770), (552, 650), (600, 605)],
         [(838, 638), (855, 630), (1120, 690), (1174, 700), (1166, 872), (1140, 921), (1110, 941), (1085, 941), (815, 886), (811, 870), (830, 790)]]
    im = largest(sheet('shieldwall')); B = box(im); J = json.load(open(f'{WORK}/paint/lay/shieldwall.png.lay.json'))['parts'][0]; bx = J['box']; at = []
    for i, q in enumerate(S):
        w = f.whole(keep(full, [((bx[0]+(x-B[0])*(bx[2]-bx[0])/(B[2]-B[0]))*K, (bx[1]+(y-B[1])*(bx[3]-bx[1])/(B[3]-B[1]))*K) for x, y in q])); b = box(w); save(w.crop(b), f'shieldwall-ink-{i}', ART); at.append([b[0], b[1], b[2]-b[0], b[3]-b[1]])
    print('    at', at, 'high', f.size[1]); J = json.load(open(f'{WORK}/clay/shieldwall_a.json')); print('    fires', [[round(v) for v in (*f.at(x*K, y*K), r*K*f.k)] for x, y, r in J['fires']])


def loose():
    """what comes off the Shieldwall, in the places of the sheet that the old one had for its glass and its trees (splinter.ts): broken shields, corners of its frame, and lumps of both"""
    im, bare = largest(sheet('shieldwall')), largest(sheet('shield-hull')); c = lambda q, turn=0, of=im: piece(of, q, turn, 4); P = [((0, 0, 208, 138), c([(690, 60), (850, 125), (838, 330), (760, 225), (600, 200), (640, 120)])), ((212, 0, 99, 142), c([(360, 40), (540, 60), (500, 180), (440, 290), (350, 270), (375, 160)])), ((315, 0, 205, 109), c([(885, 120), (1130, 145), (1120, 250), (960, 230), (890, 330)], 10)), ((524, 0, 178, 137), c([(870, 390), (1130, 425), (1000, 520), (1010, 640), (915, 640), (930, 480)])), ((706, 0, 121, 139), c([(300, 570), (530, 600), (440, 700), (380, 820), (290, 780), (330, 690)])), ((831, 0, 186, 131), c([(575, 460), (690, 340), (820, 420), (760, 500), (770, 600), (650, 590)], -12)),
        ((0, 146, 230, 181), c([(203, 28), (240, 20), (470, 55), (470, 105), (260, 80), (250, 300), (203, 300)], 0, bare)), ((234, 146, 181, 184), c([(860, 720), (985, 740), (985, 610), (960, 560), (905, 600), (900, 880), (985, 930), (700, 880), (690, 830), (860, 860)], 0, bare)), ((419, 146, 173, 213), c([(1020, 200), (1180, 230), (1160, 420), (1000, 380)], 20)), ((596, 146, 213, 209), c([(850, 680), (1110, 720), (1080, 900), (960, 820), (840, 870)])), ((813, 146, 161, 220), c([(600, 620), (760, 630), (820, 740), (700, 800), (720, 880), (590, 850)]))]
    size = Image.open(f'{ART}/pieces-glass.webp').size; save(lay(size, [(q, (x+3, y+3, x+w-3, y+h-3), 'in') for (x, y, w, h), q in P], 1), 'pieces-glass.ink', ART)


def iron():
    """what the Shieldwall throws, in the place of the old one's planters (look/missile.ts): plates as thick as a house, still strapped together; and what that breaks into"""
    im = largest(sheet('anvil')); block = keep(im, [(285, 40), (480, 5), (565, 28), (905, 105), (965, 190), (1106, 262), (1106, 336), (1050, 345), (1052, 640), (1106, 690), (1106, 775), (930, 825), (885, 872), (730, 948), (380, 805), (285, 690), (285, 598), (330, 580), (330, 300), (285, 272)]); q = block.rotate(68, expand=True, resample=Image.BICUBIC); q = lined(q.crop(box(q)), 3)
    save(lay((324, 300), [(q, (3, 22, 321, 278), 'in')]), 'planter.ink', ART); c = lambda p, turn, of=im: piece(of, p, turn, 5)
    front = c([(330, 180), (640, 250), (640, 860), (330, 700)], 68); slab = c([(700, 60), (900, 110), (880, 800), (745, 800)], 75); strap = c([(290, 190), (610, 280), (1106, 262), (1106, 336), (640, 370), (290, 270)], 30); wall = largest(sheet('shieldwall')); a, b = piece(wall, [(890, 120), (1180, 145), (1170, 360), (960, 375), (1000, 250)], 0, 5), piece(wall, [(585, 640), (740, 640), (800, 720), (740, 880), (600, 850)], 20, 5)
    save(lay((834, 273), [(front, (2, 2, 236, 271), 'in'), (slab, (243, 2, 357, 152), 'in'), (strap, (364, 2, 473, 132), 'in'), (a, (480, 2, 638, 119), 'in'), (b, (645, 2, 832, 130), 'in')]), 'planter-broken.ink', ART)


if __name__ == '__main__':
    for n in names: print(n); globals()[n]()
