# Act 2: the clans of the Melk that lie in the cordon for pay, and the first ship of the Court. blender -b -P act2.py -- OUTDIR name ...
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
# ---- the Sawline: two crews, one saw
def sawteeth(P, one=3.4, m=None):
    """a line of flat links with a tooth on each, hanging along P"""
    Q = smoothline(P, 30) if len(P) > 2 else [Vector(P[0]).lerp(Vector(P[1]), i/60) for i in range(61)]; L = [0]
    for a, b in zip(Q, Q[1:]): L.append(L[-1]+(b-a).length)
    k = round(L[-1]/one); at = lambda s: next(Q[i]+(Q[i+1]-Q[i])*((s-L[i])/max(1e-9, L[i+1]-L[i])) for i in range(len(L)-1) if L[i+1] >= s-1e-6)
    for i in range(k):
        a, b = at(L[-1]*i/k), at(L[-1]*(i+1)/k); d = (b-a).normalized(); u = Vector((-d.z, 0, d.x)); u = u if u.z < 0 else -u; w = Vector((0, .7, 0)); c = (a+b)/2
        for V, mm in (([a-d*.3-u*.9, b+d*.3-u*.9, b+d*.3+u*.9, a-d*.3+u*.9], dark()), ([a+u*.6, b+u*.6, a+d*.3+u*3.4], steel())): n = len(V); o = obj('link', [v+w for v in V]+[v-w for v in V], [tuple(range(n)), tuple(range(n, 2*n))[::-1]]+[(j, j+n, (j+1) % n+n, (j+1) % n) for j in range(n)], mm); fix(o)
        ball('pin', a+Vector((0, .8, 0)), .5, steel(), 8)
def tug(x=0, seed=3, flip=1):
    """one of the two: short and stout, all of it there to pull; under its bow the wheel over which the saw runs"""
    m = iron(); h = tube('hull', [(x+8, 0, 0), (x+2, 0, 0), (x-10, 0, 0), (x-16, 0, 0)], [6.4, 8.2, 8.2, 6.6], dark(), 8, smooth=False)
    for y in (-3.4, 3.4): bev(slab('beak', [(x+3, 5), (x+15, 1.6), (x+22, -5), (x+20, -9), (x+12, -6.4), (x+3, -5)], y-1.1, y+1.1, m), .3, 1)
    revolve('wheel', (x+18, -2.2, -5.6), [(5.2, 0), (5.2, .7), (4.3, 1.0), (4.3, 3.4), (5.2, 3.7), (5.2, 4.4)], steel(), (0, 1, 0), 26, False); revolve('hub', (x+18, -4.9, -5.6), [(1.7, 0), (1.9, .4), (1.9, 9.8)], dark(), (0, 1, 0), 16, False)
    for y, z in ((-4.4, 3.4), (4.4, 3.4), (0, -4.6)): bell((x-13, y, z), 4.4, 13)
    patch([h], 26, (3, 6), seed, where=lambda p, n: abs(n.x) < .6)
def sawline_a():
    tug(0); had = there(); sawteeth([(18.6, 0, -10.6), (19.5, 0, -19), (23, 0, -27)]); part('saw', had)
def sawline_pair():
    """two tugs, and between them one long toothed line"""
    tug(0, 3); tug(-92, 7); sawteeth([(18, 0, -10.6), (4, 0, -27), (-28, 0, -36), (-58, 0, -28), (-73, 0, -10.6)], 3.4)
# ---- the Kennel and its Hounds
def hound(x=0, y=0, z=0, k=1., seed=1):
    """a small jaw with one engine"""
    q = lambda L: [(x+u*k, z+v*k) for u, v in L]; r = random.Random(seed)
    for s in (1, -1): bev(slab('jaw', q([(-1, s*.4), (13, s*1.2), (17, s*.4), (15, s*4.0), (6, s*5.4), (-2, s*4.8)]), y-3.2*k, y+3.2*k, iron()), .3*k, 1); teeth((x+16.4*k, y, z+s*.9*k), (x+5*k, y, z+s*1.1*k), 4, 1.5*k, 5.4*k, steel(), (0, 0, -s), 0)
    tube('hull', [(x, y, z), (x-6*k, y, z), (x-9*k, y, z)], [4.6*k, 4.6*k, 3.8*k], dark(), 8, smooth=False); bell((x-7*k, y, z), 4.4*k, 11*k); c = PAINT[seed % 8]; box('plate', (x-3*k, y+4.3*k, z+1.2*k), (6*k, .6*k, 4*k), mat('p'+c, c), rot('Y', r.uniform(-.3, .3)))
def hound_a(): hound()
def kennel_a(full=True):
    """a long keel, and under it on racks the young ones, bow forward, some places empty"""
    m = iron(); h = beam('hull', [(-62, 3, 5, -2), (-54, 6.4, 9, -4), (-20, 6.6, 8.6, -3.6), (20, 5.6, 7.6, -3.4), (46, 4.6, 6, -3), (56, 3, 3, -3)], dark(), 4, smooth=False); bev(slab('bow', [(48, 7), (60, 5), (72, -1), (70, -5), (58, -5), (48, -4)], -5.4, 5.4, m), .5, 1)
    for i in range(6): x = 42-i*17.6; [arm((x-2, y, -3), (x-2, y, -11), 1.0, .8, m) for y in (-3.2, 3.2)]; box('clamp', (x-2, 0, -10.8), (3.6, 7.4, 1.6), dark()); box('band', (x-2, 0, 2.6), (2.6, 14.6, 13.4), m, bevel=.2)
    had = there()
    for i in (0, 1, 3, 5): hound(42-i*17.6-2.4, 0, -15.0, .66, i+1)
    part('hounds', had)
    for y, z in ((-4.4, 5.4), (4.4, 5.4), (0, -.6)): bell((-59, y, z), 4.4, 15)
    patch([h], 56, (4, 8), 3, where=lambda p, n: abs(n.x) < .6 and n.z > -.5, turn=.15)
# ---- the Anvil
def anvil_a():
    """a block, higher than it is long: plate on plate on plate, all of it turned to one; it only stands there"""
    r = random.Random(9); X = 14
    for i in range(7):
        x = 13-i*4.1; h = 24-abs(i-1.5)*1.6; w = 15-abs(i-1)*.8; c = ['#77706a', '#6a635e', '#837a6c', '#5f6a68', '#77706a', '#6d5a50', '#6a635e'][i]; k = r.uniform(-1.4, 1.4); bev(slab('leaf', [(x, -h+k+3), (x+2.6, -h+k+7), (x+3.0, h+k-7), (x, h+k-2), (x-1.2, h+k-3), (x-1.2, -h+k+4)], -w, w, mat('leaf%d' % i, c)), .45, 1)
    for z in (-12, 12): box('strap', (2, 0, z), (31, 31.4, 3.0), dark(), bevel=.3); [ball('bolt', (17.8, y, z), 1.2, steel(), 10) for y in (-11, -4, 4, 11)]
    h = tube('hull', [(-14, 0, 0), (-20, 0, 0), (-26, 0, 0)], [10, 9, 7.4], dark(), 8, smooth=False)
    for y, z in ((-5, 5.4), (5, 5.4), (-5, -5.4), (5, -5.4)): bell((-22, y, z), 4.8, 14)
    patch(named('leaf'), 16, (5, 9), 6, where=lambda p, n: n.x > .85 or abs(n.y) > .85, thick=.8, turn=.12); patch([h], 12, (3, 6), 5, where=lambda p, n: abs(n.x) < .6)
# ---- the Leech
def leech_a(full=.35):
    """a long thin beak on a round belly; the belly is iron staves over a red sack, and it swells as it drinks"""
    m = iron(); k = 1+.14*full; ball('sack', (0, 0, 0), 14.4*k, mat('sack', '#a03a33'), 26, scale=(1.15, 1, 1))
    for i in range(12): a = i*math.pi/6+.13; tube('stave', [Vector((-math.cos(u)*17.6*k, math.sin(u)*15.4*k*math.cos(a), math.sin(u)*15.4*k*math.sin(a))) for u in [.24+(math.pi-.48)*j/16 for j in range(17)]], 3.3, m, 6, flat=.3, smooth=False)
    for x in (-9, 9): revolve('hoop', (x*k, 0, 0), [(13.4*k, -.9), (14.6*k, -.9), (14.6*k, .9), (13.4*k, .9)], dark(), (1, 0, 0), 30, False)
    revolve('neck', (13, 0, 0), [(8.4, 0), (7.4, 3), (4.6, 7), (3.0, 12), (2.3, 26), (1.6, 40), (1.3, 47)], m, (1, 0, 0), 16, False); revolve('needle', (60, 0, 0), [(1.3, 0), (1.1, 6), (.04, 16)], steel(), (1, 0, 0), 12, False)
    for x in (24, 34, 46): revolve('ring', (x, 0, 0), [(1.9, -.8), (3.5-(x-24)*.03, -.8), (3.5-(x-24)*.03, .8), (1.9, .8)], dark(), (1, 0, 0), 16, False)
    for z in (5.6, -5.6): tube('pipe', smoothline([(8, 0, z*2.0), (20, 0, z*1.1), (30, 0, z*.42)], 8), .9, dark(), 8)
    h = tube('hull', [(-14, 0, 0), (-20, 0, 0), (-25, 0, 0)], [9, 8, 6.4], dark(), 8, smooth=False)
    for y, z in ((-4.4, 3.2), (4.4, 3.2), (0, -4.6)): bell((-22, y, z), 4.4, 13)
    patch([h], 14, (3, 6), 5, where=lambda p, n: abs(n.x) < .6); patch(named('stave'), 5, (4, 6), 7, where=lambda p, n: Vector((p.x*.5, p.y, p.z)).dot(n) > 8, thick=1.0)
# ---- the Strongarm
def strongarm_a(open_=.42):
    """one long boom, bent once, and at its end two flat jaws that stand open"""
    m = iron(); h = tube('hull', [(6, 0, 0), (0, 0, 0), (-16, 0, 0), (-22, 0, 0)], [6.4, 8.6, 8.6, 7.0], dark(), 8, smooth=False); revolve('turn', (0, 0, 7), [(6.4, 0), (6.4, 2.6), (5, 3.2)], m, (0, 0, 1), 20, False)
    for y in (-3.2, 3.2): arm((0, y, 9), (24, y, 25), 1.9, 1.7, m)
    arm((0, 0, 9), (24, 0, 25), 1.4, 1.4, dark()); revolve('elbow', (24.5, -5.4, 25), [(4.6, 0), (4.6, 10.8)], dark(), (0, 1, 0), 22, False); revolve('pin', (24.5, 5.2, 25), [(1.8, 0), (1.8, 1.0)], steel(), (0, 1, 0), 14, False); arm((24, 0, 25), (52, 0, 12), 2.7, 2.1, m)
    for t in (.3, .7): c = Vector((24, 0, 25)).lerp(Vector((52, 0, 12)), t); box('band', c, (2.4, 6.6, 6.4), dark(), rot('Y', .435))
    tube('ram', [(6, -4.6, 12), (22, -4.6, 13), (38, -3.6, 17.4)], [1.5, 1.5, .9], steel(), 10); revolve('wrist', (53, -5, 11.5), [(4.0, 0), (4.0, 10)], dark(), (0, 1, 0), 20, False)
    for s in (1, -1): q = rot('Y', .435-s*open_); at = lambda x, z: (lambda v: (v.x+53, v.z+11.5))(q @ Vector((x, 0, z))); bev(slab('jaw', [at(*p) for p in [(0, s*.6), (10, s*1.0), (25, s*.6), (27, s*2.0), (25, s*4.4), (12, s*5.6), (0, s*4)]], -6.4, 6.4, m), .4, 1); slab('pad', [at(*p) for p in [(9, s*.7), (26, s*.1), (26.6, s*1.4), (9, s*2)]], -6.8, 6.8, steel())
    for y in (-4.4, 4.4): bell((-18, y, 0), 5.0, 15)
    patch([h], 26, (3.4, 6.6), 6, where=lambda p, n: abs(n.x) < .6); patch(named('jaw', 'arm'), 7, (3, 5.4), 7, where=lambda p, n: abs(n.y) > .8 and p.x > 26, turn=.4)
# ---- Old Khan and his four sons
def khan(n, X=0):
    """five of the same ship, each a head taller than the last; the old man wears a plate for every year"""
    m = iron(); H = 10+n*6.4; r = random.Random(n); k = .8+n*.09
    bev(slab('stem', [(8*k, -11*k), (15*k, -9*k), (18*k, 0), (15.6*k, H*.6), (10.6*k, H), (6*k, H-1), (6*k, -10*k)], -5.4*k, 5.4*k, m), .6, 1); slab('edge', [(15*k, -9*k), (18.3*k, 0), (15.8*k, H*.6), (10.6*k, H+.4), (14*k, H*.58), (16*k, 0), (13.4*k, -8*k)], -1.6*k, 1.6*k, steel())
    for i in range(n+1): z = -7*k+i*(H+3*k)/(n+1.0); c = PAINT[(i*3+n) % 8]; bev(slab('rank', [(5*k, z), (13*k, z-1.2), (13.4*k, z+4.4*k), (5*k, z+5.2*k)], -7.4*k, 7.4*k, mat('p'+c, c)), .3, 1)
    h = tube('hull', [(8*k, 0, 0), (0, 0, 0), (-14*k, 0, 0), (-20*k, 0, 0)], [7*k, 8.4*k, 8*k, 6.4*k], dark(), 8, smooth=False)
    for y, z in ((-4.2, 3.4), (4.2, 3.4), (0, -4.4)): bell((-17*k, y*k, z*k), 4.3*k, 13*k)
    patch([h], 18+n*2, (3*k, 6*k), n+3, where=lambda p, q: abs(q.x) < .6)
    if n == 5: [chain([(15*k, y, -7*k), (17*k, y*1.1, -14*k), (13*k, y*.8, -21*k-abs(y)*-.6)], 2.6) for y in (-4, 0, 4)]
def khan_row():
    """all five, the smallest in front"""
    x = 0
    for n in (1, 2, 3, 4, 5):
        had = there(); khan(n); new = [o for o in bpy.context.scene.collection.objects if o.name not in had]; k = .8+n*.09
        for o in new: o.matrix_world = Matrix.Translation((x, 0, 0)) @ o.matrix_world
        x -= 60*k
def khan_a(): khan(5)
def son_1(): khan(1)
def son_2(): khan(2)
def son_3(): khan(3)
def son_4(): khan(4)
# ---- the Haul
def goods(kind, c, k=1.):
    x, y, z = c
    if kind == 0: crate(c, (15*k, 7*k, 7.4*k), '#5f7f8a')
    if kind == 1: revolve('tank', (x-7*k, y, z), [(1, 0), (4.4*k, 1.2*k), (5.2*k, 3*k), (5.2*k, 11*k), (4.4*k, 12.8*k), (1, 14*k)], mat('tank', '#a03a33'), (1, 0, 0), 22); [revolve('band', (x+q*k, y, z), [(5.2*k, -.6), (5.8*k, -.6), (5.8*k, .6), (5.2*k, .6)], dark(), (1, 0, 0), 22, False) for q in (-3.4, 3.4)]
    if kind == 2: bell((x+4*k, y, z), 5.4*k, 13*k); box('block', (x+6*k, y, z), (5*k, 8*k, 8*k), iron(), bevel=.4)
def haul_a(full=True):
    """an overhead rail as long as a town, a row of hooks under it, and on every hook something that was somebody's"""
    m = iron(); L0, L1 = -70, 92
    for y in (-4, 4):
        for z in (0, 9): box('rail', ((L0+L1)/2, y, z), (L1-L0, 1.7, 1.9), m)
        for i in range(17): x = L0+3+i*9.8; arm((x, y, 0), (x+4.9, y, 9), .6, .6, dark()); arm((x+4.9, y, 9), (x+9.8, y, 0), .6, .6, dark())
    for i in range(18): box('tie', (L0+i*9.5, 0, 9), (1.4, 8, 1.2), dark())
    bev(slab('nose', [(90, -2), (90, 11), (100, 8), (106, 1), (102, -3)], -5.4, 5.4, m), .6, 1)
    for i, x in enumerate((78, 44, 10, -24)):
        box('trolley', (x, 0, -2), (8, 10, 3), dark(), bevel=.3); [revolve('wheel', (x+q, y-1, 0), [(1.7, 0), (1.7, 2)], steel(), (0, 1, 0), 14, False) for q in (-2.6, 2.6) for y in (-4, 4)]; chain([(x, 0, -3.6), (x, 0, -11)], 2.4); tube('hook', smoothline([(x, 0, -10.6), (x-.3, 0, -14), (x+2.2, 0, -17), (x+4.6, 0, -15), (x+4.4, 0, -12.6)], 6), [.9, 1.0, 1.2, .9, .05], steel(), 9)
    for i, x in enumerate((78, 44, 10)):
        had = there(); goods(i, (x+1, 0, -26)); [tube('sling', [(x+2, 0, -16.6), (x+1+q*6, y*3, -21)], .4, dark(), 5) for q in (-1, 1) for y in (-1, 1)]; part('load%d' % i, had)
    h = tube('hull', [(-44, 0, 6), (-52, 0, 6), (-78, 0, 6), (-86, 0, 6)], [10, 14, 14, 11], dark(), 8, smooth=False)
    for y, z in ((-7, 12), (7, 12), (-7, 0), (7, 0)): bell((-80, y, z), 7.0, 22)
    patch([h], 60, (5, 10), 6, where=lambda p, n: abs(n.x) < .6, thick=.8, turn=.15); patch(named('nose'), 6, (4, 7), 5, where=lambda p, n: abs(n.y) > .8)
# ---- the Shieldwall
def bowplate(i, c, w, h, r):
    """the bow of one beaten ship used as a shield, edge up and nose out: nine of them, no two alike"""
    x, y, z = c; col = ['#a8553c', '#5f7f8a', '#c9b58a', '#56705e', '#9a7a48', '#8a8f78', '#b98472', '#77706a', '#d6cbb2'][i]; m = mat('sh%d' % i, col); W, H = w/2, h/2; O = [
        [(-1, -.8), (-.8, -1), (.8, -1), (1, -.8), (1, .8), (.8, 1), (-.8, 1), (-1, .8)], [(-1, -1), (1, -1), (1, .7), (0, 1.12), (-1, .7)], [(-.75, -1), (.75, -1), (1.06, -.2), (.9, 1), (-.9, 1), (-1.06, -.2)], [(-1, -.6), (0, -1.12), (1, -.6), (1, 1), (-1, 1)], [(1.05*math.cos(a*math.pi/8), 1.08*math.sin(a*math.pi/8)) for a in range(16)],
        [(-1.06, -1), (1.06, -1), (.82, 1.04), (-.82, 1.04)], [(-1, -.9), (.9, -1.06), (1.04, .9), (-.9, 1.05)], [(-.5, -1.08), (.5, -1.08), (1.04, -.45), (1.04, .45), (.5, 1.08), (-.5, 1.08), (-1.04, .45), (-1.04, -.45)], [(-1.04, -1), (.4, -1.06), (1, -.5), (1, 1.04), (-1, 1)]][i]; n = len(O); D = r.uniform(5, 13); keel = i % 3
    at = lambda u, v, d: Vector((x+d, y+u*W, z+v*H)); V = [at(u, v, -2.5) for u, v in O]+[at(u, v, 1.6) for u, v in O]+[at(u*.90, v*.90, 2.6) for u, v in O]; F = [tuple(range(n))[::-1]]+[(j+k*n, (j+1) % n+k*n, (j+1) % n+(k+1)*n, j+(k+1)*n) for k in (0, 1) for j in range(n)]; o = obj('rim', V, F, dark()); fix(o)
    ridge = [(0, .72, D), (0, -.72, D)] if keel == 0 else [(-.72, .0, D), (.72, 0, D)] if keel == 1 else [(-.3, .1, D), (.3, .1, D)]; V = [at(u*.90, v*.90, 2.6) for u, v in O]+[at(*q) for q in ridge]; F = []
    side = lambda u, v: 0 if ((v if keel == 0 else -u) >= 0) else 1
    for j in range(n):
        a, b_ = side(*O[j]), side(*O[(j+1) % n]); F += [(j, (j+1) % n, n+a)] if a == b_ else [(j, (j+1) % n, n+b_), (j, n+b_, n+a)]
    o = obj('shield', V, F, m); fix(o); [ball('bolt', at(u*.95, v*.95, 2.4), .6, steel(), 8) for u, v in O[::2 if n > 8 else 1]]
    if i in (0, 4, 6): c2 = ['#d6cbb2', 0, 0, 0, '#5f7f8a', 0, '#a8553c'][i]; patch([o], 2, (4, 7), i+2, [c2], turn=.5)
def shieldwall_a():
    """the bows of nine beaten ships side by side, three by three, edge to edge and over one another; behind them one short hull that pushes"""
    r = random.Random(3); m = iron(); w, h = 27, 21; box('back', (-5, 0, 0), (4, 3*w-8, 3*h-8), dark()); [arm((-4, y, 0), (-22, y*.35, 0), 3, 3, m) for y in (-30, 30)]
    
    for j in range(3):
        for i in range(3): had = there(); bowplate(j*3+i, (1.6+r.uniform(-1.5, 1.5), (1-i)*w, (1-j)*h), w, h, r); part('p%d' % (j*3+i), had)
    h_ = tube('hull', [(-6, 0, 0), (-16, 0, 0), (-32, 0, 0), (-40, 0, 0)], [22, 21, 16, 12], dark(), 8, smooth=False); patch([h_], 44, (5, 10), 6, where=lambda p, n: abs(n.x) < .7, thick=.8)
    for y, z in ((-8, 7), (8, 7), (-8, -7), (8, -7)): bell((-36, y, z), 7.4, 22)
# ---- the Auditor, the first of the Court: a comb
def auditor_a(out=(2, 5, 6)):
    """a comb: one long exact bar, and under it ten thin square rods, all alike; one more stands out for everything it has counted, and with those it strikes"""
    w, ln, hole = mat('white', WHITE), mat('line', LINE), mat('hole', '#3a4552'); box('bar', (0, 0, 9), (124, 15, 11), w); box('hair', (0, 7.52, 10.6), (124, .06, .26), ln)
    for i in range(10): x = 51.3-i*11.4; long = 34 if i in out else 13; had = there(); box('rod', (x, 0, 4-long/2), (4.6, 4.6, long), w); box('tip', (x, 0, 4-long+.9), (4.64, 4.64, .3), ln); part('rod%d' % i, had)
ALL = {f.__name__: f for f in (sawline_a, sawline_pair, hound_a, kennel_a, anvil_a, leech_a, strongarm_a, khan_a, khan_row, son_1, son_2, son_3, son_4, haul_a, shieldwall_a, auditor_a)}
VIEW = {'khan_row': dict(yaw=24, tip=-4, h=700), 'anvil_a': dict(yaw=36, tip=-4), 'shieldwall_a': dict(yaw=52, tip=-3, up=8), 'auditor_a': dict(yaw=16, tip=0, up=12, h=700), 'haul_a': dict(yaw=20, tip=-3, up=7, h=700), 'sawline_pair': dict(yaw=14, tip=-3, h=800), **{n: dict(yaw=30, tip=-4, h=1100) for n in ('khan_a', 'son_1', 'son_2', 'son_3', 'son_4')}}
if __name__ == '__main__':
    out, *names = sys.argv[sys.argv.index('--')+1:]
    for n in names or ALL: clear(); MATS.clear(); ALL[n](); v = VIEW.get(n, {}); view(**v); shoot_parts(f'{out}/{n}', 1500, v.get('h', 900))
