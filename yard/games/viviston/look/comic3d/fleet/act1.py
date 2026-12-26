# Act 1, the way there: clans of the Melk. blender -b -P act1.py -- OUTDIR name name ...
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
def pick(r, n=5): return [r.choice(PAINT) for _ in range(n)]
# ---- the Lurker: a club
def missile(x=0, k=1., paint='#a8553c'):
    m = iron(); revolve('missile', (x, 0, 0), [(2.6*k, 0), (3.4*k, .6), (3.6*k, 3), (6.8*k, 8), (8.6*k, 15), (9.0*k, 23), (8.2*k, 31), (6.0*k, 37), (3.6*k, 40.5)], m, (1, 0, 0), 24, False); revolve('nose', (x, 0, 0), [(3.7*k, 40.3), (3.0*k, 43), (.2, 49)], steel(), (1, 0, 0), 14, False)
    for a, b, r in ((9, 11, 7.9), (26, 28, 9.0)): revolve('band', (x, 0, 0), [(r*k, a), ((r+.7)*k, a+.1), ((r+.7)*k, b-.1), (r*k, b)], dark(), (1, 0, 0), 24, False)
    revolve('paint', (x, 0, 0), [(9.12*k, 17.6), (9.22*k, 20.5), (9.2*k, 24.4)], mat('p'+paint, paint), (1, 0, 0), 24, False)
def lurker_a():
    """the missile is the ship; what flies it is a stick with a claw at its end"""
    h = tube('hull', [(2, 0, 0), (-10, 0, 0), (-28, 0, 0), (-36, 0, 0)], [2.8, 2.8, 3.5, 3.1], dark(), 8, smooth=False)
    for i in range(3): a = i*2*math.pi/3+.5; y, z = math.cos(a), math.sin(a); arm((-2, y*3, z*3), (4, y*8.4, z*8.4), 1.5, 1.4, iron()); arm((4, y*8.4, z*8.4), (15, y*11.6, z*11.6), 1.4, .9, iron())
    for z in (2.2, -2.2): bell((-33, 0, z), 2.5, 8)
    patch([h], 24, (2.4, 4.6), 4, where=lambda p, n: abs(n.x) < .6); had = there(); missile(3, 1.18); part('missile', had)
def lurker_b():
    """a little tug that lies on the back of its missile"""
    had = there(); missile(-6, 1.05); part('missile', had)
    h = tube('hull', [(12, 0, 13), (6, 0, 14), (-10, 0, 14), (-16, 0, 14)], [2.4, 4.2, 4.6, 3.8], dark(), 8, smooth=False)
    for x in (8, -5): box('clamp', (x, 0, 9.6), (3, 13, 4), iron(), bevel=.3); [box('clamp', (x, y, 4), (3, 1.6, 13), iron(), bevel=.3) for y in (-9.4, 9.4)]
    for y in (-3, 3): bell((-13, y, 14), 3.4, 11)
    patch([h], 20, (2.6, 5), 4, where=lambda p, n: abs(n.x) < .6)
# ---- the Catcher: a wide V one sees through
def net(at, n=9, k=11, r=.34, m=None):
    """a net between two booms: at(t, u) is a place in it, t along the booms, u from the one to the other"""
    m = m or mat('net', '#4c464a'); ts = [.16+.84*i/(n-1) for i in range(n)]; us = [j/k for j in range(k+1)]
    for t in ts: tube('rope', [at(t, u/2) for u in [q/k for q in range(2*k+1)]], r*(1.5 if t == 1 else 1), m, 6)
    for u in us[1:-1]: tube('rope', [at(t, u) for t in ts], r, m, 6)
def catcher_a():
    """two long booms wide open, and the net between them drawn back into a bag"""
    P, Q = Vector((0, 0, 3)), Vector((40, 0, 25)); m = iron(); flip = lambda v: Vector((v.x, v.y, -v.z))
    for f in (lambda v: v, flip): arm(f(P), f(P.lerp(Q, .5)), 1.9, 1.5, m); arm(f(P.lerp(Q, .48)), f(Q), 1.6, .8, m); [arm(f(P.lerp(Q, t))-Vector((.8, 0, 0)), f(P.lerp(Q, t))+Vector((.8, 0, 0)), 2.1-t, 2.1-t, dark()) for t in (.25, .5, .75)]; ball('tip', f(Q), 1.7, steel(), 14)
    def at(t, u): a, b = P.lerp(Q, t), flip(P.lerp(Q, t)); p = a.lerp(b, u); s = 4*u*(1-u); return p-Vector((s*19*t, 0, 0))+Vector((0, -s*7*t, 0))
    net(at); h = tube('hull', [(3, 0, 0), (-4, 0, 0), (-16, 0, 0), (-21, 0, 0)], [4.6, 6.0, 6.0, 5.0], dark(), 8, smooth=False); revolve('hinge', (1, -5, 0), [(4.4, 0), (4.4, 10)], iron(), (0, 1, 0), 20, False)
    for y in (-3.9, 3.9): bell((-18, y, 0), 3.7, 12)
    patch([h], 26, (3, 6), 6, where=lambda p, n: abs(n.x) < .6)
# ---- the Scavenger: a ball of wrecks
def lump(c, R, seed=3, n=46):
    r = random.Random(seed); c = Vector(c); ball('core', c, R*.72, dark(), 16)
    for i in range(n):
        a, z = r.uniform(0, 2*math.pi), r.uniform(-1, 1); s = math.sqrt(1-z*z); d = Vector((s*math.cos(a), s*math.sin(a), z)); q = d.to_track_quat('Z', 'Y').to_matrix() @ rot('Z', r.uniform(0, 3)) @ rot('X', r.uniform(-.5, .5)); col = r.choice(PAINT+[IRON, DARK, IRON]); k = r.random()
        if k < .62: box('bit', c+d*R*r.uniform(.68, .86), (r.uniform(.4, .85)*R, r.uniform(.25, .55)*R, r.uniform(.08, .3)*R), mat('p'+col, col), q, bevel=.12)
        elif k < .8: revolve('bit', c+d*R*.62, [(R*.16, 0), (R*.19, R*.34), (R*.23, R*.5)], mat('eng', CAST), q @ Vector((.5, 0, 1)), 14, False)
        else: arm(c+d*R*.5, c+q @ Vector((.4*R, .2*R, 0))+d*R*.95, R*.05, R*.04, iron())
def scavenger_a():
    """a squat hull, and before it on three chains all that it has picked up, larger than itself"""
    h = tube('hull', [(2, 0, 0), (-5, 0, 0), (-18, 0, 0), (-24, 0, 0)], [8, 10, 9.6, 8], dark(), 6, smooth=False); box('front', (3, 0, 0), (3, 17, 17), iron(), bevel=.4)
    for y, z in ((0, 7), (-6, -4), (6, -4)): ball('eye', (5, y, z), 1.7, steel(), 12); had = there(); chain([(5.5, y, z), (12, y*.8, z*.8), (19, y*.45, z*.45-1)], 2.6); part('chain', had)
    had = there(); lump((29, 0, -1), 14); part('lump', had)
    for y, z in ((-5.4, 4.6), (5.4, 4.6), (0, -5.4)): bell((-20, y, z), 4.8, 14)
    patch([h], 24, (3.6, 7), 6, where=lambda p, n: abs(n.x) < .6)
def scavenger_b():
    """a wrecking crane that flies: a short thick jib on a squat hull, and the ball on one heavy chain close before it"""
    h = tube('hull', [(8, 0, -6), (2, 0, -6), (-16, 0, -6), (-22, 0, -6)], [6, 8, 8, 6.6], dark(), 6, smooth=False); m = iron(); revolve('turn', (-2, 0, 0), [(6.6, 0), (6.6, 2.4), (5.6, 3)], m, (0, 0, 1), 20, False)
    for y in (-4, 4): arm((-4, y, 3), (17, y*.35, 17), 2.0, 1.5, m); arm((-12, y, -1), (-9, y*.7, 14), 1.1, .9, dark()); tube('stay', [(-9, y*.7, 14), (17, y*.35, 17.5)], .5, dark(), 6)
    for t in (.3, .6): arm(Vector((-4, -4, 3)).lerp(Vector((17, -1.4, 17)), t), Vector((-4, 4, 3)).lerp(Vector((17, 1.4, 17)), t), .8, .8, dark())
    revolve('wheel', (17.6, -2, 17.4), [(3.4, 0), (3.4, 4)], steel(), (0, 1, 0), 20, False); had = there(); chain([(21, 0, 17), (24.5, 0, 12), (26, 0, 7)], 2.8); part('chain', had); had = there(); lump((27, 0, -5), 13); part('lump', had)
    for y in (-4.6, 4.6): bell((-18, y, -6), 5.0, 14)
    patch([h], 22, (3.6, 7), 6, where=lambda p, n: abs(n.x) < .6)
# ---- the Boarder: a pipe with teeth
def boarder_a():
    m = iron(); L = 20; revolve('pipe', (0, 0, 0), [(6.6, 0), (9.4, 1), (9.4, L), (10.6, L+.4), (10.6, L+4.6), (9.0, L+5), (7.9, L+4.4), (7.7, 4)], m, (1, 0, 0), 28, False); revolve('dark', (0, 0, 0), [(7.6, 5), (7.5, 5.2)], mat('hole', '#2b2830'), (1, 0, 0), 28, False)
    for i in range(14): a = i*2*math.pi/14; y, z = math.cos(a), math.sin(a); p = Vector((L+4.4, y*9.7, z*9.7)); t = Vector((-z, 0, 0)); s = Vector((0, -z, y)); o = obj('tooth', [p-s*1.9-Vector((0, y, z))*.9, p+s*1.9-Vector((0, y, z))*.9, p+s*1.9+Vector((0, y, z))*.9, p-s*1.9+Vector((0, y, z))*.9, Vector((L+11.4, y*8.4, z*8.4))+s*1.2], [(3, 2, 1, 0), (0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], steel()); fix(o)
    for x in (4, 11): revolve('band', (x, 0, 0), [(9.4, 0), (10.2, .1), (10.2, 1.9), (9.4, 2)], dark(), (1, 0, 0), 28, False)
    for i in range(6): box('rung', (6+i*3, 0, -7.0), (.7, 7, .7), dark())
    for y in (-4.4, 4.4): bell((0, y, 0), 5.0, 14)
    patch(named('pipe'), 13, (3.4, 6), 8, where=lambda p, n: 1 < p.x < L-2 and Vector((0, p.y, p.z)).dot(n) > 5, turn=.4)
# ---- the Fuse: an old hull with nobody in it
def fuse_a():
    """an old tanker in what is left of its own paint, and nobody in it: swollen from inside, every seam open, and one sees what stands behind them"""
    r = random.Random(5); X = [-34, -25, -16, -7, 2, 11, 20]; R = [8.4, 11.2, 12.8, 13.6, 13.4, 12.0, 9.0]; rim = lambda x: hermite(list(zip(X, R)), x)[0]; N = 10; OLD = ['#c9a45a', '#c9a45a', '#bd9850', '#d4b571', '#c9a45a', '#a8553c', '#8a7a63']
    for x, q in zip(X, R): revolve('frame', (x-.8, 0, 0), [(q-2.4, 0), (q+.9, 0), (q+.9, 1.6), (q-2.4, 1.6)], dark(), (1, 0, 0), N*2, False)
    for x in (-29.5, -20.5, -11.5, -2.5, 6.5, 15.5): revolve('tank', (x, 0, 0), [(3, -3.6), (rim(x)-4.6, -3.0), (rim(x)-3.4, 0), (rim(x)-4.6, 3.0), (3, 3.6)], mat('tank', '#8f3b2c'), (1, 0, 0), 22)
    for i in range(6):
        for j in range(N):
            if r.random() < .16: continue
            a0, a1 = (j+.04)*2*math.pi/N, (j+.96)*2*math.pi/N; x0, x1 = X[i]+1.0, X[i+1]-1.0; lift = r.choice([0, 0, .5, 1.2, 3.0, 5.4]); corner = r.randrange(4); c = r.choice(OLD); V = []; n = 0
            for x in (x0, x1):
                for a in (a0, a1): q = rim(x)+.4+lift*(1 if n == corner else .45 if n in (corner ^ 1, corner ^ 2) else 0); V += [Vector((x, math.cos(a)*q, math.sin(a)*q)), Vector((x, math.cos(a)*(q+.6), math.sin(a)*(q+.6)))]; n += 1
            o = obj('stave', V, [(0, 2, 6, 4), (1, 5, 7, 3), (0, 4, 5, 1), (2, 3, 7, 6), (0, 1, 3, 2), (4, 6, 7, 5)], mat('p'+c, c)); fix(o)
    revolve('cap', (20, 0, 0), [(8.8, 0), (8.6, 2), (6.6, 6), (3.4, 8.6), (.4, 9.4)], mat('p#bd9850', '#bd9850'), (1, 0, 0), 14, False); revolve('back', (-35, 0, 0), [(8.0, 0), (5.4, -4)], iron(), (1, 0, 0), 14, False); bell((-37, -1.0, 1.4), 4.4, 13, (-1, .1, .10)); arm((-34, 0, 6), (-39, 0, 5), 1.2, 1.0, iron())
# ---- the hard ones: the Ambush
def ambush_a(out=0.):
    """it lies there like a rock or like something long dead: shut plates one over another, heaped to a hump, flat below; in five cracks along its foot something bright"""
    r = random.Random(11); TONES = ['#6f6963', '#625d58', '#7c746a', '#5a605e', '#6d705f', '#735649', '#56534f']; top = lambda x: hermite([(-40, 1.5), (-33, 8), (-22, 12.5), (-10, 20), (3, 23), (15, 17.5), (26, 14), (35, 7.5), (42, 1.5)], x)[0]; deep = lambda x: hermite([(-40, 2), (-28, 11), (-8, 16), (12, 15.5), (30, 9.5), (42, 2)], x)[0]
    loft('core', [[Vector((x, math.cos(a)*deep(x)*.92, max(-4.4, math.sin(a)*(top(x)*.9+4)-3))) for a in [2*math.pi*j/24 for j in range(24)]] for x in range(-40, 43, 2)], mat('core', '#2f2c33'), smooth=False)
    for i in range(12):                                                                       # rows of plates from the bow aft, each over the next one; torn edges, no two alike
        x0 = 41-i*6.9; long = r.uniform(12, 15.5)
        for j in range(7):
            a0 = -.5+j*.60+r.uniform(-.08, .08); a1 = a0+.72+r.uniform(-.04, .14); V = []; e = [r.uniform(-1.8, 1.8) for _ in range(5)]
            for k in range(5):
                a = a0+(a1-a0)*k/4
                for l in range(3): t = l/2; x = x0-long*t+(e[k] if l == 2 else e[k]*.4 if l == 0 else 0); X = min(max(x, -39.5), 41.5); up = .8+3.0*t; V.append(Vector((x, -math.cos(a)*(deep(X)+up), math.sin(a)*(top(X)+up*1.1) if a > 0 else math.sin(a)*(7.5+up))))
            c = r.choice(TONES); o = obj('scale', V, [(k*3+l, (k+1)*3+l, (k+1)*3+l+1, k*3+l+1) for k in range(4) for l in range(2)], mat('p'+c, c)); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = 1.5; s.offset = 1
    for i in range(5):                                                                        # its blades: wide, bent forward like claws
        x = -25+i*12.6; L = (17.5, 20.5, 25, 25, 19)[i]+16*out; q = .12+.25*out; P = lambda t, w: (x+q*L*t*t*1.4+w*(1-t**1.6), -4.4-L*t); left = [P(t/6, -2.9) for t in range(7)]; right = [P(t/6, 2.9) for t in range(6)][::-1]
        had = there(); y = deep(x)*.45; bev(slab('blade', left+right, y-.9, y+.9, steel()), .25, 1); part('b%d' % i, had)
def ambush_open(): ambush_a(1.)
# ---- the Mocker: Talok's scout
def mocker_a():
    """one short hull, and on one great joint three tools that do what her hands do: one throws, one holds, one keeps off; a scout of Talok's, with his red on the joint"""
    m = iron(); red = mat('red', '#7c2c2c'); h = beam('hull', [(-34, 3.4, 3.4, -3.4), (-26, 6.6, 7.0, -7.0), (-10, 7.0, 7.4, -7.4), (0, 5.6, 6.4, -6.4), (4, 3, 4, -4)], dark(), 3.4); revolve('joint', (0, -9, 0), [(8.2, 0), (9.0, .9), (9.0, 17.1), (8.2, 18)], red, (0, 1, 0), 28, False); revolve('pin', (0, -10.6, 0), [(3.0, 0), (3.5, .8), (3.5, 21)], steel(), (0, 1, 0), 18, False)
    arm((2, 0, 5), (13, 0, 21), 3.6, 2.8, m); bev(slab('sling', [(8, 22), (13, 17), (22, 19), (31, 25.5), (34, 34), (30.4, 35), (27, 29.4), (20, 25.6), (14, 28.4), (12.4, 35.4), (8.6, 35)], -7, 7, m), .6, 1); ball('shot', (20.6, 0, 32.4), 6.0, steel(), 14)                                # it throws
    arm((6, 0, 0), (17, 0, 0), 4.4, 3.8, m); bev(slab('clamp', [(15, -9), (39, -11), (43, -8), (43, -3.4), (38.6, -3.4), (37, -6.4), (20.4, -5), (20.4, 5), (37, 6.4), (38.6, 3.4), (43, 3.4), (43, 8), (39, 11), (15, 9)], -7.4, 7.4, m), .5, 1); [bev(slab('jaw', [(35.6, 6.8*s), (43.6, 3.6*s), (43.6, 1.5*s), (36, 3.4*s)], -7.8, 7.8, steel()), .2, 1) for s in (1, -1)]         # it holds
    arm((2, 0, -5), (10, 0, -21), 3.6, 3.0, m); bev(slab('shield', [(-2, -22), (6, -20.4), (18, -21.4), (31, -27), (37.4, -34), (34, -36.4), (22, -34), (10, -28.4), (0, -26)], -12.5, 12.5, m), .7, 1); [box('rib', (x, 0, z), (2.2, 25.6, 1.2), dark(), rot('Y', a)) for x, z, a in ((8, -20.6, .0), (18, -21.8, .2), (28, -26.0, .45))]                              # it keeps off
    for y, z in ((-3.8, 3.2), (3.8, 3.2), (0, -3.8)): bell((-31, y, z), 4.0, 13)
    patch([h], 24, (3.4, 6.4), 9, where=lambda p, n: abs(n.x) < .6 and p.x < -8); patch(named('shield', 'clamp', 'sling'), 12, (3.6, 6.6), 3, where=lambda p, n: (abs(n.y) > .8 or n.z > .5) and p.x < 36, turn=.4)
# ---- the Flayer: a burr
def flayer_a():
    """saws of every size all round, and no place on it to put a hand"""
    ball('hull', (0, 0, 0), 9.5, dark(), 14, scale=(1.35, 1, 1)); r = random.Random(7); S = [(2, 0, 10.5), (30, .1, 4.6), (55, -.3, 9.4), (88, .2, 5.6), (116, -.2, 11.5), (146, .3, 5.0), (212, .1, 5.0), (236, -.3, 9.2), (264, .2, 5.2), (292, -.1, 12.0), (322, .25, 4.6), (342, -.3, 6.2)]
    for a, side, q in S:
        a = math.radians(a); d = Vector((math.cos(a)*1.25, -.12+side, math.sin(a))); n = Vector((side*1.4, -1, .5*math.sin(a*2))); c = d.normalized()*(12.5+q*.35); c.x *= 1.25; arm(d*4, c, 1.7, 1.2, iron()); saw(c, q, round(8+q*1.3), n, .6, broken=(2,) if q > 9 else ())
    for x, z, q in ((8, 5, 6.4), (-3, -5.4, 7.2), (1, 6, 4.6)): saw((x, -13-q*.2, z), q, round(8+q*1.3), (.75, -.35, z*.06), .6)
    for z in (3.6, -3.6): bell((-14, 0, z), 4.4, 15)
    patch(named('hull'), 16, (3, 5.6), 9, where=lambda p, n: abs(n.x) < .8)
# ---- the bosses: The Forty (Clan Ku Saran)
def forty_a(gape=0.):
    """the bows of forty ships that were broken, forged into one: two jaws of them, and behind that a wedge of plates that runs away to its engines"""
    r = random.Random(40); h = loft('hull', [[Vector((x, y*w, z*t)) for y, z in ((-1, -.55), (-1, .55), (-.55, 1), (.55, 1), (1, .55), (1, -.55), (.55, -1), (-.55, -1))] for x, w, t in ((26, 17, 34), (10, 18, 35), (-20, 16, 28), (-60, 11, 17), (-84, 7, 9))], dark(), smooth=False); fix(h)
    for side in (1, -1):
        q = rot('Y', -side*gape); at = lambda v: Vector((22, 0, 0))+q @ (Vector(v)-Vector((22, 0, 0)))
        for i in range(10):
            for y0 in (-9, 9):
                z = side*(2.2+i*3.5); c = r.choice(PAINT+[IRON]); L = r.uniform(22, 44)-i*.6+(8 if i in (0, 3, 7) else 0); w = r.uniform(5.6, 8.6); t = r.uniform(1.5, 2.3); sharp = r.random() < .7
                a, b = Vector((20, y0, z)), Vector((20+L, y0+r.uniform(-1.5, 1.5), z-side*r.uniform(0, 1.6)*i*.35)); s = Vector((0, 1, 0)); mid = a.lerp(b, .55 if sharp else .8); V = [a+s*x*w+Vector((0, 0, k*t)) for k in (-1, 1) for x in (-1, 1)]+[mid+s*x*w*.86+Vector((0, 0, k*t*.95)) for k in (-1, 1) for x in (-1, 1)]+([b+Vector((0, 0, k*.25)) for k in (-1, 1)] if sharp else [b+s*x*w*.6+Vector((0, 0, k*t*.8)) for k in (-1, 1) for x in (-1, 1)])
                F = [(0, 1, 5, 4), (2, 6, 7, 3), (0, 4, 6, 2), (1, 3, 7, 5), (0, 2, 3, 1)]+([(4, 5, 8), (6, 9, 7), (4, 8, 9, 6), (5, 7, 9, 8)] if sharp else [(4, 5, 9, 8), (6, 10, 11, 7), (4, 8, 10, 6), (5, 7, 11, 9), (8, 9, 11, 10)]); o = obj('bow', [at(v) for v in V], F, mat('p'+c, c)); fix(o)
    patch([h], 170, (6, 13), 3, where=lambda p, n: abs(n.x) < .7 and p.x < 24, thick=1.0, turn=.12)
    for y, z in ((-4.4, 5), (4.4, 5), (-4.4, -5), (4.4, -5), (0, 0)): bell((-82, y, z), 4.2, 15)
def forty_b():
    """all bow: a ram as high as it is long, its edge forty stems side by side, like a comb with broken teeth"""
    r = random.Random(41); h = loft('hull', [[Vector((x, y*w, z*t)) for y, z in ((-1, -.7), (-1, .7), (-.6, 1), (.6, 1), (1, .7), (1, -.7), (.6, -1), (-.6, -1))] for x, w, t in ((30, 6, 46), (14, 13, 42), (-18, 14, 28), (-56, 11, 16), (-88, 7, 9))], dark(), smooth=False); fix(h)
    for i in range(26):
        z = -44+i*3.5; L = r.uniform(10, 30)*(1 if i % 6 else .35); c = r.choice(PAINT+[IRON, STEEL]); w = r.uniform(5, 7.4); x0 = 24; o = obj('stem', [Vector((x0, -w, z-1.8)), Vector((x0, w, z-1.8)), Vector((x0, w, z+1.8)), Vector((x0, -w, z+1.8)), Vector((x0+L, 0, z-1.2)), Vector((x0+L, 0, z+1.2))], [(0, 1, 2, 3), (0, 4, 1), (3, 2, 5), (0, 3, 5, 4), (1, 4, 5, 2)], mat('p'+c, c)); fix(o)
    patch([h], 170, (6, 12), 3, PAINT+[IRON, '#6a635e'], where=lambda p, n: abs(n.x) < .8 and p.x < 28, thick=.9, turn=.15)
    for y, z in ((-3.6, 4.6), (3.6, 4.6), (-3.6, -4.6), (3.6, -4.6)): bell((-86, y, z), 4.6, 17)
# ---- The Winch (Clan Gor'tal)
def winch_a(gape=.3):
    """one drum as large as a harbour, between two cheeks of plate, and before it a press of two slabs, out of which its chain runs"""
    m = iron(); revolve('drum', (0, -13, 0), [(23, 0), (23, 2), (15, 2.4), (15, 23.6), (23, 24), (23, 26)], m, (0, 1, 0), 40, False)
    for i in range(12): revolve('coil', (0, -9.6+i*1.75, 0), [(15.6, -.75), (16.9, 0), (15.6, .75)], dark(), (0, 1, 0), 40)
    for i in range(10): a = i*math.pi/5; box('spoke', (math.cos(a)*11.5, 13.2, math.sin(a)*11.5), (19, 1.0, 2.6), dark(), rot('Y', -a))
    revolve('hub', (0, 12.6, 0), [(5.4, 0), (6.0, 1.0), (4.2, 3.0), (2.0, 3.6)], steel(), (0, 1, 0), 20, False)
    for y in (-16, 16): bev(slab('cheek', [(-26, -9), (-8, -19), (6, -14), (27, -8), (27, 8), (6, 14), (-8, 19), (-26, 9)] if y < 0 else [(-26, -7), (-14, -9), (27, -8), (27, 8), (-14, 9), (-26, 7)], y-1.4, y+1.4, m), .3, 1)
    for s in (1, -1):
        had = there(); q = rot('Y', -s*gape); at = lambda x, z: (lambda v: (v.x+25, v.z+s*2))(q @ Vector((x-25, 0, z-s*2))); bev(slab('jaw', [at(*p) for p in [(23, s*2), (56, s*1.2), (62, s*5), (62, s*11), (54, s*14), (34, s*13), (23, s*9)]], -15, 15, m), .8, 1); slab('plate', [at(*p) for p in [(30, s*1.7), (61.6, s*.8), (62.4, s*4.4), (58, s*3.2), (30, s*3.4)]], -15.6, 15.6, steel())
        for x in (34, 45): c = at(x, s*7.4); box('band', (c[0], 0, c[1]), (2.6, 31.4, 13), dark(), q)
        patch([o for o in named('jaw') if o.name not in had], 9, (5, 9), 7+s, where=lambda p, n: abs(n.y) > .8 or abs(n.z) > .8, thick=.7, turn=.3); part('up' if s > 0 else 'low', had)
    revolve('hinge', (25, -17, 0), [(6, 0), (6, 34)], dark(), (0, 1, 0), 24, False); had = there(); chain([(16, 0, 8), (30, 0, 2), (50, 0, 0), (78, 0, -5), (98, 0, -13)], 6.2); part('chain', had)
    for z in (6.4, -6.4):
        for y in (-7, 7): bell((-24, y, z), 6.4, 20)
    patch(named('cheek'), 26, (6, 11), 6, where=lambda p, n: abs(n.y) > .8 and p.x < 22, thick=.8, turn=.3)
# ---- The Muster (Clan Vokshar)
def dart(at=(0, 0, 0), k=1., n=0):
    """one of twelve: all iron and engine, a straight back and a slanting belly, flat on both sides so that it lies against its neighbours; hooks above and below hold it to them; each crew has its own blunt tool in front, and all of them the same sage band"""
    r = random.Random(n*7+1); x, y, z = at; P = lambda L: [(x+u*k, z+v*k) for u, v in L]; q = lambda *v: Vector((x+v[0]*k, y+v[1]*k, z+v[2]*k)); had = there(); m = iron()
    bev(slab('hull', P([(-13, -4.6), (-13, 6.4), (4, 6.8), (15, 3.4), (17, -2.4), (5, -6.6), (-8, -6.4)]), y-4*k, y+4*k, m if n % 2 else mat('iron2', '#6a635e')), .5*k, 1); slab('strip', P([(-8, -6.6), (-3.4, -6.7), (-3.4, 6.95), (-8, 6.8)]), y-4.15*k, y+4.15*k, mat('band', '#8a8f78')); kind = n % 3
    if kind == 0: bev(slab('tool', P([(13, 4.6), (20, 5.0), (24, 3), (24, -4), (20, -5.6), (14, -4)]), y-5*k, y+5*k, steel()), .6*k, 1)                         # a block
    if kind == 1: arm(q(14, 0, .6), q(23, 0, -.6), 1.7*k, 1.5*k, dark()); bev(slab('tool', P([(20, 7), (24, 7), (25.4, 5), (25.4, -6), (24, -8), (20, -8)]), y-2.6*k, y+2.6*k, steel()), .5*k, 1)      # a hammer
    if kind == 2: bev(slab('tool', P([(14, 3.6), (27, -2.6), (26, -5), (13.4, -3.4)]), y-4.4*k, y+4.4*k, steel()), .4*k, 1)                                   # a wedge
    for s in (1, -1): slab('hook', P([(-1, 6.4*s), (4, 6.2*s), (4.6, 9.2*s), (1.6, 9.8*s), (2.2, 8*s), (-.6, 8*s)]), y-1.6*k, y+1.6*k, dark())
    bell(q(-12, 0, .9), 4.6*k, 13*k); patch([o for o in bpy.context.scene.collection.objects if o.name not in had and o.name.startswith('hull')], 7, (3*k, 5.4*k), n+3, where=lambda p, nn: abs(nn.y) > .8 or nn.z > .8, thick=.35*k, turn=.4)
def muster_a(apart=0.):
    """twelve, plate to plate: together they are one great point, and they come apart"""
    r = random.Random(3); n = 0; g = 1+apart
    for c, col in enumerate((1, 2, 3, 3, 2, 1)):
        for i in range(col): dart((-c*26*g+r.uniform(-3, 3)*apart, r.uniform(-9, 9)*apart, (i-(col-1)/2)*15.2*g+r.uniform(-2, 2)*apart), 1, n); n += 1
def muster_b():
    """a shoal: the same twelve, loose, all of one mind"""
    muster_a(.55)
def darts():
    for n in range(3): had = there(); dart((-n*62, 0, 0), 1, n); part('d%d' % n, had)
def runner_a():
    """the Forty's: one of its bows that has torn itself loose, a long wedge in its old paint, with the torn end behind it, and one engine that is too large for it"""
    red = mat('own', '#b9472f'); h = loft('bow', [[Vector((x, y*w, z*t+up)) for y, z in ((-1, -.55), (-1, .55), (-.45, 1), (.45, 1), (1, .55), (1, -.55), (.45, -1), (-.45, -1))] for x, w, t, up in ((46, .8, 1.0, -2.2), (38, 4.2, 3.4, -1.6), (18, 8.4, 6.6, 0), (-6, 9.6, 7.8, 0), (-16, 9.4, 7.6, 0))], red); bev(h, .3, 1)
    r = random.Random(7)
    for i in range(16): a = i*2*math.pi/16; c, z = math.cos(a)*9.2, math.sin(a)*7.4; L = r.uniform(3, 11); bev(obj('torn', [Vector((-13, c-1.7, z)), Vector((-13, c+1.7, z)), Vector((-16-L, c+r.uniform(-1, 1), z*1.12)), Vector((-13, c-1.7, z*.93)), Vector((-13, c+1.7, z*.93)), Vector((-16-L, c+r.uniform(-1, 1), z*1.04))], [(0, 1, 2), (5, 4, 3), (0, 2, 5, 3), (2, 1, 4, 5), (1, 0, 3, 4)], r.choice([red, red, iron()])), .08, 1)
    box('keel', (-19, 0, 0), (18, 6, 5), dark()); [box('strut', (-20, y, z), (16, 1.3, 1.3), iron(), rot('Y', .1*(1 if z > 0 else -1))) for y in (-5, 5) for z in (-4, 4)]; box('band', (4, 0, 0), (3.2, 20.6, 16.6), iron())
    patch([h], 7, (4, 8), 5, PAINT, where=lambda p, n: abs(n.x) < .7 and p.x < 26, thick=.7, turn=.2); bell((-26, 0, 0), 8.6, 24)
ALL = {f.__name__: f for f in (runner_a, forty_a, forty_b, winch_a, muster_a, muster_b, darts, lurker_a, lurker_b, catcher_a, scavenger_a, scavenger_b, boarder_a, fuse_a, ambush_a, ambush_open, mocker_a, flayer_a)}
VIEW = {'runner_a': dict(yaw=24, tip=-7), 'forty_a': dict(yaw=34, tip=-8, up=8), 'forty_b': dict(yaw=38, tip=-4, up=6), 'winch_a': dict(yaw=24, tip=-6), 'muster_a': dict(yaw=20, tip=-6), 'muster_b': dict(yaw=20, tip=-6), 'darts': dict(yaw=20, tip=-8), 'boarder_a': dict(yaw=48, tip=-6), 'catcher_a': dict(yaw=20, tip=-4), 'ambush_a': dict(yaw=20, tip=-4), 'ambush_open': dict(yaw=20, tip=-4), 'flayer_a': dict(yaw=22, tip=-6), 'mocker_a': dict(yaw=24, tip=-6)}
if __name__ == '__main__':
    out, *names = sys.argv[sys.argv.index('--')+1:]
    for n in names or ALL: clear(); MATS.clear(); ALL[n](); view(**VIEW.get(n, {})); shoot_parts(f'{out}/{n}', 1500, 900)
