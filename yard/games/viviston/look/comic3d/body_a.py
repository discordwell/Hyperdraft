# Body A: the living one. A sperm whale of 100 units (250 m) with five doors in each flank and her arms folded along her back.
# python3 body_a.py  -> mesh/a-*.npz (parts), a.json (places)
import sys, json; from sdf import *
HERE = __file__.rsplit('/', 1)[0] if '/' in __file__ else '.'
#            x     top   bot    w     n   nb
B = Keys([(-53, 6.4, 4.9, .8, 2, 2), (-47, 6.8, 3.5, 1.7, 2, 2), (-41, 7.6, 1.4, 2.7, 2.1, 2), (-34, 9.0, -1.9, 4.2, 2.2, 2.1), (-25, 11.1, -5.5, 6.5, 2.3, 2.2), (-15, 12.5, -8.3, 8.5, 2.4, 2.3), (-4, 13.2, -10.0, 10.0, 2.5, 2.4),
          (8, 13.4, -10.8, 10.9, 2.6, 2.4), (19, 13.1, -10.8, 10.9, 2.7, 2.4), (28, 13.3, -10.0, 10.2, 2.9, 2.4), (37, 13.6, -8.6, 9.5, 3.1, 2.5), (45, 13.3, -7.0, 8.8, 3.3, 2.7), (50, 12.0, -5.2, 7.4, 3.2, 2.7), (52.3, 9.8, -3.0, 5.2, 2.7, 2.5), (53.4, 7.8, -.6, 3.3, 2.3, 2.3), (54.0, 5.2, 2.2, 1.2, 2, 2), (54.15, 4.0, 3.4, .2, 2, 2)])
PITCH, WIDE = 9.7, 7.9
BAYS = [18.6 - i*PITCH for i in range(5)]                      # the middle of each bay at the band, from her bow
RIBS = [x - PITCH/2 for x in BAYS]                             # behind each bay its rib, as in the game
LEAN = .17                                                     # ribs leave the band upright and sweep back above and below: under thrust they are pulled, not bent
back_ = lambda z: -LEAN*np.maximum(np.abs(np.asarray(z, float))-2.0, 0)
STRIP = lambda x: (2.9 - .028*(18-x), -2.3 + .03*(18-x))      # top and bottom of the band along her middle
def room(i):
    x = BAYS[i]; t, b = (float(v) for v in B(np.array(x))[:2]); st, sb = STRIP(x); return x, t, b, st, sb
def high(i): x, t, b, st, sb = room(i); return (st, t-3.8+.25*i)
def low(i): x, t, b, st, sb = room(i); return (max(b+(1.7, 1.7, 1.7, 1.5, 1.6)[i], sb-5.4), sb)
def at(x, z, side, out=0.):
    """a point on her flank"""
    t, b, w, n, nb = (float(v) for v in B(np.array(float(x)))); zc, h = (t+b)/2, (t-b)/2; q = min(abs(z-zc)/h, .999); N = n if z > zc else nb; return V(x, side*(w*(1-q**N)**(1/N)+out), z)

def trunk(h):
    F = Field((-62, -17, -16), (57, 17, 18), h); F.loft(B, -53, 54.2, 0)
    # flukes, small, a little lifted; the hump and the knuckles behind it
    for s in (1, -1):
        F.tube(spline([(-47.0, 0, 5.4), (-50.0, s*2.8, 5.4), (-52.2, s*7.0, 5.5), (-55.0, s*11.2, 5.7), (-59.4, s*15.0, 6.0)], 8), [1.8, 3.5, 3.5, 2.5, .22], 2.0, ((0, 0, 1), .2))
    for x, r in ((-30.5, 1.5), (-34, 1.0), (-37, .85), (-39.8, .7), (-42.4, .6)): F.ball((x, 0, float(B(np.array(x))[0])-.35*r), (r*1.7, r*.9, r*1.15), 1.2)
    # the long narrow keel under her head, where a whale has its jaw: a bow door for what is too long for a bay. Its line is straight and falls a little towards the eye: old and a little grim
    F.tube(spline([(22, 0, -10.0), (31, 0, -9.7), (40, 0, -8.6), (46.6, 0, -7.0)], 6), [2.6, 2.9, 2.5, 1.6], .5, ((0, 0, 1), .75))
    for s in (1, -1): F.tube(spline([(25.5, s*7.4, -7.9), (30, s*6.5, -8.0), (36, s*5.1, -7.3), (42, s*3.7, -6.3), (47.6, s*2.0, -5.0), (49, 0, -4.7)], 6), .36, .45, how=-1)
    # two mouths of the engine at the root of the tail, one to each side, with a lip of horn
    for s in (1, -1):
        F.tube(spline([(-31, s*3.3, 2.2), (-37, s*3.5, 3.0), (-42, s*3.2, 3.9)], 5), [.9, 1.75, 1.6], 1.8); F.tube([(-41.0, s*3.25, 3.75), (-45, s*3.2, 4.2)], [.95, 1.3], .35, how=-1)
    # creases where head and body meet, and along the flank behind the last bay
    for s in (1, -1):
        for z, n in ((8.6, 6.5), (6.2, 8), (3.6, 7), (-1.4, 5)): F.tube([at(x, z-.05*(x-25)+.25*np.sin(x*.7+z), s, .12) for x in np.linspace(25.2, 25.2+n, 9)], [.1, .2, .26, .28, .26, .22, .18, .12, .05], .3, how=-1)
        for z in (7.2, 5.0, 2.6): F.tube([at(x, z*(1-.012*(-30-x))+.2*np.sin(x*.6+z), s, .1) for x in np.linspace(-28.2, -38, 9)], [.08, .18, .22, .24, .22, .2, .16, .1, .05], .3, how=-1)
    # the band along her middle, and a swelling over each rib from belly to back; shoulders where the arms grow
    for s in (1, -1):
        F.tube([at(x, sum(STRIP(x))/2, s, -1.25) for x in np.linspace(24.5, -37, 22)], [1.6, 2.4]+[2.6]*12+[2.3, 2.0, 1.7, 1.4, 1.1, .9, .7, .4], 1.4)
        for x in RIBS+[BAYS[0]+PITCH/2]:
            t, b = (float(v) for v in B(np.array(x))[:2]); F.tube([at(x+back_(z), z, s, -.95) for z in np.linspace(b+2.2, t-1.1, 12)], [.7, 1.1, 1.3, 1.4, 1.5, 1.5, 1.4, 1.3, 1.25, 1.2, 1.2, 1.1], 1.1)
    for x in RIBS: F.ball((x+back_(12), 0, float(B(np.array(x))[0])-.4), (2.1, 3.6, 1.5), 1.8)
    return F

def slot(F, i, z0, z1, g, grow=0.):
    """distance to the shape of an opening, seen from the side: an arch, round at the outer end, square on the band"""
    x = BAYS[i]; m = (z0+z1)/2; Z = F.ax[2]; X = F.ax[0][:, None]-x-back_(Z)[None, :]; Z = Z[None, :]-m; r = np.where(Z*g > 0, 2.5, .9); w, h = WIDE/2+grow, (z1-z0)/2+grow
    p, q = np.abs(X)-w+r, np.abs(Z)-h+r; return (np.sqrt(np.maximum(p, 0)**2+np.maximum(q, 0)**2)+np.minimum(np.maximum(p, q), 0)-r)[:, None, :].astype(np.float32)
def doors(F, i, grow=0., k=.6):
    for (z0, z1), g in ((low(i), -1), (high(i), 1)): F.cut((slice(None),)*3, np.broadcast_to(slot(F, i, z0, z1, g, grow), F.D.shape), k)
def lips(F, i):
    skin = F.D.copy(); far = np.abs(F.ax[1])[None, :, None] < 3
    for (z0, z1), g in ((low(i), -1), (high(i), 1)): F.join((slice(None),)*3, (np.hypot(slot(F, i, z0, z1, g)-.3, skin+.15)-.38+9*far).astype(np.float32), .5)
def eye(F, p, n, r):
    """an eye set deep between two heavy lids; p on the skin, n outward"""
    p, n = V(*p), unit(n); t = unit(V(1, 0, 0)-n*n[0]); u = np.cross(n, t); u = u*np.sign(u[2]); t2 = unit(t+.16*u); u2 = np.cross(n, t2); u2 = u2*np.sign(u2[2]); R = np.array([t2, n, u2])
    F.ball(p-n*.35*r, (2.1*r, 1.0*r, 1.45*r), 1.3*r, R); F.ball(p+n*.05*r+u*1.0*r, (1.75*r, .85*r, .42*r), .5*r, R); F.ball(p+n*.8*r-u*.05*r, (1.35*r, 1.0*r, .66*r), .22*r, R, how=-1)

def back(F, i, k=.5):
    """the opening over a bay"""
    x = BAYS[i]; t, _, w = (float(v) for v in B(np.array(x))[:3]); F.box((x+float(back_(t)), 0, t+.6), (WIDE/2, w*.76, 3.9), .8, k, how=-1, shear=-LEAN)

def reach(a, c, up, l1, l2):
    """the elbow between shoulder a and wrist c, on the side `up`"""
    a, c = V(*a), V(*c); d = c-a; L = min(np.linalg.norm(d), l1+l2-.05); d = unit(d); c = a+d*L; x = (l1*l1-l2*l2+L*L)/(2*L); u = V(*up); u = unit(u-d*(u@d)); return a+d*x+u*np.sqrt(max(l1*l1-x*x, 0)), c

def crane(root, elbow, wrist, d, up, s=1.2, curl=.5, thumb=1, close=0., h=.15, heel=3.4, bends=None):
    """an arm as a crane: a pillar, a jib over it with a heel behind the joint, and from the heel a free sinew down to the pillar's foot"""
    a, b, c = (np.asarray(v, float) for v in (root, elbow, wrist)); e1, e2 = unit(b-a), unit(c-b); L1, L2 = np.linalg.norm(b-a), np.linalg.norm(c-b); H = b-e2*heel*s+e1*.5*s
    P = np.array([a-e1*4, b, c, c+unit(d)*8.5*s, H]); F = Field(P.min(0)-3.6*s, P.max(0)+3.6*s, h)
    F.tube(spline([a-e1*2, a+e1*L1*.12, a+e1*L1*.4, a+e1*L1*.75, b], 6), np.array([2.35, 1.9, 1.32, 1.02, .98])*s, .8)          # the pillar, broad at the foot
    F.ball(b, 1.08*s, .8)
    n = unit(np.cross(e2, np.cross(e1, e2))); n = n if n@e1 > 0 else -n                                                          # the jib bows up a little
    F.tube(spline([H, b+n*.15*s, b+e2*L2*.35+n*.75*s, b+e2*L2*.72+n*.42*s, c], 7), np.array([.6, 1.08, .98, .7, .62])*s, .8)
    foot = a+unit(H-b)*1.7*s+e1*L1*.06; F.tube(spline([H-e2*.1, H*.5+foot*.5+unit(H-b)*.05, foot], 6), np.array([.5, .27, .7])*s, .55)  # the sinew
    F.tube(spline([a+e1*L1*.42+e2*.9*s, b*.62+a*.38+e2*1.9*s, b+e2*L2*.27-n*.55*s], 6), np.array([.5, .3, .42])*s, .4)            # the short one that lowers the jib
    fingers(F, c, d, up, s, curl, thumb=thumb, close=close, bends=bends); return F.mesh(.45)

L1, L2 = 11.0, 18.0
QUAY = (22.5, -20.5, -2.6)                                    # the box over the quay, her deck lies 7.6 under her middle
WORK = (14.5, -15.5, 14.5)                                     # the box in the air, before the open bay
def root(i): x = RIBS[i]; t = float(B(np.array(x))[0]); return V(x+float(back_(13)), 0, t+.2)
def pose(i, how):
    r = root(i); s = -1 if i % 2 == 0 else 1                      # the first, the third and the fifth sleep on the side we see
    if how == 'fold':                                          # the pillar back along her spine, the jib forward again beside it, the hand flat on her
        t = lambda x: float(B(np.array(max(x, -36.)))[0]); L = 9.6; b = V(r[0]-L, 2.0*s, t(r[0]-L)+.55); c = V(b[0]+13.6, 5.3*s, t(b[0]+13)-.75); return dict(root=r+V(0, .8*s, -.9), elbow=b, wrist=c, d=(1, .03*s, 0), up=(0, s*.5, 1), curl=.1, thumb=-s, s=.98, heel=1.6)
    if how == 'stand':                                         # a row of harbour cranes, pillars upright, jibs out over her side, hands hanging
        lean = [.6, -1.6, -.4, -2.2, -3.2][i]; b = r+V(lean, 1.0, L1); far = [-.80, -.55, -.86, -.5, -.72][i]; aim = [.5, .72, -.35, .62, -.62][i]; c = b+unit((aim, far, -.02-.12*(i % 2)))*L2*(.96, .9, 1, .86, .95)[i]; return dict(root=r, elbow=b, wrist=c, d=(.05*aim, -.08, -1), up=unit((aim, far, 0)), curl=(.34, .5, .42, .3, .46)[i], thumb=1 if i % 2 else -1, s=1.22)
def gripping(r, c, crate, s=1.12, L1=L1, L2=L2, heel=3.4, bend=(0, 0, 1)):
    """the arm that has a container by its edges from above: c its middle, crate its size"""
    s = max(s, crate[0]/3.35); w = V(c[0]-crate[0]/2-.25, c[1], c[2]+crate[2]/2+.62*s); r = V(*r); b, _ = reach(r, w, bend, L1, L2); return dict(root=r, elbow=b, wrist=w, d=(1, 0, -.03), up=(0, 0, 1), curl=.2, thumb=1, s=s, heel=heel, bends=(.42, 1.05, .15))
if __name__ == '__main__':
    h = float(sys.argv[1]) if len(sys.argv) > 1 else .3
    F = trunk(h)
    for s in (1, -1):
        eye(F, at(28.2, -4.4, s), (.05, s, -.25), 1.2)
        for x in RIBS: F.ball(at(x+.1, .4, s, .75), (.75, .5, .6), .7)
        F.ball(at(42, 5.4, s, -.1), (.8, .5, .65), .7); F.ball(at(-33, 3.6, s, -.1), (.7, .5, .55), .7)
    for i in range(5): lips(F, i)
    for i in range(5): doors(F, i)
    parts = {'fight': F.mesh(.6)}; E2 = F.D.copy()
    for i in range(5): back(F, i)
    parts['load'] = F.mesh(.6)
    C = trunk(h); C.D += .9; parts['core'] = C.mesh(.4)
    # what shuts: the same skin again, as leaves that fit the holes
    for name, hole in (('side', doors), ('back', back)):
        for i in range(5):
            G = Field((BAYS[i]-8, -17, -14), (BAYS[i]+6, 17, 16), h*.7); S = G.D
            K = Field.__new__(Field); K.__dict__.update(G.__dict__); K.D = np.full(G.n, 9., np.float32); K.loft(B, -60, 60, 0, grow=.12); skin = np.maximum(K.D, -(K.D+1.0))
            H = Field.__new__(Field); H.__dict__.update(G.__dict__); H.D = np.full(G.n, -9., np.float32)
            (doors(H, i, -.12, .3) if name == 'side' else back(H, i, .3)); hollow = -H.D+(.14 if name == 'back' else 0)
            X = G.ax[0][:, None, None]-back_(G.ax[2])[None, None, :]-BAYS[i]
            for q, w in ((0, -1), (1, 1)):
                G.D = np.maximum(np.maximum(skin, hollow), (w*-X+.09).astype(np.float32)); parts[f'{name}{i}{q}'] = G.mesh(.4)
    save(f'{HERE}/mesh/a-body.npz', parts); np.save(f'{HERE}/mesh/a-keys.npy', B(np.linspace(-52, 51.4, 400)))
    json.dump({'work': WORK, 'quay': QUAY, 'bays': [room(i) for i in range(5)], 'high': [high(i) for i in range(5)], 'low': [low(i) for i in range(5)], 'ribs': RIBS, 'lean': LEAN, 'crate': [3.55, 13, 4.5], 'berths': [(BAYS[i]+(q-.5)*3.75+float(back_(z)), 0, z) for lv in (low, high) for i in range(5) for q in (0, 1) for z in [lv(i)[0]+.22+2.25]], 'roots': [root(i).tolist() for i in range(5)]}, open(f'{HERE}/mesh/a.json', 'w'))
    save(f'{HERE}/mesh/a-arms.npz', {f'{how}{i}': crane(**pose(i, how)) for how in ('fold', 'stand') for i in range(5)} | {'quay0': crane(**gripping(root(0), QUAY, (3.55, 13, 4.5), 1.1, L1, L2, heel=3.6, bend=(.1, -.5, 1))), 'work1': crane(**gripping(root(1), WORK, (3.55, 13, 4.5)))})
