# Page 1: the station from far off and a little below, like a tree on a hill. blender -b -P page1.py -- out.png WxH a|b
import sys, os; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from lib import *; import json, numpy as np, her
IV, CORAL, TEAL = '#f0e4c8', '#e3a48c', '#2f6f78'
SAILS = ['#d9583c', '#e8b84a', '#f3ead2', '#7fb0a4', '#e59a72', '#c9d2a4', '#3f7f8c', '#b8615a']
def sheet(name, P, Q, m, parent=None, n=8, belly=0.):
    """a sail between two edges"""
    P, Q = smoothline(P, n), smoothline(Q, n); V, F = [], []; k = 6
    for a, b in zip(P, Q):
        for j in range(k+1): t = j/k; V.append(a.lerp(b, t)+Vector((0, belly*math.sin(math.pi*t), 0)))
    for i in range(len(P)-1):
        for j in range(k): F.append((i*(k+1)+j, i*(k+1)+j+1, (i+1)*(k+1)+j+1, (i+1)*(k+1)+j))
    return obj(name, V, F, m, True, parent=parent)
def boat(c, az, L, r, pitch=0., kind=None):
    """a Bitaxi ship: a long thin hull and sails for light; no two are rigged alike"""
    P = empty('boat'); m = mat('ivory', IV); w = mat('wood', '#b98f62'); q = r.uniform(.8, 1.25)
    tube('hull', smoothline([(L*.62, 0, L*.05), (L*.3, 0, L*.008), (0, 0, -L*.012), (-L*.3, 0, L*.01), (-L*.48, 0, L*.07)], 5), [L*.004, L*.03*q, L*.05*q, L*.036*q, L*.008], r.choice([m, m, w]), 10, flat=.8, up=(0, 0, 1), parent=P)
    kind = kind if kind is not None else r.choice([1, 1, 2, 2, 3, 0]); xs = {0: [], 1: [r.uniform(-.05, .12)], 2: [.16, -.16], 3: [.24, 0, -.22]}[kind]
    for x in xs or [0]:
        h = L*r.uniform(.34, .62)*(1 if kind < 3 else .75); rake = r.uniform(-.25, .1); T = Vector((L*x+h*rake, 0, h)); tube('mast', [(L*x, 0, 0), T], [L*.009, L*.003], m, 6, parent=P)
        if not xs: tube('furled', smoothline([(L*(x-.22), 0, L*.06), (L*x, 0, h*.55), T], 5), [L*.006, L*.022, L*.004], mat('s'+SAILS[0], r.choice(SAILS)), 8, parent=P); continue
        c1 = r.choice(SAILS); b = r.uniform(.10, .2)*L*r.choice((1, -1)); s = r.uniform(.24, .42)*L
        sheet('sail', [T, T.lerp(Vector((L*(x+.05), 0, L*.05)), .5)+Vector((s*.12, 0, 0)), (L*(x+.07), 0, L*.06)], [T+Vector((-s*.10, 0, L*.015)), (L*x-s*.72, b*.4, h*.55), (L*x-s, b*.5, L*r.uniform(.07, .16))], mat('s'+c1, c1), P, belly=b)
    P.matrix_world = Matrix.Translation(c) @ Matrix.Rotation(az, 4, 'Z') @ Matrix.Rotation(-pitch, 4, 'Y'); return P
def melk(c, az, L, r):
    """all bow and engine, plated with pieces of the ships it broke, each in its old paint; no funnel, no deckhouse"""
    P = empty('melk'); at = lambda f, a=0, b=0: Vector((f*L, a*L, b*L)); cols = ['#a4472c', '#6b4a3c', '#8c8a72', '#3f4a50', '#c08a3c', '#7fb0a4', '#d8cfb8']
    tube('bow', [at(.52, 0, -.02), at(.40, 0, -.01), at(.16), at(-.04)], [L*.008, L*.055, L*.10, L*.075], mat('mh', '#4c4448'), 7, smooth=False, parent=P); tube('waist', [at(-.04), at(-.2)], [L*.06, L*.07], mat('mh', '#4c4448'), 7, smooth=False, parent=P)
    for i in range(22):
        f = r.uniform(-.02, .40); a = r.uniform(0, 6.28); q = L*(.105-.16*max(0, f-.16)); box('plate', at(f)+Vector((0, math.cos(a)*q*.95, math.sin(a)*q*.95)), (L*r.uniform(.07, .15), L*r.uniform(.05, .09), L*.018), mat('p'+cols[i % 7], cols[i % 7]), Matrix.Rotation(a-math.pi/2, 3, 'X') @ Matrix.Rotation(r.uniform(-.3, .3), 3, 'Z'), parent=P)
    for (a, b, s) in [(.085, .05, 1.15), (-.085, .05, 1.0), (.0, -.085, 1.3)]: revolve('eng', at(-.12, a, b), [(L*.03*s, 0), (L*.06*s, -L*.06), (L*.066*s, -L*.2), (L*.05*s, -L*.23)], mat('me', '#5a5250'), (1, 0, 0), 14, False, parent=P)
    P.matrix_world = Matrix.Translation(c) @ Matrix.Rotation(az, 4, 'Z'); return P
def nest(c, s, r, hang):
    c = Vector(c); m = mat('ivory', IV); b = c+Vector((0, 0, -hang)); tube('stalk', [c, b], s*.05, m, 5)
    revolve('nest', b, [(s*.05, 0), (s*.28, -s*.25), (s*.60, -s*.8), (s*.74, -s*1.4), (s*.62, -s*1.95), (s*.34, -s*2.3), (s*.12, -s*2.42)], m, (r.uniform(-.06, .06), r.uniform(-.06, .06), 1), 16)
    a = r.uniform(3.7, 5.7); q = Vector((math.cos(a), math.sin(a), 0)); u = Vector((0, 0, 1)); ball('door', b+q*s*.58-u*s*1.35, s*.21, mat('hole', TEAL), 10, (1, 1, 1.8)); tube('sill', [b+q*s*.5-u*s*1.72, b+q*s*1.12-u*s*1.74], s*.05, m, 5)
def tree(c, h, r):
    c = Vector(c); lean = Vector((r.uniform(-.12, .12), r.uniform(-.1, .1), 1)); tube('trunk', [c, c+lean*h*.35, c+lean*h*.7], [h*.05, h*.035, h*.02], mat('trunk', '#6d5a48'), 6)
    for i in range(r.randrange(4, 7)): a = r.uniform(0, 6.28); q = h*r.uniform(0, .26); ball('leaf', c+lean*h*r.uniform(.5, .92)+Vector((math.cos(a)*q, math.sin(a)*q, 0)), h*r.uniform(.15, .24), mat('l', r.choice(['#2f5b44', '#3a6b4b', '#4d7a48', '#2b5148'])), 10, (1.2, 1.2, .8))
def comma(c, s, r):
    """a Bitaxi in the air"""
    c = Vector(c); a = r.uniform(-.5, .5); m = mat('bird', r.choice(['#3e4f6b', '#54667f', '#8a4a40'])); tube('b', [c, c+Vector((s*.7, 0, s*.15))], [s*.12, s*.05], m, 5)
    for q in (-1, 1): tube('w', smoothline([c+Vector((s*.2, 0, 0)), c+Vector((s*.1, q*s*.4, s*(.35+a))), c+Vector((-s*.35, q*s*.8, s*(.18+a)))], 3), [s*.07, s*.10, s*.02], m, 5)
def build(which='b', arms='fold0,fold1,fold2,x_lift3,fold4', k=3.3, seed=7):
    r = random.Random(seed); J = json.load(open(f'{HERE}/mesh/tree.json')); A = np.load(f'{HERE}/mesh/tree.npz'); iv = mat('ivory', IV)
    her.mesh('stem', A['stem_v'], A['stem_f'], [iv], None, None, False); her.mesh('cup', A['cup_v'], A['cup_f'], [iv], None, None, False); cup = Vector(J['cup'])
    for i in range(130): a = r.uniform(0, 6.28); q = math.sqrt(r.random()); x, y = math.cos(a)*126*q, math.sin(a)*106*q; tree(cup+Vector((x, y, 4-.07*x+.1*y)), r.uniform(44, 108)*(1.15-.5*q)*(1.12 if x > 0 else .9), r)
    # rows of nests under the cup, the boughs and the roots of the spars
    for i in range(64): a = r.gauss(r.choice((2.7, 5.2, 4.2)), .55); q = r.uniform(.4, .99); nest(cup+Vector((math.cos(a)*138*q, math.sin(a)*118*q, -74*math.sqrt(max(0, 1-q*q))+2)), r.uniform(7, 15), r, r.uniform(6, 62))
    for k_, P in J['bough'].items():
        for i in range(12): p = Vector(P[r.randrange(int(len(P)*.3), len(P))]); nest(p+Vector((r.uniform(-8, 8), r.uniform(-8, 4), -6)), r.uniform(6, 11), r, r.uniform(8, 40))
    # her berth; the ships perch across the other spars like birds
    for i, P in enumerate(J['spars']):
        P = [Vector(p) for p in P]; L = [0]; r0 = 10. if i == J['berth'] else 5.2; tube('spar', P, [r0*(1.9-9*t if t < .1 else 1-(t-.1)*.72) for t in [q/(len(P)-1) for q in range(len(P))]], iv, 12)
        for a, b in zip(P, P[1:]): L.append(L[-1]+(b-a).length)
        def on(s):
            j = next((j for j in range(len(L)-1) if L[j+1] >= s), len(L)-2); t = (s-L[j])/(L[j+1]-L[j]); return P[j].lerp(P[j+1], t), (P[j+1]-P[j]).normalized()
        for q in (.3, .62): c, d = on(L[-1]*q); 
        for t in range(3): c, d = on(L[-1]*r.uniform(.08, .4)); nest(c-Vector((0, 0, 4)), r.uniform(6, 10), r, r.uniform(6, 26))
        if i == J['berth']: continue
        s = L[-1]*r.uniform(.22, .32)
        while s < L[-1]*.985:
            c, d = on(s); LL = r.uniform(42, 78); side = r.choice((1, 1, -1)); az = math.atan2(d.y, d.x)+side*math.pi/2+r.uniform(-.22, .22)
            if r.random() < .86: boat(c+Vector((0, 0, 5)), az, LL, r)
            s += r.uniform(15, 30)
    P = [Vector(p) for p in J['spars'][J['berth']]]; H = her.body(which, 'opendock' if which == 'b' else 'fold', arms, 8, k); mid = min(P, key=lambda p: abs(p.x-232))
    a, b = min(P, key=lambda p: abs(p.x-110)), min(P, key=lambda p: abs(p.x-360)); d = (b-a).normalized(); az = math.atan2(d.y, d.x); H.matrix_world = Matrix.Translation(Vector((mid.x, mid.y-34, mid.z+10.6*k+10))) @ Matrix.Rotation(az, 4, 'Z') @ Matrix.Rotation(-math.asin(d.z)-.012, 4, 'Y') @ Matrix.Scale(k, 4)
    # the quay on the spar beside her, thin, on short legs
    for q in np.linspace(.26, .97, 9): p = P[int(q*(len(P)-1))]; tube('leg', [p, p+Vector((0, 26, 14))], [3.4, 2], iv, 6)
    n = 24; V = []
    for t in range(n+1): p = P[int((.22+.77*t/n)*(len(P)-1))].copy(); V += [p+Vector((0, 4, 13)), p+Vector((0, 56, 13)), p+Vector((0, 4, 9)), p+Vector((0, 56, 9))]
    obj('quay', V, [f for t in range(n) for f in ((t*4, t*4+1, t*4+5, t*4+4), (t*4+2, t*4+6, t*4+7, t*4+3), (t*4, t*4+4, t*4+6, t*4+2), (t*4+1, t*4+3, t*4+7, t*4+5))], mat('sand', '#e7cfa2'))
    # the ship that is waiting, on the other side of the stem
    s = J['spars'][0]; p = Vector(s[-9]); melk(p+Vector((-6, -34, -14)), math.radians(196), 122, r)
    for (x, y, z, L, a) in [(-240, -300, -350, 50, .1), (300, -150, 300, 46, 3.3), (370, 60, 250, 40, 3.2), (420, 200, 330, 34, 3.4), (-420, 100, 560, 34, .1), (-300, -200, 590, 38, .2), (250, -420, -150, 44, 2.9), (150, -300, -505, 58, .3), (-300, -260, -60, 36, -.1)]: boat(Vector((x, y, z)), a, L, r, r.uniform(-.12, .2), r.choice([1, 2, 3]))
    for i in range(46): a, q = r.uniform(0, 6.28), r.uniform(60, 330); comma((-60+math.cos(a)*q*1.2, r.uniform(-240, 0), 130+math.sin(a)*q*1.1), r.uniform(5, 9), r)
    ball('world', (1200, 5200, -4990), 4700, mat('world', '#f2c9a0'), 200); ball('moon', (1050, 5200, 1450), 130, mat('moon', '#f7e6c4'), 48)
    return J
if __name__ == '__main__':
    a = sys.argv[sys.argv.index('--')+1:]; w, h = map(int, a[1].split('x')); clear(); her.EYE_SHUT = True; build(*(('d', 'fold0,fold1,fold2,up3,fold4') if a[2:] == ['d'] else (a[2] if len(a) > 2 else 'b',)))
    camera((20, -1850, -470), (20, 0, 78), 53, roll=1.2); render(a[0], w, h, sun=(-.8, -.45, .35), sky='#d7e2b4')
    if len(a) > 3 or os.environ.get('MASK'):               # and where she is in it
        import ship_d
        for o in bpy.data.objects:
            q = o
            while q.parent: q = q.parent
            if o.type == 'MESH': m = bpy.data.materials.get('her_' if q.name.startswith('her') else 'not_') or bpy.data.materials.new('her_' if q.name.startswith('her') else 'not_'); o.data = o.data.copy(); o.data.materials.clear(); o.data.materials.append(m)
        ship_d.flat(a[0].replace('.png', '-mask.png'), w, h, ['her_'])
