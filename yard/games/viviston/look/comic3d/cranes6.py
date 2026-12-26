# Her arms as cranes for pages 1, 2, 5.3 and 6: pillar, jib, and a wrist that hangs from it like a rope. The hand is shut (a hook block), round a box, or open. python3 cranes6.py -> mesh/six-*.npz
import json; from sdf import *; from body_b import RIBS, root, HERE
K = 2.5; C = V(0, 26, 19); loc = lambda p: (V(*p)-C)/K           # from the quay's metres to hers
def shut(F, o, d, up, s):
    """a hand shut and seen from outside: nothing of it says hand"""
    d = unit(d); u = unit(V(*up)-d*(V(*up)@d)); x = np.cross(d, u); R = np.array([x, d, u]); F.tube([o-d*.3*s, o+d*1.0*s], [.62*s, 1.0*s], .5); F.ball(o+d*2.0*s, (1.35*s, 1.75*s, 1.2*s), .7*s, R); F.ball(o+d*3.1*s-u*.2*s, (1.05*s, .95*s, 1.0*s), .6*s, R)
def round_box(F, c, box, s):
    """the same hand spread over the top of a box, from behind: a dark cap with an edge that comes down on two sides"""
    c = V(*c); w, d, h = box; top = c+V(0, 0, h/2); F.tube([top+V(0, 0, 2.6*s), top+V(0, 0, 1.0*s)], [.66*s, 1.0*s], .6); F.box(top+V(0, 0, .28*s), (w/2+.62*s, 1.75*s, .52*s), .5*s, .9)
    for q in (1, -1): F.box(top+V(q*(w/2+.36*s), 0, -.95*s), (.42*s, 1.6*s, 1.35*s), .4*s, .5)
def arm(r, b, J, H, kind, s=1.5, d=(0, 0, -1), up=(0, -1, 0), box=None, h=.17, thin=1., heel=3.6, curl=.15, spread=1.3, thumb=1, bends=None):
    r, b, J, H = (V(*p) for p in (r, b, J, H)); e1, e2, e3 = unit(b-r), unit(J-b), unit(H-J); P = np.array([r-e1*4, b-e2*heel*1.3, b, J, H, H+unit(d)*9*s, H-V(0, 0, 6)]); F = Field(P.min(0)-4*s, P.max(0)+4*s, h); L1, L2 = np.linalg.norm(b-r), np.linalg.norm(J-b); t = 1.25*thin
    F.tube(spline([r-e1*2, r+e1*L1*.12, r+e1*L1*.4, r+e1*L1*.75, b], 6), np.array([2.35, 1.9, 1.35, 1.05, 1.0])*t, .8); F.ball(b, 1.1*t, .8); T = b-e2*heel*t+e1*.5
    n = unit(np.cross(e2, np.cross(e1, e2))); n = n if n@e1 > 0 else -n
    F.tube(spline([T, b+n*.12, b+e2*L2*.35+n*.6, b+e2*L2*.72+n*.35, J], 7), np.array([.6, 1.1, .98, .74, .66])*t, .8); F.ball(J, .78*t, .5)
    foot = r+unit(T-b)*1.7*t+e1*L1*.06; F.tube(spline([T-e2*.1, T*.5+foot*.5, foot], 6), np.array([.5, .27, .7])*t, .55); F.tube(spline([r+e1*L1*.42+e2*.9*t, b*.62+r*.38+e2*1.9*t, b+e2*L2*.27-n*.5*t], 6), np.array([.5, .3, .42])*t, .4)
    F.tube(spline([J, J*.6+H*.4, H], 6), np.array([.66*t, .5*t, .62*s]), .5)       # the wrist, long and slack like a rope
    if kind == 'shut': shut(F, H, d, up, s)
    elif kind == 'none': F.tube([H-V(*d)*.6*s, H+V(*d)*.5*s], [.62*s, 1.05*s], .5)      # a cuff of hide; what grows on there is hard and built beside it
    elif kind == 'box': round_box(F, box[0], box[1], s)
    else: fingers(F, H, d, up, s, curl, spread, thumb=thumb, bends=bends)
    return F.mesh(.45)
def up_to(r, J, L=12., bend=(0, 0, 1), L2=None):
    """the joint of pillar and jib over a root, for a jib that ends at J"""
    v = V(*J)-r; v = V(v[0], v[1], 0); return r+unit(V(0, 0, 1)*1.0-.10*unit(v)+V(-.06, 0, 0))*L
BOX = (4.45, 12.5, 5.8)
def rest(i, aim=(.8, -.45), L2=13., drop=5.5):
    r = root(i); b = up_to(r, r+V(*aim, 0)*10, 11.6); J = b+unit(V(aim[0], aim[1], .03))*L2; return arm(r, b, J, J+V(.15, 0, -drop), 'shut', 1.15, (0, 0, -1), (aim[1], -aim[0], 0), thin=.86)
W_ = {   # page 6, the working one, on the third rib: where the jib ends, where the hand is, in the quay's metres
 '1': dict(J=(4, 8, 96), box=(5, 6, 66)), '2': dict(J=(-52, -8, 94), H=(-54, -13, 74)), '3': dict(J=(-76, -22, 70), box=(-84, -44, 10)), '4': dict(J=(4, 8, 96), box=(5, 6, 66)), '5': dict(J=(4, 9, 93), box=(4.5, 8, 59.5)),
 '6': dict(J=(-12, -34, 84), H=(-14, -52, 44)), '7': dict(J=(-10, -44, 82), H=(-12, -72, 42), kind='open', d=(.06, -.16, -1), up=(.1, -1, .15), curl=.2, spread=1.5), '8': dict(J=(-14, -52, 66), H=(-17, -86, 19), kind='open', d=(.72, .62, -.03), up=(.05, -.03, 1), curl=.10, spread=1.35)}
def work(n, s=1.9):
    w = W_[n]; r = root(2); J = loc(w['J']); b = up_to(r, J, 12.5)
    if 'box' in w: c = loc(w['box']); top = c+V(0, 0, BOX[2]/2); return arm(r, b, J, top+V(0, 0, 2.6*1.5), 'box', 1.5, box=(c, BOX), thin=.95)
    return arm(r, b, J, loc(w['H']), w.get('kind', 'shut'), s if 'kind' in w else 1.35, w.get('d', (0, 0, -1)), w.get('up', (0, -1, 0)), thin=.95, curl=w.get('curl', .2), spread=w.get('spread', 1.3))
KEEL = json.load(open(f'{HERE}/mesh/b.json'))['keel']            # from her tail on
def wait(i, kind='open'):
    """in a fight, below her: the same crane turned over, as cranes run under a bridge: a short pillar from the keel, a level jib with its heel and free sinew, and a hand that hangs from it, quiet"""
    from body_b import off; z = KEEL[4-i]; r = V(RIBS[i]+float(off(z)), 0, z-.3); L = [4.4, 4.9, 4.5, 5.0, 4.6][i]; b = r+V(-.35, -1.6, -L); J = b+V(6.4, -1.5, .25); H = J+V(.15, -.1, -[2.1, 1.7, 2.3, 1.8, 2.2][i])
    return arm(r, b, J, H, kind, 1.32, (.03, -.04, -1), (.34, -1, .08), thin=.86, heel=3.4, curl=[.20, .30, .16, .36, .24][i], spread=[1.15, .8, 1.3, .7, 1.0][i], thumb=1)
# page 6, the strip: the same arm on the fourth rib, she half as large again and her arms at .56 (six_b.py). Places in the quay's metres
K6, O6, AT6 = 3.9, V(0, 34, 30), .56
def far(J, H, s=1.45, **k):
    r = root(3); q = lambda p: r+((V(*p)-O6)/K6-r)/AT6; J, H = q(J), q(H); return r, arm(r, up_to(r, J, 13.), J, H, k.pop('kind', 'open'), s, thin=1.0, **k)
def shrunk(t): r, (v, f) = t; return (v-r)*AT6+r, f
if __name__ == '__main__':
    out = {f'work{n}': work(n) for n in W_} | {f'rest{i}': rest(i, a) for i, a in ((0, (.85, -.4)), (1, (.6, -.7)), (3, (-.75, -.5)), (4, (-.9, -.3)), (2, (.7, -.6)))}
    out |= {f'wait{i}': wait(i) for i in range(5)} | {f'cuff{i}': wait(i, 'none') for i in range(5)}
    # above her: one hand that has hold of a ship, one held flat over a bay
    r = root(2); b = r+V(-2.6, -1.4, 8.6); J = b+V(3.6, -2.0, 6.4); out['hold2'] = arm(r, b, J, J+V(.5, -.2, 1.4), 'open', 1.35, (.10, -.05, 1), (.1, 1, .05), thin=.84, heel=3.2, curl=.95, spread=.9, thumb=-1)
    r = root(1); b = r+V(-1.0, -1.4, 6.6); J = b+V(4.4, -1.8, .9); out['guard1'] = arm(r, b, J, J+V(1.2, -.2, .25), 'open', 1.5, (1, -.05, .10), (.08, .30, -1), thin=.84, heel=3.2, curl=.12, spread=1.25, thumb=1)
    out['six2'] = shrunk(far((-62, -10, 72), (-62, -28, 34), 1.5, d=(1, 0, -.03), up=(0, 0, 1), bends=(.42, 1.05, .15)))
    out['six3'] = shrunk(far((-66, -20, 84), (-64, -38, 52), 1.3, d=(-.12, -.1, -1), up=(.2, -1, .1), curl=.22, spread=1.4))
    out['six4'] = shrunk(far((-60, -50, 72), (-58, -84, 27), 1.9, d=(-.92, .20, -.22), up=(-.10, -.80, .60), curl=.10, spread=1.9, thumb=-1))
    # page 2: the first arm takes the red box off the quay, from behind; page 1: one arm up with a box
    r = root(0); c = V(22.5, -20.5, -2.2); J = V(20.5, -17.0, 22.0); b = up_to(r, J, 12.); out['take0'] = arm(r, b, J, c+V(0, 0, BOX[2]/2+2.6*1.3), 'box', 1.3, box=(c, BOX), thin=.95)
    r = root(1); J = r+V(13.5, -3, 14.5); b = up_to(r, J, 12.); c = J+V(.5, 0, -10.5); out['lift1'] = arm(r, b, J, c+V(0, 0, BOX[2]/2+2.6*1.3), 'box', 1.3, box=(c, BOX), thin=.95)
    r = root(3); J = r+V(11.5, -4, 14.0); b = up_to(r, J, 12.); c3 = J+V(.4, 0, -9.0); out['lift3'] = arm(r, b, J, c3+V(0, 0, BOX[2]/2+2.6*1.2), 'box', 1.2, box=(c3, BOX), thin=.95)
    r = root(3); J = V(-25, -25, 13); b = up_to(r, J, 12.); w = V(-31.6, -30, -8.7); out['swing3'] = arm(r, b, J, w, 'open', 1.55, (1, 0, -.05), (.05, 0, 1), thin=.98, curl=.2, bends=(.42, 1.05, .15))      # 8.3: the blue box swings from it as she climbs
    # 8.1, in metres: palm flat on the quay, fingers towards us, the arm going up behind it out of the picture
    F = Field((-20, -22, -1), (20, 34, 46), .3); s = 4.3; fingers(F, V(0, 9.5, 3.6), (0, -1, -.09), (0, -.09, 1), s, .09, 1.55, thumb=-1); F.tube(spline([V(0, 7, 3.4), V(-.6, 12.5, 9), V(-2.5, 17, 24), V(-5, 21, 45)], 8), [3.3, 3.2, 3.5, 4.6], 2.4); out['slam'] = F.mesh(.5)
    F = Field((-26, -44, -8), (26, 34, 8), .3); fingers(F, V(1, -22, 0), (0, 1, 0), (0, 0, 1), 6.6, .06, 1.15, thumb=1); F.tube([(1, -44, 0), (1, -20, 0)], [4.4, 4.6], 1); out['shadow'] = F.mesh(.4)      # page 6.9: only its shadow is seen
    save(f'{HERE}/mesh/six-arms.npz', out); json.dump({'boxes': {f'work{n}': loc(w['box']).tolist() for n, w in W_.items() if 'box' in w} | {'take0': [22.5, -20.5, -2.2], 'lift1': c.tolist(), 'lift3': c3.tolist(), 'swing3': [-28.8, -30, -12.3]}}, open(f'{HERE}/mesh/six.json', 'w'))
