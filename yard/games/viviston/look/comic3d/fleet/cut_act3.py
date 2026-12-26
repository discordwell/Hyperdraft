# The Court from its painted sheets into the game. python3 cut_act3.py WORK ART name ... Each sheet holds parts of several ships; paint/lay/courtN.png.lay.json says which, and where each stood in its clay.
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from pieces import *; from scipy import ndimage as nd
WORK, ART, *names = sys.argv[1:]; STONE = dict(dark=(38, 33, 44), raw=(236, 234, 226)); K = .8; SHEETS = {}


def part(ship, name):
    """one painted part in the frame of its clay (K times as fine), and its box there"""
    for n in (1, 2, 3, 4):
        J = json.load(open(f'{WORK}/paint/lay/court{n}.png.lay.json'))
        for q in J['parts']:
            if os.path.basename(q['file']) != f'{ship}_a{"-"+name if name else ""}.png': continue
            if n not in SHEETS: im = load(f'{WORK}/cut/court{n}-sheet.png'); SHEETS[n] = im, nd.label(nd.binary_dilation(np.asarray(im)[..., 3] > 24, iterations=2))[0]
            im, lab = SHEETS[n]; x, y, w, h = q['at']; own = np.bincount(lab[y:y+h, x:x+w].ravel(), minlength=2); own[0] = 0; a = np.asarray(im).copy(); a[..., 3] = np.where(lab == own.argmax(), a[..., 3], 0); c = Image.fromarray(a, 'RGBA'); c = cold(c.crop(box(c)), wide=26, least=212); return c, q['box'], q['frame']
    raise KeyError(f'{ship} {name}')


def sized(c, w, h): return c.resize((max(1, round(w)), max(1, round(h))), Image.LANCZOS)


class Frame:
    """a ship laid together again, with room round it: left, up, right, down, in dots of the clay"""
    def __init__(s, ship, room=(0, 0, 0, 0), k=K): s.ship, s.room, s.k = ship, room, k; s.size = None
    def lay(s, name, at=(0, 0), grow=1., turn=0, c=None):
        im, b, fr = part(s.ship, name); im = c or im; w, h = (b[2]-b[0])*grow, (b[3]-b[1])*grow; s.size = s.size or (round((fr[0]+s.room[0]+s.room[2])*s.k), round((fr[1]+s.room[1]+s.room[3])*s.k)); q = sized(im, w*s.k, h*s.k); m = ((b[0]+b[2])/2+at[0]+s.room[0], (b[1]+b[3])/2+at[1]+s.room[1])
        if turn: q = q.rotate(turn, expand=True, resample=Image.BICUBIC)
        o = Image.new('RGBA', s.size, (0, 0, 0, 0)); x, y = round(m[0]*s.k-q.width/2), round(m[1]*s.k-q.height/2); o.paste(q, (x, y)); return o


def ship(name, body, pieces=(), x=.45, edge=6, behind=False):
    """the body, and in a second picture of the same size what moves on it, each where it hangs; and the halves of the body as it breaks"""
    both = body.copy(); [both.alpha_composite(p) for p in pieces]; b = box(both); b = (max(0, b[0]-edge), max(0, b[1]-edge), min(both.width, b[2]+edge), min(both.height, b[3]+edge)); cut = lambda im: im.crop(b); w = cut(body); save(w, f'{name}-ink', ART); out = []
    if pieces:
        o = Image.new('RGBA', w.size, (0, 0, 0, 0)); [o.alpha_composite(cut(p)) for p in pieces]; save(o, f'{name}-ink-over', ART); page = cut(both)
        if behind: page = o.copy(); page.alpha_composite(w)
        save(lined(page, 5), f'{name}-ink-page', ART)                                           # on the chart it lies small over a pale city: there it needs a firmer line round it
        for p in pieces: q = box(cut(p)); out.append([q[0], q[1], q[2]-q[0], q[3]-q[1]])
    else: save(lined(w, 5), f'{name}-ink-page', ART)
    bb = box(w); print('  size', w.size, 'body', [bb[0], bb[1], bb[2]-bb[0], bb[3]-bb[1]], 'pieces', out)
    for q, n in zip(torn(w, bb[0]+x*(bb[2]-bb[0]), 7, 14, **STONE), ('bow', 'stern')): e = box(q); save(q.crop(e), f'{name}-ink-{n}', ART); print(f"    {n} [{e[0]}, {e[1]}, {e[2]-e[0]}, {e[3]-e[1]}]")
    return b


def at(f, b, x, y): return [round((x+f.room[0])*f.k-b[0], 1), round((y+f.room[1])*f.k-b[1], 1)]


def eclipse(): f = Frame('eclipse', k=.66); b = ship('eclipse', f.lay('hull'), [f.lay('sheet', (-300, 12))], .7); print('    goes', [round(v*f.k, 1) for v in (451+300, -44)])
def conclave(): f = Frame('conclave', (0, 40, 0, 0), .7); low = f.lay('low'); low.alpha_composite(f.lay('hull')); ship('conclave', low, [f.lay('up', (0, -10))]); print('    goes', [round(v*f.k, 1) for v in (4, 168)])


def champion():
    f = Frame('champion', k=.7); hull, bx, _ = part('champion', 'hull')
    # One sees through the hole in its plate: there the lance goes through, behind it.
    hull = keep(hull, [(58, 156), (91, 163), (91, 239), (58, 230)], out=True)
    b = ship('champion', f.lay('hull', c=hull), [f.lay('lance')], .5, behind=True); print('    goes', [round(v*f.k, 1) for v in (240, -14)])


def successor(): f = Frame('successor', k=.7); b = ship('successor', f.lay('')); print('    hole about', at(f, b, 760, 430))
def barrier(): f = Frame('barrier', k=.66); b = ship('barrier', f.lay('')); q = np.asarray(load(f'{ART}/barrier-ink.webp')).astype(int); l, n = nd.label((q[..., :3].max(-1) < 100) & (q[..., 3] > 200)); s = np.bincount(l.ravel()); print('    hollows', [[round(sum(v)) for v in ((o[1].start/2, o[1].stop/2), (o[0].start/2, o[0].stop/2))] for i, o in enumerate(nd.find_objects(l), 1) if s[i] > 1500])


def curfew():
    # The two blocks hang near the top of the rail, and run down along it, each on its side, turning with it.
    f = Frame('curfew', (0, 150, 0, 0), .62); c, r = (750, 700), 592; b1, bx, _ = part('curfew', 'block1'); mid = ((bx[0]+bx[2])/2, (bx[1]+bx[3])/2); put = lambda deg: (c[0]+r*math.cos(math.radians(deg))-mid[0], c[1]-r*math.sin(math.radians(deg))-mid[1])
    left = f.lay('block1', put(104), turn=-26); right = f.lay('block1', put(76), turn=26, c=b1.transpose(Image.FLIP_LEFT_RIGHT)); ship('curfew', f.lay('hull'), [left, right]); lo, hi = put(130), put(104); print('    goes', [round((lo[i]-hi[i])*f.k, 1) for i in (0, 1)], 'and mirrored; turns 26 degrees')


def clearance(): f = Frame('clearance', k=.8); ship('clearance', f.lay('hull'), [f.lay('block', (-128, 2), grow=1.7)]); print('    goes', [round(v*f.k, 1) for v in (590, -7)])     # it stands in the middle of its line, and runs along that to its end


def edict():
    f = Frame('edict', (0, 300, 60, 0), .66); hull = f.lay('hull'); q = np.asarray(hull)[..., 3]; X = round((750+0)*f.k); ys = np.where(np.diff((q[:, X] > 100).astype(int)))[0]; print('    edges down its middle', ys.tolist())
    ship('edict', hull, [f.lay('slab', (0, -565))]); print('    slab hangs 565 over the middle opening')


def auditor():
    """ten rods behind one bar; each is as long as it can be and still be hidden"""
    f = Frame('auditor', (0, 0, 0, 60), .72); bar = f.lay('hull'); rod, bx, fr = part('auditor', 'rod2'); rod = rod.crop((0, rod.height-round(rod.height*.49), rod.width, rod.height)); P = []
    for i in range(10): w, h = (bx[2]-bx[0]), (bx[3]-bx[1])*.49; q = sized(rod, w*f.k, h*f.k); o = Image.new('RGBA', bar.size, (0, 0, 0, 0)); o.paste(q, (round((156+128.6*i)*f.k), round((332-5.6*i-h)*f.k))); P.append(o)
    ship('auditor', bar, P, behind=True); print('    goes', [0, round(136*f.k, 1)])


def pardon(): f = Frame('pardon', k=.7); w = f.lay(''); b = ship('pardon', w)
def sentence():
    """twelve blocks in the measures of the old sheet (client/fight/blocks.ts), each with its front, its left side and its underside: the white, the hatching and the pen of the painted walls"""
    white = cold(load(f'{WORK}/paint/wall-middle.png')); band = white.crop((20, 824, 1650, 856)); reveal = load(f'{WORK}/paint/wall-middle-open.png').crop((250, 350, 266, 610)); W, H = 393, 363; S = Image.new('RGBA', (2358, 726), (0, 0, 0, 0)); Z = 2; pen = (38, 33, 44, 255)
    def clip(tex, q): m = Image.new('L', (W*Z, H*Z), 0); ImageDraw.Draw(m).polygon([(x*Z, y*Z) for x, y in q], fill=255); o = Image.new('RGBA', m.size, (0, 0, 0, 0)); o.paste(tex.resize(m.size, Image.LANCZOS).convert('RGB'), (0, 0), m); return o
    for i in range(12):
        face, side, low = [(28, 5), (389, 5), (389, 300), (28, 300)], [(28, 5), (28, 300), (3, 359), (3, 64)], [(28, 300), (389, 300), (363, 359), (3, 359)]; o = Image.new('RGBA', (W*Z, H*Z), (0, 0, 0, 0)); x = 60+(i*127) % 900; y = 20+(i*37) % 90
        shade = np.asarray(band.crop((x, 0, x+560, 32)).resize((W*Z, 32*Z*2), Image.LANCZOS)); shade = np.tile(shade, (6, 1, 1))[:H*Z]; low_ = np.clip(shade.astype(float)*np.array([.8, .84, .9, 1]), 0, 255).astype(np.uint8)
        for tex, q in ((white.crop((x, y, x+480, y+200)), face), (Image.fromarray(shade, 'RGBA'), side), (Image.fromarray(low_, 'RGBA'), low)): o.alpha_composite(clip(tex, q))
        d = ImageDraw.Draw(o)
        for q, wide in ((side, 5), (low, 5), (face, 6)): d.line([(a*Z, b*Z) for a, b in q+q[:2]], fill=pen, width=wide, joint='curve')
        d.line([(28*Z, 268*Z), (389*Z, 268*Z)], fill=pen, width=3); S.paste(o.resize((W, H), Image.LANCZOS), (i % 6*W, i//6*H))
    save(S, 'sentence-blocks.ink', ART); one = S.crop((0, 0, W, H)); save(one.resize((288, 266), Image.LANCZOS), 'sentence-block.ink', ART)
    all_ = Image.new('RGBA', (6*361+34, 2*295+66), (0, 0, 0, 0))
    for r in (0, 1):
        for c in range(5, -1, -1): all_.alpha_composite(S.crop((c*W, r*H, c*W+W, r*H+H)), (c*361, r*295))
    save(all_.resize((900, 267), Image.LANCZOS), 'sentence-page.ink', ART)


if __name__ == '__main__':
    for n in names: print(n); globals()[n]()
