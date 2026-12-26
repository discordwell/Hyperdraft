# The arms of the ship D: a round turret on the deck, a post out of it, a boom with a heel and a sinew, a forearm, a hand. python3 arms_d.py -> mesh/d-arms.npz
import json, sys; from sdf import *; from body_a import HERE; import body_d as D
L1, L2 = 9.2, 17.5
def root(i): x = D.RIBS[i]; return V(x, 0, D.near(x)[0]+D.TURRET[1])
def crane(root, elbow, tip, wrist, d, up, s=1.15, curl=.4, thumb=1, spread=.9, h=.16, heel=3.4, close=0., bends=None):
    """post from root to elbow, boom from there to tip, forearm hanging from tip to wrist"""
    a, b, t, c = (np.asarray(v, float) for v in (root, elbow, tip, wrist)); e1, e2 = unit(b-a), unit(t-b); L1, L2 = np.linalg.norm(b-a), np.linalg.norm(t-b); H = b-e2*heel*s+e1*.6*s
    P = np.array([a-e1, b, t, c, c+unit(d)*8.5*s, H]); F = Field(P.min(0)-3.4*s, P.max(0)+3.4*s, h); n = unit(np.cross(e2, np.cross(e1, e2))); n = n if n@e1 > 0 else -n
    F.tube(spline([a-e1*.6, a+e1*L1*.1, a+e1*L1*.45, a+e1*L1*.8, b], 6), np.array([1.42, 1.36, 1.08, .94, .98])*s, .5); F.tube([a-e1*.5, a+e1*.35], 1.62*s, .15)
    F.ball(b, 1.12*s, .6); F.tube(spline([H, b+n*.12*s, b+e2*L2*.4+n*.55*s, b+e2*L2*.75+n*.35*s, t], 7), np.array([.62, 1.05, .9, .72, .74])*s, .6); F.ball(t, .86*s, .5)
    F.tube(spline([t, t*.5+c*.5, c], 6), np.array([.74, .62, .60])*s, .5)
    foot = a+unit(H-b)*1.25*s+e1*L1*.10; F.tube(spline([H-e2*.1, H*.5+foot*.5, foot], 6), np.array([.5, .24, .5])*s, .4); F.tube(spline([a+e1*L1*.45+e2*.8*s, b*.62+a*.38+e2*1.8*s, b+e2*L2*.27-n*.5*s], 6), np.array([.45, .26, .4])*s, .35)
    fingers(F, c, d, up, s, curl, spread=spread, thumb=thumb, close=close, bends=bends); return F.mesh(.45)
def stand(i, k=0):
    r = root(i); q = [1, -1, 1, 1, -1][i]*(-1 if k else 1); lean = [-.8, .9, -1.4, -1.0, 1.0][i]; b = r+V(lean, 0, L1*[1, .92, 1.08, .96, .9][i]); a = np.radians([34, 28, 40, 24, 32][i]); y = [-.34, -.42, -.30, -.40, -.36][i]
    t = b+unit((q*np.cos(a), y, np.sin(a)*.62))*L2*[.62, .56, .72, .60, .54][i]; c = t+V(q*.3, -.2, -[6.5, 7.6, 8.4, 6.0, 7.2][i]); return dict(root=r, elbow=b, tip=t, wrist=c, d=(.05*q, -.05, -1), up=(q*.8, -.6, 0), curl=[.34, .46, .4, .3, .5][i], thumb=-q)
def fold(i):
    """asleep: a short stub, the boom laid forward along her deck beside the next turret, the hand flat on the roof before it"""
    r = root(i); s = [1, -1, 1, -1, 1][i]; x1 = r[0]+10.6; b = r+V(.1, .3*s, 2.1); dk = lambda x: D.near(min(x, 47))[0]; t = V(x1, s*4.3, dk(x1)+.35); c = V(x1+4.8, s*4.7, dk(x1+4.8)+.35); return dict(root=r, elbow=b, tip=t, wrist=c, d=(1, .04*s, -.05), up=(0, s*.30, 1), curl=.12, thumb=-s, s=1.05, heel=2.0)
def nap(i):
    """asleep where her roof is shut: a short stub, the boom laid down to the near shoulder of her hull, and the hand hangs over her side and lies on it, its back to us"""
    r = root(i); X = r[0]; k = (6.4, 5.6, 6.1, 5.2, 6.7)[i]; b = r+V(.15, -.5, 1.7); zs = (8.3, 7.7, 8.0, 7.4, 6.6)[i]; sh = D.at(X+k, 9.4 if i < 4 else 8.6, -1, .75); c = D.at(X+k+1.3, zs, -1, .95); t = V(sh[0]-.2, sh[1]+.5, sh[2]+1.35); q = D.at(X+k+2.7, zs-6.4, -1, 1.15); d = unit(q-c); up = unit(np.cross(np.cross(d, V(.05, -1, .25)), d)); return dict(root=r, elbow=b, tip=t, wrist=c, d=d, up=up, curl=.10, thumb=1 if i % 2 else -1, spread=.75, s=.98, heel=2.0)
HELD = {'load3': (3, (-17.5, -23.5, 2.5)), 'load1': (1, (-1.0, -22.5, 8.5)), 'load2': (2, (-13.5, -23.0, 4.0)), 'load4': (4, (-31.5, -21.5, 9.5)), 'up3': (3, (-18.0, -17.0, 17.0)), 'low3': (3, (-9.0, -25.0, -7.5))}
def load(k):
    """a container by its upper edges, over her side; k in HELD: which arm, and where the middle of the container is"""
    i, c = HELD[k]; r = root(i); w, _, h = D.CRATE; s = 1.32; W = V(c[0]-w/2-.25, c[1], c[2]+h/2+.62*s); t = W+V(-3.6, 1.4, 8.2); b = r+V(-.6, -.5, L1*1.05); return dict(root=r, elbow=b, tip=t, wrist=W, d=(1, 0, -.03), up=(0, 0, 1), curl=.2, thumb=1, s=s, heel=3.0, bends=(.42, 1.05, .15))
ORG, K6 = V(0, 44, 30), 3.9                                     # page 6 (six_d.py): where she lies there and how large; what follows is in that quay's metres
def on_six(tip, wrist, s, i=3, **k):
    w = lambda p: (V(*p)-ORG)/K6; r = root(i); return dict(root=r, elbow=r+V(.6, -.4, 6.4), tip=w(tip), wrist=w(wrist), s=s*.56, heel=3.2, **k)
SIX = {'sixA': on_six((-66, -14, 78), (-61.8, -28, 27.4), 1.5, d=(1, 0, -.03), up=(0, 0, 1), bends=(.42, 1.05, .15), thumb=1), 'sixB': on_six((-66, -22, 88), (-62, -34, 53), 1.4, d=(-.08, -.05, -1), up=(.2, -1, .1), curl=.24, thumb=1),
       'sixC': on_six((-66, -44, 94), (-60, -80, 40), 1.9, d=(-.86, -.22, -.36), up=(-.16, -.74, .64), curl=.13, spread=1.5, thumb=-1), 'sixD': on_six((-66, -30, 120), (-60, -60, 104), 1.4, d=(-.3, .2, -1), up=(.2, -1, .1), curl=.2, thumb=1)}
if __name__ == '__main__':
    A = {f'stand{i}': crane(**stand(i)) for i in range(5)} | {f'fold{i}': crane(**fold(i)) for i in range(5)} | {f'nap{i}': crane(**nap(i)) for i in range(5)} | {k: crane(**load(k)) for k in HELD} | {k: crane(h=.12, **q) for k, q in SIX.items()}; J = json.load(open(f'{HERE}/mesh/d-{D.SHAPE}.json')); J['held'] = {k: v[1] for k, v in HELD.items()}; json.dump(J, open(f'{HERE}/mesh/d-{D.SHAPE}.json', 'w'))
    save(f'{HERE}/mesh/d-{D.SHAPE}-arms.npz', A)
