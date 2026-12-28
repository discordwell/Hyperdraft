# Act 3: the Court. White, exact, without a seam; right angles and one hair line; each is one shape, and what it does is that shape moving. blender -b -P act3.py -- OUTDIR name ...
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
def W(): return mat('white', WHITE)
def L(): return mat('line', LINE)
def H(): return mat('hole', '#3a4552')
def S(): return mat('shade', SHADE)
def frame4(w, h, d, t, at=(0, 0, 0), m=None):
    """four beams round a square opening"""
    x, y, z = at; m = m or W(); box('f', (x, y, z+h/2-t/2), (w, d, t), m); box('f', (x, y, z-h/2+t/2), (w, d, t), m); box('f', (x-w/2+t/2, y, z), (t, d, h-2*t), m); box('f', (x+w/2-t/2, y, z), (t, d, h-2*t), m)
def hair(P, Q, t=.18):
    P, Q = Vector(P), Vector(Q); box('hair', (P+Q)/2, tuple(max(abs(b-a), t) for a, b in zip(P, Q)), L())
# they are seen from the front, a little from the left and from above; +y is towards us
def eclipse_a(at=.62):
    """one perfect square, thin as a sheet, that slides before a second one: a frame through which one sees the light"""
    frame4(44, 44, 5, 5, (-24, 0, 0)); hair((-46, 2.55, -20.4), (-2, 2.55, -20.4)); box('rail', (6, -1.2, -21), (104, 1.6, 2.4), W()); box('rail', (6, -1.2, 21), (104, 1.6, 2.4), W())
    had = there(); box('sheet', (-24+58*at, 4.2, 0), (37, 1.2, 37), W()); hair((-24+58*at-18.5, 4.85, 0), (-24+58*at+18.5, 4.85, 0)); part('sheet', had)
def conclave_a(gap=9.):
    """a cube, and when it opens two halves with a gap as wide as a hand"""
    for s in (1, -1):
        had = there(); z = s*(10+gap/2); box('half', (0, 0, z), (38, 30, 20), W())
        hair((-19, 15.03, z+s*7.2), (19, 15.03, z+s*7.2)); part('up' if s > 0 else 'low', had)
    box('heart', (0, -4, 0), (22, 14, gap+2), H())
def pardon_a():
    """a plain ring, and thin threads out of it to all the others"""
    R, r = 20, 5.2; V, F = [], []; n = 72
    for i in range(n): a = 2*math.pi*i/n; c, s = math.cos(a), math.sin(a); V += [Vector((c*q, y, s*q)) for q, y in ((R+r/2, -3), (R+r/2, 3), (R-r/2, 3), (R-r/2, -3))]
    for i in range(n):
        for k in range(4): a, b = i*4+k, i*4+(k+1) % 4; c, d = ((i+1) % n)*4+(k+1) % 4, ((i+1) % n)*4+k; F.append((a, d, c, b))
    o = obj('ring', V, F, W()); fix(o); tube('hair', [Vector((math.cos(a)*20, 3.05, math.sin(a)*20)) for a in [2*math.pi*i/90 for i in range(91)]], .1, L(), 5, cap=False)
    had = there()
    for a, l in ((-2.75, 40), (-2.45, 34), (-.75, 38), (-.42, 46), (-1.6, 30)): P = Vector((math.cos(a)*22.6, 0, math.sin(a)*22.6)); Q = P+Vector((math.cos(a)*l, 4, math.sin(a)*l*.7-6)); tube('thread', smoothline([P, P.lerp(Q, .5)+Vector((0, 0, -3)), Q], 10), .22, L(), 5); box('foot', Q, (2.4, 2.4, 2.4), W())
    part('threads', had)
def barrier_a():
    """a flat wall, no front and no back; three hollows, each as wide as a palm, by which it can be hauled away"""
    box('wall', (0, 0, 0), (96, 9, 44), W()); hair((-48, 4.53, 15.6), (48, 4.53, 15.6)); [(box('hollow', (x, 4.4, -2), (18, .5, 14), S()), box('hollow', (x, 4.7, 4.2), (18, .3, 1.6), H())) for x in (-28, 0, 28)]
def champion_a():
    """one long level lance through a square plate"""
    box('plate', (0, 0, 0), (5, 36, 36), W()); had = there(); box('lance', (41, 0, 0), (90, 4.4, 4.4), W()); slab('tip', [(86, 2.2), (86, -2.2), (102, 0)], -2.2, 2.2, W()); part('lance', had); box('block', (-14, 0, 0), (24, 13, 13), W()); hair((-26, 6.53, -3.4), (-2, 6.53, -3.4)); hair((2.53, -18, 12), (2.53, 18, 12)); box('eyelet', (2.55, 0, 0), (.2, 7.4, 7.4), H())
def successor_a(full=False):
    """a block with an exact square hole right through it; when another one breaks, the hole fills"""
    frame4(58, 40, 26, 11); hair((-29, 13.03, -16.4), (29, 13.03, -16.4))
    if full: tug = box('guest', (0, 0, 0), (30, 12, 14), iron())
def curfew_a(at=(.28, .72)):
    """a half circle of rail, and blocks that run to and fro on it and come to rest over whoever is to sleep"""
    R = 46; n = 64; V, F = [], []
    for i in range(n+1): a = math.pi*i/n; c, s = math.cos(a), math.sin(a); V += [Vector((c*q, y, s*q)) for q, y in ((R+2.2, -4), (R+2.2, 4), (R-2.2, 4), (R-2.2, -4))]
    for i in range(n):
        for k in range(4): a, b = i*4+k, i*4+(k+1) % 4; F.append((a, a+4, b+4, b))
    F += [(0, 1, 2, 3), tuple(range(n*4, n*4+4))[::-1]]; o = obj('rail', V, F, W()); fix(o); [box('foot', (s*46, 0, -3), (13, 14, 7), W()) for s in (1, -1)]; tube('hair', [Vector((math.cos(a)*46, 4.05, math.sin(a)*46)) for a in [math.pi*i/60 for i in range(61)]], .1, L(), 5)
    for k, t in enumerate(at): a = math.pi*(1-t); had = there(); c = Vector((math.cos(a)*46, 0, math.sin(a)*46)); box('block', c, (15, 15, 12), W(), rot('Y', math.pi/2-a)); box('pad', c-Vector((math.cos(a), 0, math.sin(a)))*7.2, (12, 12, 3), S(), rot('Y', math.pi/2-a)); part('block%d' % k, had)
def clearance_a(at=.42):
    """a straight line from one edge of the sky to the other, and one block that goes along it"""
    box('line', (0, 0, 0), (300, 5, 3.4), W()); hair((-150, 2.53, -.4), (150, 2.53, -.4)); had = there(); x = -150+300*at; frame4(17, 26, 9, 5.0, (x, 0, -6)); box('blade', (x, 0, -21.6), (22, 13, 5.4), W()); box('edge', (x, 0, -24.5), (22, 13, .5), L()); part('block', had)
def edict_a(at=1):
    """two pillars, between them three square openings one over the other, and a thick slab that stands before the one that is forbidden: up, middle or down"""
    for x in (-19, 19): box('pillar', (x, 0, 0), (10, 13, 88), W())
    for z in (-41, -14, 14, 41): box('beam', (0, 0, z), (28, 13, 6), W())
    hair((-24, 6.53, 37), (-14, 6.53, 37)); hair((14, 6.53, 37), (24, 6.53, 37)); had = there(); z = (27.5, 0, -27.5)[at]; box('slab', (0, 8.6, z), (33, 4.4, 25), W()); hair((-16.5, 10.83, z-8.8), (16.5, 10.83, z-8.8)); part('slab', had)
def sentence_a(low=0.):
    """a ceiling: twelve blocks edge to edge, hanging side by side, and all of them come down"""
    box('beam', (0, 0, 22), (186, 26, 6), W()); hair((-93, 13.03, 20.6), (93, 13.03, 20.6))
    for i in range(12): x = -84.7+i*15.4; had = there(); box('stem', (x, 0, 15-low/2), (3.4, 3.4, 10+low), S()); box('block', (x, 0, 0-low), (15.1, 24, 20), W()); hair((x-7.5, 12.03, -7.4-low), (x+7.5, 12.03, -7.4-low)); part('b%02d' % i, had)
ALL = {f.__name__: f for f in (eclipse_a, conclave_a, pardon_a, barrier_a, champion_a, successor_a, curfew_a, clearance_a, edict_a, sentence_a)}
if __name__ == '__main__':
    out, *names = sys.argv[sys.argv.index('--')+1:]
    for n in names or ALL: clear(); MATS.clear(); ALL[n](); w, h = 1500, 900; view(yaw={'champion_a': 20, 'conclave_a': 24, 'successor_a': 24, 'clearance_a': 6, 'sentence_a': 10, 'edict_a': 20}.get(n, 16), tip=0, up=9, far=2.0, w=w, h=h); shoot_parts(f'{out}/{n}', w, h)
