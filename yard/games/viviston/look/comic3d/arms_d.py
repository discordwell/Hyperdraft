# The arms of the ship D: a round turret on the deck, a post out of it, a boom with a heel and a sinew, a forearm, a hand. python3 arms_d.py -> mesh/d-arms.npz
import json, sys; from sdf import *; from body_a import HERE; import body_d as D
L1, L2 = 9.2, 17.5
def root(i): x = D.RIBS[i]; return V(x, 0, D.near(x)[0]+D.TURRET[1])
def crane(root, elbow, tip, wrist, d, up, s=1.15, curl=.4, thumb=1, h=.16, heel=3.4, close=0., bends=None):
    """post from root to elbow, boom from there to tip, forearm hanging from tip to wrist"""
    a, b, t, c = (np.asarray(v, float) for v in (root, elbow, tip, wrist)); e1, e2 = unit(b-a), unit(t-b); L1, L2 = np.linalg.norm(b-a), np.linalg.norm(t-b); H = b-e2*heel*s+e1*.6*s
    P = np.array([a-e1, b, t, c, c+unit(d)*8.5*s, H]); F = Field(P.min(0)-3.4*s, P.max(0)+3.4*s, h); n = unit(np.cross(e2, np.cross(e1, e2))); n = n if n@e1 > 0 else -n
    F.tube(spline([a-e1*.6, a+e1*L1*.1, a+e1*L1*.45, a+e1*L1*.8, b], 6), np.array([1.42, 1.36, 1.08, .94, .98])*s, .5); F.tube([a-e1*.5, a+e1*.35], 1.62*s, .15)
    F.ball(b, 1.12*s, .6); F.tube(spline([H, b+n*.12*s, b+e2*L2*.4+n*.55*s, b+e2*L2*.75+n*.35*s, t], 7), np.array([.62, 1.05, .9, .72, .74])*s, .6); F.ball(t, .86*s, .5)
    F.tube(spline([t, t*.5+c*.5, c], 6), np.array([.74, .62, .60])*s, .5)
    foot = a+unit(H-b)*1.25*s+e1*L1*.10; F.tube(spline([H-e2*.1, H*.5+foot*.5, foot], 6), np.array([.5, .24, .5])*s, .4); F.tube(spline([a+e1*L1*.45+e2*.8*s, b*.62+a*.38+e2*1.8*s, b+e2*L2*.27-n*.5*s], 6), np.array([.45, .26, .4])*s, .35)
    fingers(F, c, d, up, s, curl, thumb=thumb, close=close, bends=bends); return F.mesh(.45)
def stand(i, k=0):
    r = root(i); q = [1, -1, 1, 1, -1][i]*(-1 if k else 1); lean = [-.8, .9, -1.4, -1.0, 1.0][i]; b = r+V(lean, 0, L1*[1, .92, 1.08, .96, .9][i]); a = np.radians([34, 28, 40, 24, 32][i]); y = [-.34, -.42, -.30, -.40, -.36][i]
    t = b+unit((q*np.cos(a), y, np.sin(a)*.62))*L2*[.62, .56, .72, .60, .54][i]; c = t+V(q*.3, -.2, -[6.5, 7.6, 8.4, 6.0, 7.2][i]); return dict(root=r, elbow=b, tip=t, wrist=c, d=(.05*q, -.05, -1), up=(q*.8, -.6, 0), curl=[.34, .46, .4, .3, .5][i], thumb=-q)
if __name__ == '__main__':
    A = {f'stand{i}': crane(**stand(i)) for i in range(5)}
    save(f'{HERE}/mesh/d-{D.SHAPE}-arms.npz', A)
