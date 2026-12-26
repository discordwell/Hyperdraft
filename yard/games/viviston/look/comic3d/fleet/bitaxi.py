# The Bitaxi: long hollow spars, pale as ivory, bent and never broken, bound with cord; woven nests, cabins like seeds, sails like feathers. blender -b -P bitaxi.py -- OUTDIR name ...
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
SAILS = dict(slate='#6f8797', coral='#cf7f68', ochre='#d9a94e', cream='#ece0c2', sage='#9aa886', dusk='#8f7f93', ink='#3d4450', rose='#dcb7a4', pale='#b9c6c8'); BARK, LEAF = '#8a6f57', ['#5f7a56', '#6d8a5c', '#4f6a50', '#7f9661']
def iv(): return mat('ivory', '#f2e7cc')
def spar(pts, r, n=8, flat=1., m=None, seg=14): return tube('spar', smoothline([Vector(p) for p in pts], n), r, m or iv(), seg, flat=flat, up=(0, 1, 0))
def horn(c, r, L, axis=(-1, 0, 0)):
    """their engine: a pale flared horn, one, small"""
    revolve('horn', c, [(.5*r, -.3*L), (.62*r, 0), (.7*r, .45*L), (.85*r, .75*L), (1.15*r, L), (1.05*r, L), (.6*r, .6*L)], iv(), axis, 20); revolve('hole', c, [(.6*r, .62*L), (.58*r, .63*L)], mat('hole', '#4a4048'), axis, 20)
def feather(P, Q, w, bend=(0, 0, 0), colour='slate', side=(0, 1, 0), tip=1.5, n=14, shaft=True):
    """a sail like a feather, from its root P to its tip Q, so wide, its middle line bent aside; side: which way it is broad"""
    P, Q, B, S = Vector(P), Vector(Q), Vector(bend), Vector(side).normalized(); V, mid = [], []
    for i in range(n+1): t = i/n; c = P+(Q-P)*t+B*4*t*(1-t); a = w*(math.sin(math.pi*min(1, t**.62*.86+.14))**.75)*(1-max(0, t-.86)/.14*.55) if t < 1 else .02; mid.append(c); V += [c-S*a*.5, c+S*a*.5*tip/1.5]
    o = obj('feather', V, [(2*i, 2*i+1, 2*i+3, 2*i+2) for i in range(n)], mat('s'+colour, SAILS.get(colour, colour))); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = max(.12, w*.05); s.offset = 0
    if shaft: tube('shaft', mid, [max(.1, w*.07), .04], iv(), 6)
    return o
def bind(P, r, axis, m=None, n=3, gap=None):
    """cord wound round a spar"""
    d = Vector(axis).normalized()
    for i in range(n): revolve('cord', Vector(P)+d*(i-(n-1)/2)*(gap or r*.42), [(r*1.0, -r*.2), (r*1.14, 0), (r*1.0, r*.2)], m or mat('cord', CORD), d, 14)
def nest(c, R, high=.45, rows=7, seed=1, ball=False):
    """a woven basket: thin wands laid round and round, a little crooked"""
    r = random.Random(seed); c = Vector(c); tones = ['#c9ab7c', '#b8976a', '#d8bf92', '#a98a60']; up = lambda t: (-.5+t)*math.pi*(.86 if ball else .5)-(0 if ball else .42); lift = 1 if ball else high*2
    for i in range(rows):
        a = up(i/(rows-1)); q = math.cos(a)*R; z = math.sin(a)*R*lift
        for k in range(2): ph = r.uniform(0, 6); wob = r.uniform(.03, .07)*R; tube('wand', [c+Vector((math.cos(u)*(q+wob*math.cos(3*u+ph)), math.sin(u)*(q+wob*math.cos(3*u+ph)), z+wob*math.sin(4*u+ph)+k*R*.05)) for u in [2*math.pi*j/30 for j in range(31)]], R*.055, mat('w%d' % ((i+k) % 4), tones[(i+k) % 4]), 7, cap=False)
    for i in range(12): u = i*math.pi/6+r.uniform(-.1, .1); tube('wand', [c+Vector((math.cos(u)*R*math.cos(a)*1.02, math.sin(u)*R*math.cos(a)*1.02, math.sin(a)*R*lift)) for a in [up(t/8) for t in range(9)]], R*.035, mat('w1', tones[1]), 6)
def pod(c, r, door=True, hang=0.):
    """a cabin like a seed"""
    c = Vector(c); revolve('pod', c, [(.05*r, 1.5*r), (.3*r, 1.15*r), (.75*r, .5*r), (1.0*r, -.25*r), (.85*r, -.8*r), (.4*r, -1.15*r), (.03*r, -1.25*r)], iv(), (0, 0, 1), 18)
    if hang: tube('string', [c+Vector((0, 0, 1.4*r)), c+Vector((0, 0, 1.4*r+hang))], .09*r, mat('cord', CORD), 5)
    if door: ball('door', c+Vector((0, .80*r, -.1*r)), .33*r, mat('hole', '#4a4048'), 12, scale=(1, .5, 1.5))
def tree(c, h, seed=1, lean=0.):
    r = random.Random(seed); c = Vector(c); top = c+Vector((lean*h, 0, h*.62)); tube('trunk', smoothline([c, c+Vector((lean*h*.3, 0, h*.3)), top], 5), [h*.06, h*.045, h*.03], mat('bark', BARK), 8)
    for i in range(6): d = Vector((r.uniform(-.34, .34)*h, r.uniform(-.3, .3)*h, r.uniform(-.06, .30)*h)); tube('twig', [top-Vector((0, 0, .16*h)), top+d*.8], h*.018, mat('bark', BARK), 5); col = LEAF[(seed+i) % 4]; ball('leaves', top+d, h*r.uniform(.17, .26), mat('l'+col, col), 14, scale=(1.15, 1, .72))
# ---- the Swift: a thin new moon
def swift_a():
    """a new moon with its horns swept back; there is no place on it to hold"""
    arc = lambda t: Vector((20*math.cos(t)-20-21*abs(math.sin(t))**2.4, 0, 27*math.sin(t))); T = [-1.32+2.64*i/24 for i in range(25)]; tube('moon', [arc(t) for t in T], [.12+2.7*max(0, math.cos(t*1.17))**1.25 for t in T], iv(), 18, flat=1.25, up=(0, 1, 0))
    for s in (1, -1):
        for i in range(5): a = arc(s*(.34+i*.15)); feather(a+Vector((-1.2, 0, 0)), a+Vector((-12+1.1*i, 0, s*(1.4+i*1.0))), 4.6-.45*i, (0, 0, -s*1.3), ('slate', 'slate', 'cream', 'slate', 'slate')[i], (.2, .35, 1))
        bind(arc(s*.2), 3.0, (0, 0, 1), n=3)
    beam('body', [(-25, .9, .9, -.9), (-16, 2.0, 2.2, -2.2), (-5, 2.7, 3.0, -3.0), (2, 1.6, 1.8, -1.8), (4, .3, .3, -.3)], iv(), 2.1); horn((-24, 0, 0), 1.7, 5)
def swift_b():
    """a leaf of the moon that lies on its back"""
    tube('moon', smoothline([Vector(p) for p in [(24, 0, 10), (12, 0, -1), (-4, 0, -6), (-22, 0, -3), (-38, 0, 9)]], 10), [.1, 1.6, 2.6, 2.6, 1.7, .1], iv(), 18, flat=1.2, up=(0, 1, 0)); horn((-20, 0, -5), 1.7, 6, (-1, 0, .1)); pod((-4, 0, -1.4), 2.6)
# ---- the Peregrine: a lance with its spars laid back
def peregrine_a():
    """one long lance; its ribs and sails are laid back along it, as when it falls"""
    spar([(-10, 0, 0), (4, 0, .5), (24, 0, .4), (50, 0, -.4), (76, 0, -1.6)], [2.6, 2.2, 1.5, .8, .04]); [bind((x, 0, .5), 2.0-.025*x, (1, 0, 0), n=4) for x in (8, 26)]
    beam('body', [(-28, 1.4, 1.6, -1.2), (-18, 3.8, 4.4, -3.2), (-6, 4.2, 5.0, -3.6), (4, 2.6, 3.2, -2.2), (10, 1.2, 1.6, -1.1)], iv(), 2.1); nest((-9, 0, 2.2), 4.6, .3, 5, 3)
    for s in (1, -1):
        for i in range(4): z = s*(2.6+i*1.9); spar([(2-i*2.6, s*1.5, z*.6), (-16-i*2, s*3, z*1.4+s*1.6), (-38-i*4, s*3, z*1.55), (-60-i*2+(i % 2)*7, s*2, z*1.2-s*1.0)], [1.0, .9, .6, .05]); feather((-12-i*3, s*2.6, z*1.3+s*.8), (-56-i*2, s*2.4, z*1.35), 4.6, (0, 0, s*1.3), ('slate', 'dusk', 'slate', 'cream')[i], (0, .5, 1))
    horn((-26, 0, 0), 2.1, 7)
# ---- the Shrike: an open pair of shears, all curve
def shrike_a(open_=0.):
    """two bent blades that lie open on one joint, and behind it the long tails they are drawn by"""
    for s in (1, -1):
        q = rot('Y', -s*open_); had = there(); P = smoothline([q @ Vector(p) for p in [(-3, 0, -s*2), (8, 0, s*7.5), (22, 0, s*13), (38, 0, s*11.5), (52, 0, s*3.0)]], 10); V, E = [], []; n = len(P)
        for i, p in enumerate(P): t = i/(n-1); d = (P[min(i+1, n-1)]-P[max(i-1, 0)]).normalized(); u = Vector((-d.z, 0, d.x)); w = 2.5*math.sin(math.pi*min(1, t*.9+.1))**.7+.05; th = 1.1*(1-t*.75); V += [p+u*w*.7*s+Vector((0, th, 0)), p+u*w*.7*s-Vector((0, th, 0)), p-u*w*s*1.15]; E.append(p-u*w*s*1.15)
        o = obj('blade', V, [(0, 1, 2), (3*n-1, 3*n-2, 3*n-3)]+[(3*i+a, 3*i+b, 3*i+3+b, 3*i+3+a) for i in range(n-1) for a, b in ((0, 1), (1, 2), (2, 0))], iv()); fix(o); tube('edge', E[5:], .28, mat('bright', '#fffaf0'), 6)
        spar([(-2, 0, s*1.5), (-12, 0, -s*8), (-26, 0, -s*12), (-40, 0, -s*10)], [1.9, 1.5, 1.0, .1])
        for i in range(5): feather((-13-i*4.4, 0, -s*(8.4+i*.6)), (-30-i*5.4, 0, -s*(3.4-i*.2)), 4.0, (0, 0, -s*1.4), ('coral', 'cream', 'coral', 'slate', 'cream')[i], (0, .5, 1))
        part('up' if s > 0 else 'low', had)
    nest((-9, 0, 0), 5.4, .5, 6, 2, True); revolve('joint', (0, -3.2, 0), [(3.4, 0), (3.8, .6), (3.8, 5.8), (3.4, 6.4)], iv(), (0, 1, 0), 26); revolve('knot', (0, 2.8, 0), [(2.4, 0), (2.4, .7), (1.2, 1.1)], mat('cord', CORD), (0, 1, 0), 20); horn((-14, 0, 0), 1.9, 6)
# ---- the Magpie: it carries the pay
def magpie_a():
    """a round basket full of pay on two long thin legs, a short pointed bow, and one long tail, dark and white"""
    nest((0, 0, 0), 11, .5, 11, 5, True); r = random.Random(3)
    for i in range(9): a = i*.7; c = ['#c98a3f', '#8f5a45', '#d9c48f', '#6f8797', '#b98a4a'][i % 5]; box('chest', (math.cos(a)*r.uniform(1, 6), math.sin(a)*4, 9.6+r.uniform(0, 3.0)), (r.uniform(3.6, 5.4), 3.2, r.uniform(2.4, 3.4)), mat('c'+c, c), rot('Z', a) @ rot('Y', r.uniform(-.3, .3)), bevel=.4)
    spar([(8, 0, 3), (15, 0, 5.4), (22, 0, 4.4), (28, 0, 1.0)], [3.0, 2.4, 1.3, .05]); bind((14.4, 0, 5.3), 2.4, (1, 0, .1), n=3)
    for s in (1, -1): spar([(-1+s*3, s*4, -9), (6+s*4, s*4.6, -20), (-1+s*4.6, s*4.6, -33), (4+s*5, s*4.8, -45)], [1.0, .75, .6, .5]); ball('knee', (5.6+s*4, s*4.6, -20.4), 1.15, iv(), 12); [spar([(4+s*5, s*4.8, -45), (4+s*5+7*math.cos(a), s*4.8+3.4*math.sin(a), -47.4)], [.5, .08]) for a in (0, .9, -.9)]
    spar([(-8, 0, 2), (-28, 0, 10), (-58, 0, 13), (-92, 0, 6)], [1.8, 1.4, .8, .05])
    for i, (c, w) in enumerate((('ink', 7.4), ('cream', 6.0), ('ink', 7.0), ('ink', 5.4))): feather((-13-i*9, .6*(i-1), 4.6+i*2.4), (-66-i*11, 1.2*(i-1), 13-i*3.4+(3 if i == 1 else 0)), w, (0, 0, 2.6), c, (0, .4, 1))
    for s in (1, -1): feather((-3, s*8, 6), (-24, s*12, 13+s), 8, (0, 0, 2), 'ink' if s < 0 else 'cream', (0, .5, 1))
    horn((-10, 0, -2.4), 2.0, 6); pod((13, 0, 1.2), 2.2, hang=2.2)
# ---- the Eider: a great soft fan
def eider_a(n=(26, 24, 20, 15), loose=16):
    """a thousand blades that hold to nothing but each other: a hard blow is lost in them"""
    r = random.Random(6); C = ['cream', 'rose', 'cream', 'sage', 'cream', 'pale']; root = Vector((-20, 0, -2))
    for k, m in enumerate(n):
        L = 62-k*13.5; y = -5+k*3.4
        for i in range(m): a = -1.02+2.12*i/(m-1)+r.uniform(-.03, .03); l = L*r.uniform(.88, 1.10)*(1-.16*abs(a)); d = Vector((math.cos(a), 0, math.sin(a))); feather(root+d*9+Vector((0, y, 0)), root+d*l+Vector((0, y+r.uniform(-1.5, 1.5), 0)), 6.8-k*.8, Vector((-d.z, 0, d.x))*r.uniform(-2.4, 2.4), C[(i+k*2) % 6] if r.random() < .93 else 'coral', (-d.z, .5, d.x))
    for i in range(loose): a = r.uniform(-1.0, 1.1); d = Vector((math.cos(a), 0, math.sin(a))); p = root+d*r.uniform(58, 74); t = Vector((r.uniform(-1, 1), r.uniform(-.4, .4), r.uniform(-1, 1))).normalized(); feather(p, p+t*r.uniform(5, 8), 2.2, t.cross(Vector((0, 1, 0)))*.8, r.choice(C), (0, .6, 1), shaft=False)
    beam('body', [(-50, 1.2, .2, -2.2), (-38, 4.4, 4.0, -6.0), (-24, 6.0, 6.6, -8.4), (-12, 4.6, 5.0, -7.2), (-4, 1.6, 1.4, -3.8)], iv(), 2.1); nest((-25, 0, 4.6), 6.4, .36, 6, 8); horn((-47, 0, -1.4), 2.6, 8); [pod((x, 3.4, -12.6), 1.7, hang=2.6) for x in (-31, -25, -19)]
    for i in range(3): feather((-40, 0, 1+i*1.6), (-72, 0, 8+i*4.6), 6, (0, 0, 1.6), ('sage', 'cream', 'rose')[i], (0, .5, 1))
# ---- the Heron with the forest in it
def heron_a():
    """it stands far off on its long legs: a round clear body full of trees, the neck laid back, and the bill is a lance"""
    A, B, C = 27, 18, 19; f = lambda u, a: Vector((A*math.cos(u), B*math.sin(u)*math.cos(a), C*math.sin(u)*math.sin(a)))
    for i in range(10): a = i*2*math.pi/10+.2; tube('rib', [f(.10+(math.pi-.2)*j/24, a) for j in range(25)], [.12, .5, .6, .5, .12], iv(), 7)
    for u in (.55, 1.2, 1.94, 2.6): tube('hoop', [f(u, 2*math.pi*j/32) for j in range(33)], .22, iv(), 6, cap=False)
    nest((0, 0, -6.6), 16.5, .3, 7, 9); [tree((x, y, -7), h, i, l) for i, (x, y, h, l) in enumerate(((-13, 2, 19, -.15), (-4, -4, 25, .05), (5, 3, 21, .1), (13, -2, 16, .2), (0, 7, 15, -.1), (-8, 8, 12, -.2), (9, 8, 12, .1)))]
    for s in (1, -1): spar([(-3+s*6, s*5, -16), (3+s*7, s*5.6, -38), (-6+s*8, s*5.6, -62), (0+s*9, s*6, -88)], [1.5, 1.1, .8, .6]); ball('knee', (2.6+s*7, s*5.6, -39), 1.8, iv(), 14); [spar([(s*9, s*6, -88), (s*9+13*math.cos(a), s*6+6*math.sin(a), -91.6)], [.7, .1]) for a in (0, .8, -.8, 3.1)]
    spar([(22, 0, 6), (33, 0, 16), (30, 0, 31), (14, 0, 37), (10, 0, 47), (22, 0, 53), (38, 0, 50)], [3.4, 2.6, 2.2, 2.2, 2.2, 2.8, 2.4], 10); spar([(33, 0, 51.6), (58, 0, 45), (98, 0, 32)], [2.7, 1.5, .05]); [bind(p, r_, d) for p, r_, d in (((31.6, 0, 26), 2.3, (-.2, 0, 1)), ((12.4, 0, 40), 2.2, (-.5, 0, 1)), ((46, 0, 48.4), 2.2, (1, 0, -.27)))]
    for i in range(3): feather((26-i*3, 0, 55+i*.8), (-8-i*6, 0, 62-i*5), 3.2, (0, 0, 2.4), ('ink', 'slate', 'ink')[i], (0, .4, 1))
    for s in (1, -1):
        for i in range(6): feather((-8-i*3, s*(15-i*1.4), 11-i*3.6), (-58-i*5, s*(9-i), 4-i*6.4), 11-i*.7, (0, s*2, 5), ('slate', 'cream', 'slate', 'dusk', 'slate', 'cream')[i], (0, .5, 1))
        spar([(8, s*13, 12), (-14, s*17, 13), (-44, s*12, 6), (-70, s*8, -8)], [1.7, 1.6, 1.0, .08])
    horn((-27, 0, -2), 3.0, 9); [pod((x, 7.0, -23.5), 2.4, hang=3) for x in (-12, -4, 4, 12)]
def lapwing_a():
    """a small stout one: one straight broad edge in front that chops, two round wings, and a thin crest"""
    beam('body', [(-15, .9, 1.0, -.9), (-7, 2.8, 3.2, -3.2), (3, 3.0, 3.6, -3.4), (10, 1.6, 2.0, -1.8), (14, .8, .9, -.9)], iv(), 2.1); E = [Vector((15.2-.030*z*z, 0, z)) for z in range(-11, 12)]; B = [Vector((11.4-.045*z*z+(1.6 if abs(z) < 3 else 0)*0, 0, z*.96)) for z in range(-11, 12)]
    V = [q for e, k in zip(E, B) for q in (e, k+Vector((0, .8, 0)), k-Vector((0, .8, 0)))]; o = obj('chop', V, [(0, 1, 2), (68, 67, 66)]+[(3*i+a, 3*i+b, 3*i+3+b, 3*i+3+a) for i in range(22) for a, b in ((0, 1), (1, 2), (2, 0))], iv()); fix(o); tube('edge', E, .22, mat('bright', '#fffaf0'), 6); bind((9.6, 0, 0), 2.1, (1, 0, 0))
    for s in (1, -1): [feather((5-i*2.6, s*2.6, 1.2), (-7-i*3.0, s*(9-i*.6), 15.0-i*4.0), 8.4-i*.4, (0, 0, 2.4), ('slate', 'ochre', 'slate', 'cream', 'slate')[i], (.5, .5, 1)) for i in range(5)]
    for k in (0, 1): spar([(8, 0, 2.6), (5, 0, 8+k), (-3, 0, 14+k*2.4), (-13, 0, 16.4+k*3)], [.6, .45, .3, .04])
    horn((-14, 0, 0), 1.3, 4.4)
ALL = {f.__name__: f for f in (swift_a, swift_b, peregrine_a, shrike_a, magpie_a, eider_a, heron_a, lapwing_a)}
VIEW = {'heron_a': dict(yaw=22, tip=-3, up=6, h=1250), 'eider_a': dict(yaw=16, tip=-4), 'magpie_a': dict(yaw=22, tip=-4, h=1000)}
if __name__ == '__main__':
    out, *names = sys.argv[sys.argv.index('--')+1:]
    for n in names or ALL: clear(); MATS.clear(); ALL[n](); v = dict(yaw=20, tip=-5); v.update(VIEW.get(n, {})); view(**v); shoot_parts(f'{out}/{n}', 1500, v.get('h', 900))
