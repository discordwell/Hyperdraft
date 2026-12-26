# Body D: a ship of living hide that only reminds one of a whale. A long smooth hull, blunt at the bow, thin at the stern; five holds open to her back and five to her sides, each with doors of her own hide that fold.
# python3 body_d.py [h] -> mesh/d-*.npz, d.json.   The grid is the game's: ribs (the walls between two holds) at 12, 0, -12, -24, -36.
import sys, json; from sdf import *; from body_a import crane, gripping, eye, HERE
# Three hulls. For each: x, top, bottom, half width, squareness above, squareness below; and the engine bells: y, z, radius, where they end.
SHAPES = {
 'boxy': ([(-52, 7.6, -5.4, 6.4, 6, 6), (-46.6, 7.7, -5.8, 6.7, 6, 6), (-45.6, 9.0, -7.2, 7.8, 6, 6), (-40.4, 9.2, -7.8, 8.1, 6, 6), (-39.2, 10.4, -9.2, 9.2, 6.5, 6.5), (-34, 10.6, -9.9, 9.5, 6.5, 6.5), (-20, 10.9, -10.6, 9.8, 7, 6.5), (0, 11.1, -11.0, 10.0, 7, 6.5), (22, 11.2, -11.2, 10.0, 7, 6), (30, 11.9, -11.0, 10.0, 6, 5.5), (40, 12.6, -10.2, 9.7, 5, 4.6),
            (46.5, 12.4, -8.8, 8.9, 4, 3.8), (50.4, 11.2, -6.8, 7.4, 3.2, 3.2), (52.5, 9.2, -4.2, 5.2, 2.6, 2.6), (53.6, 6.6, -1.2, 2.6, 2.2, 2.2), (54.0, 4.2, 1.6, .2, 2, 2)], [(3.4, 4.4, 2.9, -59.5), (3.4, -2.2, 2.9, -59.5), (-3.4, 4.4, 2.9, -59.5), (-3.4, -2.2, 2.9, -59.5)]),
 'round': ([(-54, 6.4, -3.4, 4.9, 2, 2), (-48, 7.6, -5.2, 6.4, 2, 2), (-40, 9.0, -7.3, 8.1, 2, 2), (-30, 10.2, -9.1, 9.6, 2.05, 2.05), (-18, 11.1, -10.4, 10.7, 2.1, 2.1), (-4, 11.7, -11.3, 11.5, 2.15, 2.1), (12, 12.1, -11.8, 11.9, 2.2, 2.15), (26, 12.4, -11.6, 11.9, 2.2, 2.15), (36, 12.3, -10.6, 11.3, 2.2, 2.15), (43.6, 11.3, -8.8, 10.0, 2.15, 2.1),
            (49, 9.4, -6.2, 7.8, 2.1, 2.1), (52, 7.2, -3.4, 5.2, 2, 2), (53.6, 5.0, -.8, 2.8, 2, 2), (54.1, 3.2, 1.2, .3, 2, 2)], [(0, 4.3, 2.7, -60), (3.1, -.7, 2.7, -60), (-3.1, -.7, 2.7, -60)]),
}
def barrels():
    R = [(-54, 5.4, -3.3, 4.6, 2.3, 2.3), (-49, 7.0, -5.3, 6.4, 2.4, 2.4), (-42, 8.6, -7.2, 8.0, 2.5, 2.5), (-37.6, 9.0, -7.8, 8.3, 2.5, 2.5)]
    for k, (T, L, W) in enumerate(((10.3, -9.4, 9.6), (11.2, -10.7, 10.6), (11.9, -11.6, 11.3), (12.4, -12.1, 11.7), (12.7, -12.3, 11.9))):      # from her stern on: a full belly, thickest at the bow
        c = -30+12*k
        for d, f in ((-6.3, 1.35), (-5.7, 1.35), (-5.35, .35), (-3.2, .06), (0, 0), (3.2, .06), (5.35, .35)): R.append((c+d, T-f+.045*d, L+f-.05*d, W-f+.05*d, 2.5, 2.4))
    return R+[(23.7, 11.4, -11.0, 10.6, 2.5, 2.4), (24.3, 11.4, -11.0, 10.6, 2.5, 2.4), (24.7, 12.5, -12.2, 11.8, 2.5, 2.4), (31, 13.2, -12.1, 12.0, 2.5, 2.4), (39, 13.4, -11.0, 11.6, 2.5, 2.4), (45.5, 12.9, -9.3, 10.7, 2.6, 2.4), (49.6, 11.7, -7.2, 9.0, 2.5, 2.3), (52.2, 9.8, -4.6, 6.8, 2.3, 2.2), (53.6, 7.6, -1.9, 4.4, 2.1, 2.1), (54.3, 5.4, .6, 2.2, 2, 2), (54.5, 3.6, 2.4, .2, 2, 2)]
SHAPES['segments'] = (barrels(), [(0, 4.4, 2.9, -60), (3.3, -1.0, 2.9, -60), (-3.3, -1.0, 2.9, -60)])
import os; SHAPE = os.environ.get('SHAPE', 'segments'); ROWS, BELLS = SHAPES[SHAPE]; B = Keys(ROWS); STERN, BOW = ROWS[0][0], ROWS[-1][0]
CRATE = (5.0, 12.5, 5.0); PITCH = 12.; BAYS = [18. - i*PITCH for i in range(5)]; RIBS = [x-PITCH/2 for x in BAYS]; HALF = 5.15; LEAN = 0.
FLOOR, SILL = 2.9, -3.1                                         # the band lies between: over it the upper holds, under it the lower ones
PORTS = [(25.6+q*1.05, z, .17, 0) for z in (8.6, 6.6, 1.2, -.6) for q in range(20)]+[(x+q*.95-1.9, z, .17, 0) for x in [-6*2*k+18 for k in range(5)] for z in (1.5,) for q in range(5)]+[(-46+q*1.05, 1.5, .17, 0) for q in range(6)]    # rows of small round ports: x, z, how large
GATES = [(x, -.9, .5, 0) for x in (12, 0, -12, -24, -36)]+[(27.4, 3.8, .5, 0), (48, 5.4, .4, 0), (-42, -.9, .5, 0)]                              # doors the size of people, beside them
LOW = [-9.2, -9.2, -9.1, -8.9, -8.3]                             # how far down each of the lower ones goes, from her bow
near = lambda x: [float(v) for v in B(np.array(float(x)))]
def at(x, z, s, out=0.):
    t, b, w, n, nb = near(x); zc, h = (t+b)/2, (t-b)/2; q = min(abs(z-zc)/h, .999); N = n if z > zc else nb; return V(x, s*(w*(1-q**N)**(1/N)+out), z)
def around(x, z0, z1, s, out, r=1.3, top=False):
    """the edge of an opening in her side as a line on her hide; top: it is open above and goes on over her back"""
    a, b = x-HALF, x+HALF; P = []
    if top: P += [at(b, z, s, out) for z in np.linspace(z1, z0+r, 7)]+[at(b-r+r*np.cos(t), z0+r-r*np.sin(t), s, out) for t in np.linspace(.2, 1.4, 4)]+[at(q, z0, s, out) for q in np.linspace(b-r, a+r, 6)]+[at(a+r-r*np.sin(t), z0+r-r*np.cos(t), s, out) for t in np.linspace(.2, 1.4, 4)]+[at(a, z, s, out) for z in np.linspace(z0+r, z1, 7)]
    else:
        for (cx, cz), t0 in (((b-r, z1-r), 0), ((a+r, z1-r), .5), ((a+r, z0+r), 1), ((b-r, z0+r), 1.5)): P += [at(cx+r*np.cos(np.pi*t), cz+r*np.sin(np.pi*t), s, out) for t in np.linspace(t0, t0+.5, 5)]
        P.append(P[0])
    return P
EYE = (31.6, -3.0, 1.85)                                        # x, z, radius: a large round port just under the line
def frame_at(x, z, s):
    p, dx, dz = at(x, z, s), at(x+.4, z, s)-at(x-.4, z, s), at(x, z+.4, s)-at(x, z-.4, s); n = unit(np.cross(dx, dz)); n = n if n[1]*s > 0 else -n; t = unit(dx-n*(dx@n)); return p, t, n, unit(np.cross(n, t))*np.sign(np.cross(n, t)[2])
def ribs_in_joints(F):
    """two plain ring frames deep in each gap between two segments"""
    for x in RIBS+[24.]:
        for d in (-.26, .26):
            t, b, w, n, nb = near(x+d); zc, hh = (t+b)/2, (t-b)/2; P = []
            for a in np.linspace(0, 2*np.pi, 73): c, q = np.cos(a), np.sin(a); e = n if q > 0 else nb; P.append((x+d, (w-.02)*np.sign(c)*abs(c)**(2/e), zc+(hh-.02)*np.sign(q)*abs(q)**(2/e)))
            F.tube(P, .13, .05)
def port_eye(F, s):
    x, z, r = EYE; p, t, n, u = frame_at(x, z, s); C = [p+(t*np.cos(a)+u*np.sin(a))*r*1.18+n*.05 for a in np.linspace(0, 2*np.pi, 33)]; F.tube([p+n*2.5, p-n*.9], r*1.05, .05, how=-1); F.tube(C, .34, .12)
def lid(h, s, shut=0.):
    """a thick curved shutter that comes down over the port from above, as one of her hatches would; shut: 0 as she is awake, 1 closed"""
    x, z, r = EYE; p, t, n, u = frame_at(x, z, s); G = Field(p-3.4, p+3.4, h); G.ball(p-n*.25, (r*1.16, r*1.16, r*.98), 0, np.array([t, u, n])); D = G.D.copy(); G.D[:] = 9.; G.ball(p-n*.25, (r*1.0, r*1.0, r*.80), 0, np.array([t, u, n])); D = np.maximum(D, -G.D)
    X = [G.ax[i].reshape([-1 if j == i else 1 for j in range(3)])-p[i] for i in range(3)]; low = r*(.34-1.55*shut); G.D = np.maximum(D, low-(X[0]*u[0]+X[1]*u[1]+X[2]*u[2])-.22*(X[0]*t[0]+X[1]*t[1]+X[2]*t[2])).astype(np.float32); return G.mesh(.4)
def disc(F, axis, c, r, a, b, k=.2, how=1, edge=.12):
    """a flat round block along an axis (0 x, 2 z) from a to b, c its middle in the other two"""
    o = [i for i in range(3) if i != axis]; lo, hi = np.zeros(3), np.zeros(3); lo[axis], hi[axis] = a-k-.5, b+k+.5
    for i, v in zip(o, c): lo[i], hi[i] = v-r-k-.5, v+r+k+.5
    sl, X = F._part(lo, hi); p = np.sqrt((X[o[0]]-c[0])**2+(X[o[1]]-c[1])**2)-r+edge; q = np.abs(X[axis]-(a+b)/2)-(b-a)/2+edge; F.do(how, sl, np.sqrt(np.maximum(p, 0)**2+np.maximum(q, 0)**2)+np.minimum(np.maximum(p, q), 0)-edge, k)
TURRET = [1.95, .95]                                             # radius and height of the ring an arm stands on
def hull(h, holds=True):
    F = Field((-72, -17, -14), (58, 17, 17), h); F.loft(B, STERN, BOW, 0)
    for y, z, r, end in BELLS:                                # a collar, a throat, a wide bell, dark inside
        F.tube([(STERN+4, y, z), (STERN-1.2, y, z)], [r*.72, r*.72], .3); F.tube(spline([(STERN-.6, y, z), (STERN-2.6, y, z), (STERN-5, y, z), (end, y, z)], 5), [r*.52, r*.62, r*.86, r], .25); F.tube(spline([(STERN-2.0, y, z), (STERN-5, y, z), (end-2.2, y, z)], 5), [r*.36, r*.70, r*.95], .1, how=-1)
    for x in RIBS: t = near(x)[0]; disc(F, 2, (x, 0), TURRET[0], t-2.2, t+TURRET[1])
    if holds:
        for i, x in enumerate(BAYS):                          # a plain raised frame round each hold, then the holds themselves
            for s in (1, -1): F.tube(around(x, FLOOR-.1, near(x)[0]-.8, s, -.32, 1.0, top=True), .62, .25); F.tube(around(x, LOW[i]-.1, SILL+.1, s, -.32, 1.0), .62, .25)
        for i, x in enumerate(BAYS):
            F.box((x, 0, FLOOR+9), (HALF, 20, 9), .7, .15, how=-1); F.box((x, 0, (SILL+LOW[i])/2), (HALF, 20, (SILL-LOW[i])/2), .7, .15, how=-1)
    disc(F, 2, (38, 0), 2.2, near(38)[0]-1, near(38)[0]+.9, .2); disc(F, 2, (38, 0), 1.6, near(38)[0]+.5, near(38)[0]+3, .1, -1)     # a docking collar on her bow
    disc(F, 0, (0, 2.9), 4.4, 50, 55.0, .4); disc(F, 0, (0, 2.9), 4.9, 54.7, 55.7, .1); disc(F, 0, (0, 2.9), 3.6, 54.4, 57, .1, -1)     # the docking ring at her very bow
    if SHAPE == 'segments': ribs_in_joints(F)
    for s in (1, -1):
        port_eye(F, s)
    return F
# --- doors. Each is a piece of the hull's own surface, cut out and folded: a leaf is cut in two at `fold`, the outer half goes round the knuckle on the inner one.
def shell(h, lo, hi, thick=1.05, out=.35, hole=None):
    """a piece of her hide between lo and hi (a box), as thick as `thick`"""
    G = Field(np.array(lo)-1.2, np.array(hi)+1.2, h); K = Field.__new__(Field); K.__dict__.update(G.__dict__); K.D = np.full(G.n, 9., np.float32); K.loft(B, STERN, BOW, 0, grow=out)
    H = Field.__new__(Field); H.__dict__.update(G.__dict__); H.D = np.full(G.n, 9., np.float32); lo, hi = np.array(lo, float), np.array(hi, float); H.box((lo+hi)/2, (hi-lo)/2, .15, 0)
    a, b = np.maximum(K.D, -(K.D+thick)), H.D; q = np.clip(.2-np.abs(a-b), 0, None)/.2; G.D = np.maximum(a, b)+q*q*.2*.25; return G.mesh(.4)
def turn(v, o, axis, deg):
    a = np.radians(deg); u = unit(axis); q = np.asarray(v, float)-np.asarray(o, float); return np.asarray(o)+q*np.cos(a)+np.cross(u, q)*np.sin(a)+np.outer(q@u, u)*(1-np.cos(a))
TOP, WALE = 9.0, 8.8                                            # over her back the leaves reach down to here on both sides; under it a low side door
def ANCHORS():
    """where everything of the game is on her, in units (x to her bow, z up): rooms as middle x, z, wide, high"""
    w, h = CRATE[0]+.1, CRATE[2]+.1; up = lambda x, i: FLOOR+.1+CRATE[2]/2; lo = lambda x, i: LOW[i]+.25+CRATE[2]/2
    return {'crate': [CRATE[0], CRATE[2]], 'cubicles': [[[BAYS[i]+q*2.55, f(0, i), w, h] for f in (up, lo) for q in (-1, 1)] for i in range(4, -1, -1)], 'wounds': [[x, -.62, 2.6, 4.7] for x in sorted(RIBS)], 'neck': 24.,
            'stem': [[x, .4, 3.0, 3.4] for x in (-40.2, -43.6, -47, -50.2)], 'above': [[x, near(x)[0]+TURRET[1], 3.3] for x in sorted(RIBS)], 'below': [[x, near(x)[1]+.3, 3.3] for x in sorted(RIBS)], 'hatch': [27.4, 3.8, 3., 3.4], 'eye': list(EYE)}
STRUTS = {}
def doors(h):
    """every leaf as it lies when it is shut, and where it turns: {name: mesh}, {name: [[point, axis], the same for the knuckle]}. Turning by a positive angle opens.
    u: over an upper hold, 0 at its after end and 1 at its fore one, each of two halves (0 beside the wall, 1 beyond the knuckle). v: the low side of an upper hold. l: a lower hold, 0 its upper leaf and 1 its lower one"""
    M, J = {}, {}
    for i, x in enumerate(BAYS):
        t = near(x)[0]; g = .08; H2 = HALF/2
        for e, d in ((0, 1), (1, -1)):                         # d: which way the leaf lies from its hinge
            a = x-d*HALF; k = a+d*H2*1.02; z = near(a)[0]-.35; zk = near(k)[0]-.35
            for q, (p0, p1) in enumerate(((a+d*g, k-d*g*.5), (k+d*g*.5, x-d*g))): M[f'u{i}{e}{q}'] = shell(h, (min(p0, p1), -12, TOP+.1), (max(p0, p1), 12, 16), .72, .22)
            J[f'u{i}{e}'] = [[(a, 0, z), (0, -d, 0)], [(k, 0, zk), (0, -d, 0)]]
        for q in range(3):                                     # w: the same roof in three leaves, which run back over one another from her bow and stand up a little like a hand of cards
            p0 = x-HALF+q*2*HALF/3; M[f'w{i}{q}'] = shell(h, (p0+(g if q == 0 else -.25), -12, TOP+.1), (p0+2*HALF/3-g, 12, 17), .62, .22)
        J[f'w{i}'] = [[(x-HALF, 0, near(x-HALF)[0]-.3), (0, -1, 0)]]
        for s in (1, -1):
            w = lambda z: at(x, z, s, -.35)
            zs = {f'v{i}{(s+1)//2}': (FLOOR, WALE, FLOOR+3.2), f'l{i}{(s+1)//2}0': (SILL, (SILL+LOW[i])/2, SILL-2.6), f'l{i}{(s+1)//2}1': (LOW[i], (SILL+LOW[i])/2, LOW[i]+2.4)}
            for k, (z0, z1, zz) in zs.items(): STRUTS[k] = [[at(x+d, zz, s, -.5).tolist(), at(x+d*.97, z0+(z1-z0)*.72, s, .1).tolist()] for d in (-HALF+.35, HALF-.35)]
            M[f'v{i}{(s+1)//2}'] = shell(h, (x-HALF+g, min(4*s, 14*s), FLOOR+.1), (x+HALF-g, max(4*s, 14*s), WALE), .72, .22); J[f'v{i}{(s+1)//2}'] = [[tuple(w(FLOOR)), (-s, 0, 0)]]
            m = SILL-(SILL-LOW[i])*.5
            for q, (z0, z1) in enumerate(((m+g, SILL-g), (LOW[i]+g, m-g))): M[f'l{i}{(s+1)//2}{q}'] = shell(h, (x-HALF+g, min(3*s, 14*s), z0), (x+HALF-g, max(3*s, 14*s), z1), .72, .22); J[f'l{i}{(s+1)//2}{q}'] = [[tuple(w(SILL if q == 0 else LOW[i])), (s if q == 0 else -s, 0, 0)]]
    return M, {k: [[list(map(float, p)), list(map(float, a))] for p, a in v] for k, v in J.items()}
if __name__ == '__main__':
    h = float(sys.argv[1]) if len(sys.argv) > 1 else .35
    leaves, hinges = doors(h*.6); save(f'{HERE}/mesh/d-{SHAPE}-doors.npz', leaves)
    save(f'{HERE}/mesh/d-{SHAPE}-body.npz', {'open': hull(h).mesh(.5), **{f'lid{(s+1)//2}': lid(h*.4, s) for s in (1, -1)}, **{f'shut{(s+1)//2}': lid(h*.4, s, 1.) for s in (1, -1)}, **{f'slit{(s+1)//2}': lid(h*.4, s, .66) for s in (1, -1)}}); np.save(f'{HERE}/mesh/d-{SHAPE}-keys.npy', B(np.linspace(STERN, BOW-.05, 400)))
    side = lambda P: [[at(x, z, s, o).tolist(), r] for s in (1, -1) for x, z, r, o in P]
    json.dump({'eyes': [[(lambda p, t, n, u: (p-n*.55).tolist())(*frame_at(EYE[0], EYE[1], s)), EYE[2]] for s in (1, -1)], 'struts': STRUTS, 'windows': side(PORTS), 'bays': BAYS, 'ribs': RIBS, 'low': LOW, 'floor': FLOOR, 'sill': SILL, 'crate': CRATE, 'hinges': hinges, 'at': ANCHORS(), 'x': [STERN, BOW-.05], 'line': [BOW, STERN], 'gates': side(GATES), 'deck': [[x, near(x)[0]] for x in np.linspace(STERN+1, BOW-3, 60)], 'turret': [[x, near(x)[0], *TURRET] for x in RIBS], 'bells': BELLS}, open(f'{HERE}/mesh/d-{SHAPE}.json', 'w'))
