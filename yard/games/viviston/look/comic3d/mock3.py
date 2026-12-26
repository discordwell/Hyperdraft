# The third mock, a busy moment. python3 mock3.py SKY.png OUT.png wide|phone [clay]: pieces from fight3/, or the clay itself while they are being painted
import sys, math; import numpy as np; from PIL import Image, ImageDraw, ImageFont; from scipy import ndimage as nd
INK, PAPER, RED = (38, 33, 44), (250, 238, 214), (184, 62, 48); PHONE = sys.argv[3] == 'phone'; CLAY = 'clay' in sys.argv; SW, SH = (844, 390) if PHONE else (1500, 811); S = 4 if PHONE else 2; W, H = SW*S, SH*S
sky = Image.open(sys.argv[1]).convert('RGB'); k = max(W/sky.width, H/sky.height); sky = sky.resize((round(sky.width*k), round(sky.height*k)), Image.LANCZOS).crop((0, 0, W, H)).convert('RGBA'); g = np.asarray(Image.open('../fight/today.png').convert('RGB')).astype(float); L = g.max(2)
font = lambda n: ImageFont.truetype('../fight/letters.ttf', round(n*S)); rng = np.random.default_rng(4)
def shadowless(im): b = im.getchannel('A').point(lambda a: 255 if a > 16 else 0).getbbox(); return im.crop(b)
def put(im, x, y, wide): k = wide*S/im.width; im = im.resize((round(im.width*k), round(im.height*k)), Image.LANCZOS); sky.alpha_composite(im, (round(x*S), round(y*S)))
def lay(a, colour): im = np.zeros((H, W, 4), np.uint8); im[..., :3] = colour; im[..., 3] = (np.clip(a, 0, 1)*255).astype(np.uint8); sky.alpha_composite(Image.fromarray(im, 'RGBA'))
def stamp(mask, colour, rim=0):
    """signs of today's picture as ink, with a rim of paper"""
    if rim: r = nd.gaussian_filter(nd.binary_dilation(mask > .45, iterations=rim).astype(float), 1.2); lay(r, PAPER)
    lay(mask, colour)
def part(x0, y0, x1, y1, lo=60, hi=130): m = np.zeros((H, W)); s = (slice(y0*S, y1*S), slice(x0*S, x1*S)); m[s] = np.clip((L[s]-lo)/(hi-lo), 0, 1); return m
def say(x, y, t, n, colour=INK, anchor='lm', rim=3.2):
    d = ImageDraw.Draw(sky)
    if rim: d.text((x*S, y*S), t, font=font(n), fill=colour, anchor=anchor, stroke_width=round(rim*S), stroke_fill=PAPER)
    d.text((x*S, y*S), t, font=font(n), fill=colour, anchor=anchor)
def hand(pts, w=1.6, colour=INK, wob=.7):
    """a line ruled by hand"""
    out = []
    for (a, b) in zip(pts, pts[1:]):
        n = max(2, int(math.dist(a, b)/22)); out += [(a[0]+(b[0]-a[0])*i/n+rng.normal()*wob*.35, a[1]+(b[1]-a[1])*i/n+rng.normal()*wob) for i in range(n)]
    out.append(pts[-1]); ImageDraw.Draw(sky).line([(x*S, y*S) for x, y in out], fill=colour, width=round(w*S), joint='curve')
paper = np.asarray(Image.open('../bodies/b-opening.png').convert('RGB').crop((0, 780, 1672, 935)).resize((W, 155*W//1672), Image.LANCZOS))
def strip(x0, y0, x1, y1, edges='b'):
    a, b, c, d = x0, y0, x1, y1; x0, y0, x1, y1 = (round(v*S) for v in (x0, y0, x1, y1)); sky.paste(Image.fromarray(paper[:y1-y0, :x1-x0]), (x0, y0))
    if 'b' in edges: hand([(a, d), (c, d)], 2.0)
    if 'a' in edges: hand([(a+2, b+2), (c-2, b+2), (c-2, d-2), (a+2, d-2), (a+2, b+2)], 2.0)
def drop(x, y, r):
    d = ImageDraw.Draw(sky); P = [(x*S, (y-1.75*r)*S)]+[((x+r*math.sin(t))*S, (y-r*math.cos(t))*S) for t in np.linspace(.85, 2*math.pi-.85, 50)]; d.polygon(P, fill=RED); d.line(P+P[:2], fill=INK, width=round(1.7*S), joint='curve')
def ring(x, y, r, n, t):
    d = ImageDraw.Draw(sky)
    for col, w in ((PAPER, 5.5), (INK, 2.2)):
        for i in range(n): a = 360*i/n-90+7; d.arc([(x-r)*S, (y-r)*S, (x+r)*S, (y+r)*S], a, a+360/n-14, fill=col, width=round(w*S))
    say(x, y-r, t, 26, anchor='mm')

U = 5.0 if PHONE else 10.4                                   # dots a unit of her
def clay(name):
    u = np.asarray(Image.open(f'lay/{name}.png').convert('RGB')).astype(int); a = np.abs(u-u[2, 2]).sum(2) > 20; return u, a
def nth(a, n):
    """the nth thing from the left; small crumbs do not count"""
    L_, k = nd.label(nd.binary_dilation(a, iterations=2)); big = [q for q in range(1, k+1) if (L_ == q).sum() > .004*a.size]; big.sort(key=lambda q: np.where((L_ == q).any(0))[0].mean()); return a & (L_ == big[n])
def piece(name, n=None):
    """a painted piece and where its clay stands in the clay picture; n: which of several, from the left"""
    u, a = clay(name); b = a if n is None else nth(a, n); ys, xs = np.where(b); B = (xs.min(), ys.min(), xs.max()+1, ys.max()+1)
    if CLAY: im = Image.fromarray(np.dstack([u, b*255]).astype(np.uint8), 'RGBA').crop(B)
    else:
        q = np.asarray(Image.open(f'{name}-cut.png').convert('RGBA')).copy(); m = q[..., 3] > 40
        if n is not None: m = nth(m, n); q[..., 3] = q[..., 3]*nd.binary_dilation(m, iterations=3)
        yy, xx = np.where(m); im = Image.fromarray(q).crop((xx.min(), yy.min(), xx.max()+1, yy.max()+1))
    return im, B
def at(im, x, y, wide, high=None): im = im.resize((round(wide*S), round((high or im.height*wide/im.width)*S)), Image.LANCZOS); sky.alpha_composite(im, (round(x*S), round(y*S)))
OX, OY = (402, 243) if PHONE else (760, 517)                 # where her rib in the middle, x 0 and z .4, stands on the stage
SC = {'bare': 1600/126, 'arms': 1600/78, 'work': 1600/48, 'boxes': 40}; CEN = {'bare': (-6.63, 1.5), 'arms': (3.2, .4), 'work': (1, None), 'boxes': (0, 0)}
DX = 0 if CLAY else .95      # the painter set the ribs a little nearer to her tail than the clay has them
import json; J = json.load(open('../mesh/b.json')); RIB = [12, 0, -12, -24, -36]; X = lambda x: OX+x*U; Y = lambda z: OY-(z-.4)*U
def ours(name, B, im, x0, z0):
    """a piece of hers: (x0, z0) is where the point that the clay picture calls 0,0 goes"""
    s = SC[name]; at(im, X(x0)+(B[0]-800)/s*U, Y(z0)+(B[1]-450)/s*U, (B[2]-B[0])/s*U, (B[3]-B[1])/s*U)
def seg(p, n=60): return p
def dash(P, col=RED, w=2.6, on=11, off=8, head=True):
    """the way of a blow, as a line of ink strokes with a point"""
    P = [np.array(p, float) for p in P]; Q = [((1-t)**2)*P[0]+2*(1-t)*t*P[1]+t*t*P[2] for t in np.linspace(0, 1, 220)]; d = ImageDraw.Draw(sky); s = 0; run = []; z = (.62 if PHONE else 1); on, off, w = on*z, off*z, w*(z if not PHONE else .75); runs = []
    for a, b in zip(Q, Q[1:]):
        s += np.linalg.norm(b-a)
        if s % (on+off) < on: run.append(b)
        elif run: runs.append(run); run = []
    for c, ww in ((PAPER, w+3.2*z), (col, w)):
        for r in runs:
            if len(r) > 1: d.line([(p[0]*S, p[1]*S) for p in r], fill=c, width=round(ww*S))
    if head: v = Q[-1]-Q[-8]; v /= np.linalg.norm(v); n = np.array([-v[1], v[0]]); e = Q[-1]; k = 13*z; T = [e+v*k*.4, e-v*k+n*k*.62, e-v*k-n*k*.62]; d.polygon([(p[0]*S, p[1]*S) for p in T], fill=col); d.line([(p[0]*S, p[1]*S) for p in T+T[:2]], fill=PAPER, width=round(1.4*S))
def ring2(x, y, r, n, done, t):
    """how firmly a ship is held: thin, behind it"""
    d = ImageDraw.Draw(sky); z = .7 if PHONE else 1
    for i in range(n):
        a = 360*i/n-90+5; full = i < done
        for c, w in ((PAPER, (6.4 if full else 3.6)*z), (INK, (3.6 if full else 1.3)*z)): d.arc([(x-r)*S, (y-r)*S, (x+r)*S, (y+r)*S], a, a+360/n-10, fill=c, width=max(1, round(w*S)))
F = .62 if PHONE else 1; num = lambda x, y, t, n=40, **k: say(x, y, t, n*(.68 if PHONE else 1), anchor='mm', rim=2.4 if PHONE else 3.2, **k)
# enemies: Grinder left, Raider in the middle, Snatcher right
E = {'grinder': (112, 42, 138), 'raider': (312, 42, 178), 'snatcher': (592, 38, 156)} if PHONE else {'grinder': (196, 76, 330), 'raider': (575, 74, 400), 'snatcher': (1052, 72, 345)}
hold, HB = piece('work', 0); HX, HZ = -DX+RIB[2]+12+1-1.2, J['roots'][2][2]+9; w = E['raider'][2]; E['raider'] = (X(HX)+((HB[0]+HB[2])/2-800)/SC['work']*U-.155*w, Y(HZ)+(HB[1]-450)/SC['work']*U-.235*w, w)
x, y, w = E['raider']; ring2(x+w*.52, y+w*.27, w*.29, 8, 3, '8')
for n in ('grinder', 'snatcher'): im, B = piece(n); at(im, *E[n])
r = Image.open('../fight/raider-b-cut.png').convert('RGBA')
# she, her boxes behind the ribs
bx, BB = [], [piece('boxes', i) for i in range(5)]
for k, (n, c) in enumerate(zip([0, 1, 2, 5, 7, 10, 11, 13, 15], [0, 1, 2, 3, 4, 1, 0, 3, 2])):
    bx_, by, bz = J['berths'][n]; im, B = BB[c]; ang = -math.degrees(math.atan(J['lean']))*.92*(1 if bz > 0 else -1); t = im.resize((round(J['crate'][0]*U*S), round(J['crate'][2]*U*S)), Image.LANCZOS).rotate(-ang if False else ang*-1, Image.BICUBIC, expand=True); sky.alpha_composite(t, (round(X(bx_-DX)*S-t.width/2), round(Y(bz)*S-t.height/2)))
def arm_low(i, k): x0 = [-28, -14, 0, 14, 28][k]; im, B = piece('arms', k); ours('arms', B, im, -DX+RIB[i]-x0+3.2-1.9+(.9 if i > 2 else 0), J['keel'][4-i]-6.5+.4-1.5+(1.2 if i == 4 else 0))
G, GB = piece('work', 1)
if not False: ours('work', HB, hold, HX, HZ); at(shadowless(r), *E['raider']); cutb = (HB[0], HB[1], HB[2], HB[1]+int((HB[3]-HB[1])*(.105 if not CLAY else .09))); ours('work', cutb, hold.crop((0, 0, hold.width, round(hold.height*(cutb[3]-cutb[1])/(HB[3]-HB[1])))), HX, HZ)
ours('work', GB, G, -DX+RIB[1]-8+1-.6, J['roots'][1][2]+9)
arm_low(4, 0); arm_low(3, 2); arm_low(0, 3)
im, B = piece('bare'); ours('bare', B, im, -6.63, 1.5)
if not CLAY: im = shadowless(Image.open('wound-cut.png').convert('RGBA'))
else: im = Image.new('RGBA', (60, 90), (150, 40, 40, 255))
at(im, X(-24-DX)-1.9*U, Y(.5)-3.0*U, 4.7*U, 6.1*U)
# the ways of the blows
g = E['grinder']; dash([(g[0]+g[2]*.30, g[1]+g[2]*.56), (g[0]+g[2]*.36, Y(18)), (X(-30), Y(13.5))]); s_ = E['snatcher']; dash([(s_[0]+s_[2]*.10, s_[1]+s_[2]*.52), (X(20), Y(25)), (X(14.6), Y(24.4))], (96, 88, 98))
# what is written
num(g[0]+g[2]*.13, g[1]+8*F, '22'); num(E['raider'][0]+E['raider'][2]*.08, max(E['raider'][1]+14*F, 42 if PHONE else 84), '36'); num(s_[0]+s_[2]*.30, s_[1]+10*F, '28')
num(X(-30)-30*F, Y(17.6), '11', 32, colour=RED); num(X(20), Y(22.2), '7', 32, colour=(96, 88, 98)); num(X(-24-DX)+3.9*U, Y(-1.5), '4', 27, colour=RED)
for i, t in ((4, '3'), (3, '5'), (0, '2')): num(X(RIB[i]-DX)+(2.6 if t == '3' else 1.9)*U, Y(J['keel'][4-i]-(11.8 if i else 11.8)), t, 31)
h = 30 if PHONE else 48; strip(0, 0, SW, h); z = h/54; d = ImageDraw.Draw(sky); drop(28*z, 32*z, 8.5*z); say(46*z, 29*z, '58', 29*z, rim=0); say(77*z, 31*z, '/70', 19*z, (110, 98, 104), rim=0); d.rectangle([112*z*S, 21*z*S, 206*z*S, 34*z*S], fill=(206, 96, 80)); hand([(112*z, 21*z), (226*z, 21*z), (226*z, 34*z), (112*z, 34*z), (112*z, 21*z)], 1.5, wob=.3)
cols = ['#cf5a3f', '#5b84a8', '#e0ac3c', '#d9cdb4', '#7f9159', '#5b84a8', '#cf5a3f', '#d9cdb4', '#e0ac3c']
for i in range(16):
    x = (250+i*27)*z; q = lambda v: v*z
    if i < 9: d.rectangle([x*S, q(18)*S, (x+q(23))*S, q(36)*S], fill=cols[i]); hand([(x, q(18)), (x+q(23), q(18)), (x+q(23), q(36)), (x, q(36)), (x, q(18))], 1.3, wob=.3)
    else: hand([(x, q(31)), (x, q(36)), (x+q(23), q(36)), (x+q(23), q(31))], 1.1, (120, 108, 112), wob=.3)
say(688*z, 29*z, '9', 27*z, rim=0); say(790*z, 29*z, 'day 2', 24*z, rim=0); say(930*z, 29*z, '39 lights', 24*z, rim=0)
drop(SW*.037, SH*.875, 19*F); say(SW*.037+30*F, SH*.868, '58', 50*F, rim=3.4*F+.6); say(SW*.03, SH*.95, 'Undo', 25*F+2)
bw, bh = (118, 30) if PHONE else (186, 44); strip(SW-bw-14, SH-bh-14, SW-14, SH-14, 'a'); say(SW-bw/2-14, SH-bh/2-14, 'End the turn', 16 if PHONE else 26, anchor='mm', rim=0)
sky.convert('RGB').resize((SW*(2 if PHONE else 1), SH*(2 if PHONE else 1)), Image.LANCZOS).save(sys.argv[2])
