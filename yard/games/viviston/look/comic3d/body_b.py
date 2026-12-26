# Body B: the lean one. A long ship with a whale's head, and round her long back an outer skeleton of bone that holds the containers. Her skin lies gathered along the ridge and is drawn over the cargo like a tarpaulin.
# python3 body_b.py [h] -> mesh/b-*.npz, b.json
import sys, json; from sdf import *; from body_a import crane, gripping, eye, HERE
# How the lengths are shared out: long bays, so that rib and rib lie as far apart as the game needs them (look/body), head and tail a little shorter for it.
M = lambda x: np.interp(x, [-64, -27.25, 21.25, 54], [-68, -36, 24, 52])
keys = lambda rows: Keys([(float(M(r[0])), *r[1:]) for r in rows])
#            x     top   bot    w     n   nb      the ship proper: head, long back, tail
B = keys([(-54, 4.9, 3.6, .7, 2, 2), (-48, 5.2, 2.3, 1.6, 2, 2), (-41, 5.2, .6, 2.4, 2, 2), (-33, 4.4, -1.2, 2.9, 2.1, 2.1), (-22, 3.7, -2.2, 3.2, 2.2, 2.2), (-6, 3.4, -2.7, 3.6, 2.3, 2.3), (9, 3.7, -3.0, 4.0, 2.3, 2.3), (17, 4.9, -4.0, 4.8, 2.4, 2.3), (23, 8.0, -6.4, 6.6, 2.5, 2.3),
          (28.5, 11.3, -8.4, 8.2, 2.7, 2.3), (35, 12.8, -8.7, 8.9, 2.9, 2.4), (42, 13.1, -8.0, 8.7, 3.1, 2.5), (48, 12.4, -6.4, 7.8, 3.2, 2.7), (51.3, 10.6, -4.2, 6.0, 2.9, 2.6), (52.8, 8.6, -1.6, 3.9, 2.4, 2.4), (53.5, 6.2, .9, 1.7, 2, 2), (53.7, 4.2, 2.8, .2, 2, 2)])
#            the line of the outer bones: top, bottom, half width
O = keys([(-40, 6.4, 0, 2.2, 2.2, 2.2), (-33, 8.3, -3.2, 4.6, 2.3, 2.3), (-24, 10.6, -6.6, 7.0, 2.5, 2.5), (-12, 12.3, -9.2, 8.7, 2.7, 2.7), (2, 13.1, -10.6, 9.6, 2.8, 2.8), (15, 13.2, -10.7, 9.7, 2.8, 2.8), (24, 12.6, -9.6, 9.0, 2.8, 2.7), (31, 12.4, -8.6, 8.4, 2.8, 2.5)])
CRATE = (5.45, 12.5, 5.1); PITCH = 12.; BAYS = [18. - i*PITCH for i in range(5)]; FR, TL = float(M(31)), float(M(-40)); RIBS = [x-PITCH/2 for x in BAYS]; LEAN = .29
off = lambda z: -LEAN*np.maximum(np.abs(np.asarray(z, float))-1.5, 0)
def out(x, a):
    """a point on the outer line at x (at the back), a: 0 side, 1 top, -1 bottom"""
    t, b, w, n, _ = (float(v) for v in O(np.array(float(x)))); zc, h = (t+b)/2, (t-b)/2; q = a*np.pi/2; return w*abs(np.cos(q))**(2/n), zc+np.sign(np.sin(q))*abs(np.sin(q))**(2/n)*h
def rib(x, up, s, more=0):
    """a rib: from the side of her back outward, then over to the ridge"""
    t, b, w, *_ = (float(v) for v in B(np.array(float(x)))); P = [(x+.5, s*(w-1.2), (t*.45 if up > 0 else b*.45)), (x, s*(w+1.0), (t*.86 if up > 0 else b*.86))]
    for a in (.33, .5, .66, .82, .97): y, z = out(x+more, a*up); P.append((x+more+float(off(z)), s*y, z))
    return spline(P, 7)
def ship(h):
    F = Field((-72, -18, -14), (55, 18, 17), h); F.loft(B, float(M(-54)), float(M(53.8)), 0)
    for s in (1, -1): F.tube(spline([(-56.0, 0, 3.9), (-58.6, s*2.8, 3.9), (-60.6, s*7.0, 4.0), (-63.4, s*11.2, 4.2), (-67.8, s*15.0, 4.5)], 8), [1.7, 3.5, 3.5, 2.5, .22], 1.9, ((0, 0, 1), .2))
    # the engine: four mouths round the root of the tail
    for a in (.8, 2.34, 3.94, 5.48):
        y, z = np.cos(a), np.sin(a); F.tube(spline([(-40, y*1.9, 1.3+z*1.8), (-45.5, y*2.6, 1.9+z*2.1), (-50, y*2.5, 2.7+z*2.0)], 5), [.7, 1.45, 1.3], 1.3); F.tube([(-49.1, y*2.55, 2.55+z*2.05), (-52.6, y*2.7, 3.0+z*2.15)], [.75, 1.1], .3, how=-1)
    F.tube(spline([(M(24), 0, -7.4), (M(32), 0, -8.6), (M(40), 0, -8.4), (M(47.4), 0, -6.7)], 6), [1.6, 2.7, 2.4, 1.5], .5, ((0, 0, 1), .75))
    for s in (1, -1): F.tube(spline([(M(27), s*6.3, -6.5), (M(31), s*6.1, -7.1), (M(37), s*5.0, -6.9), (M(43), s*3.5, -6.0), (M(48), s*1.9, -4.8), (M(49.4), 0, -4.5)], 6), .34, .45, how=-1)
    # long muscles beside her backbone, that swell at each rib's foot
    for s in (1, -1):
        for zz, r in ((1.9, 1.35), (-1.1, 1.3)): F.tube([(x, s*(float(B(np.array(x))[2])-.75), zz*(1-.2*np.clip((-22-x)/12, 0, 1))+.5*np.clip((-36-x)/6, 0, 1)) for x in np.linspace(26, -47, 30)], [r*(1+.22*np.cos(2*np.pi*(x-RIBS[0])/PITCH)) for x in np.linspace(26, -47, 30)], .8)
        for z, n in ((9.0, 5), (6.6, 7), (3.8, 7), (.6, 6)):
            P = []
            for x in np.linspace(27.6, 27.6+n*.86, 9): t, b, w, k, _ = (float(v) for v in B(np.array(x))); zc, hh = (t+b)/2, (t-b)/2; zz = zc+(z-2)*hh/11; P.append((x, s*w*(1-min(abs(zz-zc)/hh, .99)**k)**(1/k)+.1*s, zz+.2*np.sin(x*.8+z)))
            F.tube(P, [.1, .2, .26, .28, .26, .22, .18, .12, .05], .3, how=-1)
    def on(x, z): t, b, w, n, nb = (float(v) for v in B(np.array(float(x)))); zc, q = (t+b)/2, (t-b)/2; q = min(abs(z-zc)/q, .999); n = n if z > zc else nb; return w*(1-q**n)**(1/n)
    for s in (1, -1):
        eye(F, (33.4, s*on(33.4, -3.4), -3.4), (.05, s, -.25), 1.2); F.ball((43, s*(on(43, 5.4)-.1), 5.4), (.8, .5, .65), .7); F.ball((-41, s*(on(-41, 1.6)+.2), 1.6), (.7, .5, .55), .7)
        for x in RIBS: F.ball((x+6, s*(on(x+6, .4)+.15), .4), (.75, .5, .6), .7)
    for a, r in ((1, .9), (-1, .9), (.56, .5), (-.56, .5)):
        for s in ((1, -1) if abs(a) < 1 else (1,)): y, z = out(FR, a); y = y if abs(a) < 1 else 0; F.tube([(FR+6, s*y*.76, z*.80), (FR+2.6, s*y*.91, z*.93), (FR+1, s*y*.96, z*.97)], [r*2.0, r*1.75, r*1.15], .8)
    # the hide stands up round each bone where it comes out, as it does round an antler
    for i, x in enumerate(RIBS+[BAYS[0]+PITCH/2]):
        for up in (1, -1):
            for s in (1, -1): P = rib(x, up, s); F.tube(P[:9], [1.2, 1.75, 1.55, 1.12], .9)
            t, b = (float(v) for v in B(np.array(x))[:2])
            if i < 5: F.tube([(x, 0, 0), (x+float(off(t*1.3)), 0, (t if up > 0 else b)*1.35)], [2.2, 1.2], .8)
    return F
def bones(h):
    F = Field((-54, -13, -14), (41, 13, 17), h)
    for i, x in enumerate(RIBS+[BAYS[0]+PITCH/2]):
        for up in (1, -1):
            for s in (1, -1):
                P = rib(x, up, s); F.tube(P, [1.0, 1.1, 1.0, .95, .92, .98, 1.15], .5)
                Q = rib(x, up, s, 3.0); m = P[int(len(P)*.52)]; k = int(len(Q)*.80); F.tube(spline([m, (np.array(m)*.45+Q[k]*.55)+V(.4, 0, 0), Q[k], Q[-1]], 6), [.62, .5, .46, .5], .6)      # it forks, as an antler does
            y, z = out(x, up); X = x+float(off(z)); t, b = (float(v) for v in B(np.array(x))[:2])
            if i < 5: F.tube(spline([(x, 0, (t if up > 0 else b)*.6), (x+float(off(z*.55)), 0, z*.55), (X, 0, z)], 6), [1.5, .85, .8, 1.3], .7); F.ball((X, 0, z), (1.9, 1.5, 1.1), .9)       # and a post in the middle, under each arm
    for x in BAYS:                                             # a thin one half way, so that each container has a cell
        for up in (1, -1):
            for s in (1, -1): F.tube(rib(x, up, s), [.5, .5, .42, .4, .38, .36, .4], .35)
    for a, r in ((1, .85), (-1, .85), (.56, .42), (-.56, .42)):   # long battens, which draw her outline
        for s in ((1, -1) if abs(a) < 1 else (1,)):
            P = []
            y, z = out(FR, a); P.append((FR+5, s*y*.80 if abs(a) < 1 else 0, z*.84)); P.append((FR+2, s*y*.93 if abs(a) < 1 else 0, z*.95))
            for x in np.linspace(FR-1, TL+1, 40): y, z = out(x, a); P.append((x+float(off(z))*min(1, (FR-x)/12), s*y if abs(a) < 1 else 0, z))
            F.tube(P, r, .45)
    return F
EDGES = [TL, *sorted(RIBS), 24.05, FR+1]                          # where one length of the skin ends and the next begins, at her back
def skin(h, hems=None):
    """drawn tight over the bones: it sinks in between them. hems: for each length from her tail on, how far it is up, 0 at the keel to 1 at the ridge; None: all shut, a full body"""
    F = Field((-55, -14, -15), (38, 14, 18), h); X, Y, Z = [F.ax[i].reshape([-1 if j == i else 1 for j in range(3)]) for i in range(3)]; x = X-off(Z)*np.clip((FR-X)/12, 0, 1); t, b, w, n, nb = (np.broadcast_to(v, np.broadcast_shapes(x.shape)) for v in O(np.clip(x, TL, FR)))
    ph = np.abs(((x-RIBS[0]+PITCH*50) % PITCH)/PITCH-.5)*2; ph = np.maximum(ph, 0)**1.5; dip = .55*(1-ph**2)*np.clip((x-TL)/8, 0, 1)*np.clip((FR-1-x)/5, 0, 1); tuck = np.clip((X-.30*(Z-2)-22.4)/7.4, 0, 1); zc, hh = (t+b)/2, (t-b)/2-dip+.95-1.0*tuck; w = w-dip+.95-1.0*tuck
    if hems is not None: w = w+.55*(1-tuck); hh = hh+.55*(1-tuck)
    f = ((np.abs(Y)/w)**2.6+(np.abs(Z-zc)/hh)**2.6)**(1/2.6); d = (f-1)*np.minimum(w, hh)*.8; F.D = np.maximum(d, np.maximum(TL+.5-x, X-30.2-.30*(Z-2))).astype(np.float32)
    if hems is None: return F
    a = 2/np.pi*np.arctan2((Z-zc)/hh, np.abs(Y)/w); D = np.full(F.D.shape, 9., np.float32); shell = np.maximum(F.D, -(F.D+.7))
    for k, u in enumerate(hems):
        if u >= 1: continue
        lo, hi = EDGES[k], EDGES[k+1]; m = np.clip((x-lo)/(hi-lo), 0, 1); hem = -1.02+u*1.84+(.10*np.sin(np.pi*m)*min(1, 4*u) if u > 0 else 0); part = np.maximum(np.maximum(shell, (hem-a)*9.), np.maximum(lo+.02-x, x-hi+.02)); D = np.minimum(D, part)
    F.D = D
    for k, u in enumerate(hems):                              # what has gone up lies in level pleats along the hem
        if not 0 < u < 1: continue
        lo, hi = EDGES[k], EDGES[k+1]
        for s in (1, -1):
            for p in range(1+int(u*3.2)):
                P = []
                for m in np.linspace(.03, .97, 14): xx = lo+(hi-lo)*m; A = min(.98, -1.0+u*1.84+.10*np.sin(np.pi*m)+.07*p); y, z = out(xx, A); P.append((xx+float(off(z))*min(1, (FR-xx)/12), s*(y+.75-.1*p), z+.5*A))
                F.tube(P, .62+.25*u, .35)
    return F
def furled(h, which=None):
    """gathered along the ridge and tied at every rib; which: the lengths that are up, from her tail on"""
    F = Field((-50, -8, 4), (38, 8, 16), h)
    for s in (1, -1):
        for k in (range(7) if which is None else which):
            P, R = [], []
            for x in np.linspace(max(EDGES[k], -43), min(EDGES[k+1], 29.6), 24): y, z = out(x, .83); q = abs(np.cos(np.pi*(x-RIBS[0])/(PITCH/2))); P.append((x+float(off(z))*min(1, (FR-x)/12), s*(y*.9), z-1.15)); R.append(.42+.75*(1-q**6)+.06*np.sin(x*5))
            F.tube(P, R, .2)
    return F
L1, L2 = 11.8, 20.5
def root(i): x = RIBS[i]; y, z = out(x, 1); return V(x+float(off(z)), 0, z+.3)
QUAY3 = (-19.0, -22.5, 1.5); QUAY = (22.5, -20.5, -2.6)                                    # the box over the quay, her deck lies 7.6 under her middle
WORK = (12.5, -16.5, 13.5)
def pose(i, how):
    r = root(i); s = -1 if i % 2 == 0 else 1
    if how == 'foldo': how, s = 'fold', 1                      # asleep with the hand on her other shoulder
    if how == 'fold':                                          # the pillar laid back on the ridge, the jib forward beside it, the hand asleep on her shoulder, where one sees it
        L = 11.6; bx = r[0]-L; b = V(bx, 1.5*s, out(max(bx+3.5, TL+2), 1)[1]+1.35); X = bx+16.6; y, z = out(X+2.6, .70); c = V(X, s*(y+.55), z+1.0); return dict(root=r+V(0, .5*s, 0), elbow=b, wrist=c, d=(1, .16*s, -.13), up=(0, s*.62, .78), curl=.16, thumb=-s, s=1.05, heel=2.2)
    if how[:4] == 'rise':                                      # on its way up: the pillar first, then the jib
        t = float(how[4:])/10; p, q = pose(i, 'fold'), pose(i, 'stand'); e = lambda u: u*u*(3-2*u); t1, t2 = e(min(1, t*1.5)), e(max(0, (t-.35)/.65)); mix = lambda a, b, k, up=0: unit(unit(a)*(1-k)+unit(b)*k+V(0, 0, up)*k*(1-k)); r = p['root']*(1-t1)+q['root']*t1
        l = lambda a, b, k: np.linalg.norm(a)*(1-k)+np.linalg.norm(b)*k; e0, e1, w0, w1 = p['elbow']-p['root'], q['elbow']-q['root'], p['wrist']-p['elbow'], q['wrist']-q['elbow']; b = r+mix(e0, e1, t1, 1.2)*l(e0, e1, t1); c = b+mix(w0, w1, t2, .7)*l(w0, w1, t2)
        return dict(root=r, elbow=b, wrist=c, d=mix(V(*p['d']), V(*q['d']), t2), up=mix(V(*p['up']), V(*q['up']), t2), curl=p['curl']*(1-t2)+q['curl']*t2, thumb=q['thumb'], s=p['s']*(1-t2)+q['s']*t2, heel=2.2+1.7*t1)
    if how == 'wait':                                          # in a fight, below her: a crane folded short, the hand hanging ready
        y, z = out(RIBS[i], -1); r = V(RIBS[i]+float(off(z)), 0, z-.2); q = [1, -1, 1, 1, -1][i]; b = r+V(-2.6*q, -2.0, -4.6); c = b+V(2.9*q, -1.2, -3.6); return dict(root=r, elbow=b, wrist=c, d=(.06*q, -.05, -1), up=(.25*q, -1, .1), curl=[.22, .34, .2, .4, .26][i], thumb=-q, s=1.12, heel=2.4)
    if how == 'under':                                         # the same below her: tucked up, or down to a load
        y, z = out(RIBS[i], -1); r = V(RIBS[i]+float(off(z)), 0, z-.2); b = r+V(-1.5, .4, -L1*.86); c = b+unit(((.75, -.62, .1), (-.5, -.8, .1))[i > 2])*L2*.9; return dict(root=r, elbow=b, wrist=c, d=(.1, -.1, -1) if i < 3 else (-.1, -.1, 1), up=(.75, -.6, 0), curl=.45, thumb=1, s=.95, heel=3.6)
    if how == 'stand':
        lean = [-1.4, -2.8, -1.8, -3.2, -3.6][i]; b = r+V(lean, .6, L1); far = [-.70, -.86, -.42, -.80, -.55][i]; aim = [.7, .3, .86, -.42, -.8][i]; c = b+unit((aim, far, .06-.12*(i % 2)))*L2*(.95, 1, .9, .86, .95)[i]; return dict(root=r, elbow=b, wrist=c, d=(.04*aim, -.06, -1), up=unit((aim, far, 0)), curl=.4, thumb=1 if i % 2 else -1, s=1.18, heel=3.9)
if __name__ == '__main__':
    h = float(sys.argv[1]) if len(sys.argv) > 1 else .3
    save(f'{HERE}/mesh/b-body.npz', {'ship': ship(h).mesh(.5), 'bones': bones(h*.7).mesh(.5), 'skin': skin(h).mesh(.8), 'furled': furled(h*.7).mesh(.4)}); np.save(f'{HERE}/mesh/b-keys.npy', B(np.linspace(-60, 51.4, 400)))
    np.save(f'{HERE}/mesh/b-out.npy', O(np.linspace(TL, FR, 300)))
    ber = []
    for up in (-1, 1):
        for i in range(5):
            for q in (0, 1): x = BAYS[i]+(q-.5)*PITCH/2; t, b = (float(v) for v in B(np.array(x))[:2]); z = (t+.45+CRATE[2]/2) if up > 0 else max(b-.35-CRATE[2]/2, out(x, -1)[1]+1.1+CRATE[2]/2); ber.append((x+float(off(z)), 0, z))
    json.dump({'keel': [float(out(x, -1)[1]) for x in sorted(RIBS)], 'FR': FR, 'TL': TL, 'work': WORK, 'quay': QUAY, 'quay3': QUAY3, 'bays': [(x, *out(x, 1), 0) for x in BAYS], 'ribs': RIBS, 'lean': LEAN, 'roots': [root(i).tolist() for i in range(5)], 'crate': CRATE, 'lean_box': True, 'berths': ber}, open(f'{HERE}/mesh/b.json', 'w'))
    arms = {f'{how}{i}': crane(**pose(i, how)) for how in ('fold', 'stand', 'under', 'wait') for i in range(5)} | {f'foldo{i}': crane(**pose(i, 'foldo')) for i in (0, 1, 2)} | {f'rise{t}_{i}': crane(**pose(i, f'rise{t}')) for t in (3, 6) for i in range(5)}
    arms |= {'quay3': crane(**gripping(root(3), QUAY3, CRATE, 1.05, L1, L2+3, heel=3.9, bend=(.1, -.4, 1))), 'quay0': crane(**gripping(root(0), QUAY, CRATE, 1.1, L1, L2, heel=3.6, bend=(.1, -.5, 1))), 'work1': crane(**gripping(root(1), WORK, CRATE, 1.05, L1, L2, heel=3.9))}
    save(f'{HERE}/mesh/b-arms.npz', arms)
    # the moments of the opening, from the bow aft: lengths from her tail on (6 is the hem behind her head)
    for n, H in enumerate([[0, 0, 0, 0, 0, 0, .35], [0, 0, 0, 0, 0, .5, 1], [0, 0, 0, .12, .55, 1, 1], [0, 0, .3, .75, 1, 1, 1], [.4, .7, 1, 1, 1, 1, 1], [0, 0, 1, 1, 0, 0, 0]]): n = 'dock' if n == 5 else n; save(f'{HERE}/mesh/b-open{n}.npz', {'skin': skin(h, H).mesh(.5), 'furled': furled(h*.7, [k for k, u in enumerate(H) if u >= 1]).mesh(.4)})
