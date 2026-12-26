# Soft bodies: shapes joined smoothly in a grid of distances, and the skin round them as a mesh. Plain python3 with numpy and skimage.
import numpy as np
from skimage.measure import marching_cubes
V = lambda *a: np.array(a, float)
def unit(v): v = np.asarray(v, float); return v / max(np.linalg.norm(v), 1e-9)

def spline(P, n=6):
    P = [np.asarray(p, float) for p in P]
    if len(P) < 3: return np.array(P)
    out = []
    for i in range(len(P)-1):
        a, b, c, d = P[max(i-1, 0)], P[i], P[i+1], P[min(i+2, len(P)-1)]
        for k in range(n):
            t = k/n; out.append(.5*((2*b) + (c-a)*t + (2*a-5*b+4*c-d)*t*t + (3*b-a-3*c+d)*t**3))
    return np.array(out + [P[-1]])

class Keys:
    """numbers along x, with a smooth in-between (monotone where the keys are)"""
    def __init__(s, rows):
        from scipy.interpolate import PchipInterpolator
        r = np.array(sorted(rows), float); s.f = PchipInterpolator(r[:, 0], r[:, 1:]); s.a, s.b = r[0, 0], r[-1, 0]
    def __call__(s, x): return np.moveaxis(s.f(np.clip(x, s.a, s.b)), -1, 0)

class Field:
    def __init__(s, lo, hi, h):
        s.lo = np.array(lo, float); s.h = h; s.n = np.ceil((np.array(hi, float)-s.lo)/h).astype(int)+1
        s.D = np.full(s.n, 9., np.float32); s.ax = [s.lo[i] + np.arange(s.n[i])*h for i in range(3)]
    def _part(s, lo, hi):
        a = np.clip(np.floor((np.asarray(lo)-s.lo)/s.h).astype(int), 0, s.n-1); b = np.clip(np.ceil((np.asarray(hi)-s.lo)/s.h).astype(int)+1, 1, s.n)
        sl = tuple(slice(p, max(q, p+1)) for p, q in zip(a, b)); X = [s.ax[i][sl[i]].astype(np.float32).reshape([-1 if j == i else 1 for j in range(3)]) for i in range(3)]; return sl, X
    def join(s, sl, d, k):
        e = s.D[sl]
        if k <= 0: s.D[sl] = np.minimum(e, d); return
        q = np.clip(k - np.abs(e-d), 0, None)/k; s.D[sl] = np.minimum(e, d) - q*q*k*.25
    def cut(s, sl, d, k):
        e = s.D[sl]; d = -d
        if k <= 0: s.D[sl] = np.maximum(e, d); return
        q = np.clip(k - np.abs(e-d), 0, None)/k; s.D[sl] = np.maximum(e, d) + q*q*k*.25
    def do(s, how, sl, d, k): (s.join if how > 0 else s.cut)(sl, d.astype(np.float32), k)
    def tube(s, P, R, k=.5, flat=None, how=1):
        """a tube through points P with radii R. flat: (direction, factor) makes it thinner in that direction."""
        P = np.asarray(P, float); R = np.broadcast_to(np.asarray(R, float), (len(P),)) if np.ndim(R) == 0 or len(R) == len(P) else np.interp(np.linspace(0, 1, len(P)), np.linspace(0, 1, len(R)), R)
        m = max(R)*(1.3 if flat is None else 1.6)+k+.3; sl, X = s._part(P.min(0)-m, P.max(0)+m); d = None
        for (a, b, ra, rb) in zip(P, P[1:], R, R[1:]):
            q = [X[i]-a[i] for i in range(3)]; e = b-a; L = max(e@e, 1e-9); t = np.clip((q[0]*e[0]+q[1]*e[1]+q[2]*e[2])/L, 0, 1)
            w = [q[i]-t*e[i] for i in range(3)]
            if flat is not None:
                u = unit(flat[0]); c = w[0]*u[0]+w[1]*u[1]+w[2]*u[2]; g = 1/flat[1]-1; w = [w[i]+c*u[i]*g for i in range(3)]
            v = np.sqrt(w[0]**2+w[1]**2+w[2]**2) - (ra+(rb-ra)*t); d = v if d is None else np.minimum(d, v)
        s.do(how, sl, d if flat is None else d*max(flat[1], .5), k)
    def ball(s, c, r, k=.5, R=None, how=1):
        c = np.asarray(c, float); r = np.broadcast_to(np.asarray(r, float), (3,)); m = max(r)+k+.3; sl, X = s._part(c-m, c+m); q = [X[i]-c[i] for i in range(3)]
        if R is not None: q = [q[0]*R[0][i]+q[1]*R[1][i]+q[2]*R[2][i] for i in range(3)]
        f = np.sqrt(sum((q[i]/r[i])**2 for i in range(3))); s.do(how, sl, (f-1)*min(r)*np.clip(f, .6, 1), k)
    def box(s, c, half, round_=.5, k=.2, R=None, how=1, shear=0):
        """shear: the x of the box moves with z by so much"""
        c = np.asarray(c, float); half = np.asarray(half, float); m = np.linalg.norm(half)*(1.02+abs(shear)) + k + .3 if R is not None or shear else half + k + .3
        sl, X = s._part(c-m, c+m); q = [X[i]-c[i] for i in range(3)]
        if shear: q = [q[0]-shear*q[2], q[1], q[2]]
        if R is not None: q = [q[0]*R[0][i]+q[1]*R[1][i]+q[2]*R[2][i] for i in range(3)]
        w = [np.abs(q[i])-half[i]+round_ for i in range(3)]; d = np.sqrt(sum(np.maximum(v, 0)**2 for v in w)) + np.minimum(np.maximum(np.maximum(w[0], w[1]), w[2]), 0) - round_
        s.do(how, sl, d, k)
    def loft(s, keys, x0, x1, k=.5, how=1, grow=0, sx=1.):
        """a body along x: keys(x) gives top, bottom, half width, squareness above, squareness below"""
        sl, X = s._part((x0-2, -99, -99), (x1+2, 99, 99)); t, b, w, n, nb = keys(X[0]); zc, hh = (t+b)/2, np.maximum((t-b)/2+grow, .05); w = np.maximum(w+grow, .05)
        z = X[2]-zc; N = np.where(z > 0, n, nb); f = ((np.abs(X[1])/w)**N + (np.abs(z)/hh)**N)**(1/N); d = (f-1)*np.minimum(w, hh)*.9
        e = np.maximum(x0-X[0], X[0]-x1); d = np.maximum(d, e+0*d); s.do(how, sl, d, k)
    def where(s, P):
        i = np.clip(np.round((np.asarray(P)-s.lo)/s.h).astype(int), 0, s.n-1); return s.D[i[..., 0], i[..., 1], i[..., 2]]
    def mesh(s, soft=0):
        D = s.D
        if soft:
            from scipy.ndimage import gaussian_filter; D = gaussian_filter(D, soft)
        if D.min() >= 0: return np.zeros((0, 3)), np.zeros((0, 3), int)
        v, f, *_ = marching_cubes(D, 0, spacing=(s.h,)*3); return v+s.lo, f[:, ::-1]

def fingers(F, o, d, up, s=1., curl=.5, spread=.9, k=.35, thumb=1, close=0., bends=None):
    """a human hand: o wrist, d where it points, up the back of it; thumb on +/- side"""
    d = unit(d); u = np.asarray(up, float); u = unit(u-d*(u@d)); x = np.cross(d, u)*thumb; o = np.asarray(o, float); R = np.array([x, d, u])
    F.tube([o-d*.15*s, o+d*.7*s], [.62*s, .84*s], k*s, (u, .8))
    F.ball(o+d*1.75*s, (1.42*s, 1.75*s, .72*s), .6*s, R)
    for i, q in enumerate((-1.02, -.35, .33, .98)):
        F.tube([o+d*.6*s+x*q*.5*s+u*.12*s, o+d*2.7*s+x*q*s+u*.18*s], [.4*s, .5*s], .5*s)
        a = o+d*2.75*s+x*q*s; L = (2.7, 3.25, 3.15, 2.5)[i]*s; e = unit(d+x*q*.26*spread); P = [a]; an = .12+curl*.35
        for j in range(3):
            an += curl*(.5, .75, .6)[j] if bends is None else bends[j]-(.12+curl*.35)*(j == 0); P.append(P[-1]+(e*np.cos(an)-u*np.sin(an))*L*(.42, .32, .24)[j])
        F.tube(spline(P, 4), [.54*s, .5*s, .49*s, .44*s, .44*s, .34*s], k*s*.5)
    a = o+d*.7*s-x*1.0*s*1; e = unit(d*(.62+.5*close)-x*(.85-.6*close)-u*(.25+.7*curl)); P = [a, a+e*1.25*s, a+e*2.2*s+d*.55*s-u*.25*curl*s, a+e*2.6*s+d*1.55*s-u*.7*curl*s] if bends is None else [a+d*.5*s, a-x*.5*s-u*1.0*s, a-x*.7*s-u*2.3*s+d*.1*s, a-x*.6*s-u*3.3*s+d*.2*s]
    F.tube(spline(P, 4), [.78*s, .66*s, .54*s, .5*s, .36*s], .6*s)

def save(path, parts):
    """parts: {name: (verts, faces)}"""
    np.savez_compressed(path, **{f'{k}_{q}': a.astype(np.float32 if q == 'v' else np.int32) for k, (v, f) in parts.items() for q, a in (('v', v), ('f', f))})
