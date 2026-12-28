# The Bitaxi: long hollow spars, pale as ivory, bent and never broken, bound with cord; woven nests, cabins like seeds, sails like feathers. blender -b -P bitaxi.py -- OUTDIR name ...
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
SAILS = dict(slate='#6f8797', coral='#cf7f68', ochre='#d9a94e', cream='#ece0c2', sage='#9aa886', dusk='#8f7f93', ink='#3d4450', rose='#dcb7a4', pale='#b9c6c8'); BARK, LEAF = '#8a6f57', ['#5f7a56', '#6d8a5c', '#4f6a50', '#7f9661']
def iv(): return mat('ivory', '#f2e7cc')
def spar(pts, r, n=8, flat=1., m=None, seg=14): return tube('spar', smoothline([Vector(p) for p in pts], n), r, m or iv(), seg, flat=flat, up=(0, 1, 0))
def horn(c, r, L, axis=(-1, 0, 0)):
    """their engine: a pale flared horn, one, small"""
    o = revolve('horn', c, [(.5*r, -.3*L), (.62*r, 0), (.7*r, .45*L), (.85*r, .75*L), (1.15*r, L), (1.05*r, L), (.6*r, .6*L)], iv(), axis, 20); o['fire'] = [*(Vector(c)+Vector(axis).normalized()*L), r]; revolve('hole', c, [(.6*r, .62*L), (.58*r, .63*L)], mat('hole', '#4a4048'), axis, 20)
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
def stair(P, Q, wide=1.1, one=1.6, m=None):
    """a stair of thin wands from P up to Q, with a rail on ropes"""
    P, Q = Vector(P), Vector(Q); n = max(3, round((Q-P).length/one)); m = m or mat('wand', '#b8976a')
    for i in range(n+1): c = P.lerp(Q, i/n); tube('step', [c-Vector((0, wide, 0)), c+Vector((0, wide, 0))], .13, m, 5)
    for s in (1, -1): tube('string', [P+Vector((0, s*wide, 0)), Q+Vector((0, s*wide, 0))], .13, m, 5); tube('rail', [P+Vector((0, s*wide, 1.4)), Q+Vector((0, s*wide, 1.4))], .08, mat('cord', CORD), 5)
def washing(P, Q, seed=2, sag=3.):
    r = random.Random(seed); P, Q = Vector(P), Vector(Q); at = lambda t: P.lerp(Q, t)-Vector((0, 0, 4*sag*t*(1-t))); tube('line', [at(i/20) for i in range(21)], .07, mat('cord', CORD), 5)
    for i in range(9): t = .08+i*.1; c = r.choice(['cream', 'coral', 'slate', 'ochre', 'cream', 'sage']); a, b = at(t), at(t+.055); h = r.uniform(1.8, 3.4); o = obj('cloth', [a, b, b-Vector((.1, 0, h)), a-Vector((-.1, 0, h*.9))], [(0, 1, 2, 3)], mat('s'+c, SAILS[c])); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .1
def heron_a(wades=False):
    """a ship that is wholly a bird, and people built it and live in it: it stands far off on its long legs, a wood stands open under the sky in its woven body, the neck is laid back, and the bill is a lance"""
    nest((0, 0, 2), 26, .34, 10, 9); nest((0, 0, 3.4), 24, .30, 6, 4); r = random.Random(4)
    for i in range(7): t = -1.05+i*.35; spar([(26*math.sin(t)*1.04, -17, 6), (27*math.sin(t), -13, -8), (22*math.sin(t), 0, -16.4), (27*math.sin(t), 13, -8), (26*math.sin(t)*1.04, 17, 6)], [.5, .7, .8, .7, .5])      # the cradle under the nest
    for i, (x, y, h, l) in enumerate(((-17, -3, 21, -.12), (-8, -8, 28, -.05), (2, -6, 33, .03), (11, -7, 25, .1), (18, -1, 19, .16), (-13, 6, 17, -.16), (-3, 8, 22, .0), (8, 7, 18, .1), (15, 7, 13, .15), (-21, 5, 12, -.2))): tree((x, y, 3), h, i, l)
    if wades:                                                                                   # one foot closed round a rope that runs along x at -88, the other lifted out as if out of water, its toes hanging
        spar([(-9, -5, -14), (-4, -5.6, -38), (-14, -5.6, -62), (-9, -6, -87)], [1.9, 1.4, 1.1, 1.0]); ball('knee', (-4.4, -5.6, -39), 2.1, iv(), 14); [tube('toe', [Vector((-9+x, -6+2.6*math.cos(a), -89.4+2.6*math.sin(a))) for a in [math.pi*.5+q*math.pi*1.7/14 for q in range(15)]], [1.0]*14+[.2], iv(), 8) for x in (-2.6, 0, 2.6)]
        spar([(3, 5, -14), (-1, 5.4, -27), (-7, 5.6, -40)], [1.9, 1.5, 1.4]); ball('knee', (-7, 5.6, -40), 2.1, iv(), 14); spar([(-7, 5.6, -40), (5, 5.8, -46), (17, 6, -53)], [1.3, 1.1, .9]); [spar([(17, 6, -53), (20+2*k, 6+1.6*k, -58), (19+3.4*k, 6+2.2*k, -65)], [.8, .6, .1]) for k in (-1.4, 0, 1.4)]
        [bind(q, 1.6, d) for q, d in (((-6.4, -5.4, -32), (.2, 0, -1)), ((-12, -5.7, -70), (-.2, 0, -1)), ((1, 5.8, -44), (1, 0, -.4)))]
    for s in () if wades else (1, -1):
        A, B, C, E = (-3+s*6, s*5, -14), (3+s*7, s*5.6, -38), (-6+s*8, s*5.6, -62), (s*9, s*6, -88); spar([A, B, C, E], [1.9, 1.4, 1.1, .9]); ball('knee', (2.6+s*7, s*5.6, -39), 2.1, iv(), 14); [bind(q, 1.6, d) for q, d in (((1.6+s*6.6, s*5.4, -33), (.2, 0, -1)), ((1.4+s*7, s*5.6, -45), (-.3, 0, -1)), ((s*8.6-1.6, s*5.9, -80), (.2, 0, -1)))]
        [spar([(s*9, s*6, -88), (s*9+13*math.cos(a), s*6+6*math.sin(a), -91.6)], [.8, .1]) for a in (0, .8, -.8, 3.1)]
    if not wades: stair((13.6, 7.6, -88), (12.4, 7.2, -41), 1.1, 1.7); stair((11.4, 7.2, -39), (7.4, 9.0, -13.4), 1.1, 1.7); box('landing', (11.6, 7.2, -40), (6, 4.4, .5), mat('wand', '#b8976a'))
    N = [(20, 0, 2), (32, 0, 12), (31, 0, 29), (15, 0, 37), (10, 0, 48), (21, 0, 55), (38, 0, 52)]; spar(N, [4.0, 3.0, 2.6, 2.5, 2.5, 3.2, 2.8], 10); Q = smoothline([Vector(p) for p in N], 10)
    for i in range(12, 52, 4): d = (Q[i+1]-Q[i-1]).normalized(); ball('window', Q[i]+Vector((0, 2.35, 0)), .62, mat('hole', '#4a4048'), 10, scale=(.8, .5, 1.25))
    [bind(p, r_, d, n=5) for p, r_, d in (((32.2, 0, 20), 2.75, (.0, 0, 1)), ((12.0, 0, 42), 2.6, (-.4, 0, 1)))]; spar([(33, 0, 53.6), (58, 0, 46.6), (100, 0, 32)], [3.0, 1.7, .05]); [bind((x, 0, 53.4-(x-34)*.285), 2.5-.035*(x-40), (1, 0, -.285), mat('wrap%d' % (i % 2), ('#c98a5a', CORD)[i % 2]), n=4) for i, x in enumerate((44, 49, 54, 59))]
    for i in range(3): feather((26-i*3, 0, 57+i*.8), (-8-i*6, 0, 64-i*5), 3.4, (0, 0, 2.4), ('ink', 'slate', 'ink')[i], (0, .4, 1))
    for s in (1, -1):
        for i in range(6): feather((-14-i*3, s*(16-i*1.4), 9-i*3.6), (-64-i*5, s*(9-i), 2-i*6.4), 11.4-i*.7, (0, s*2, 5), ('slate', 'cream', 'slate', 'pale', 'slate', 'cream')[i], (0, .5, 1))
        spar([(6, s*17, 8), (-18, s*18, 12), (-48, s*12, 5), (-76, s*8, -9)], [1.7, 1.6, 1.0, .08])
    washing((14, 6, 40), (-8, 14, 30), 2, 3.4); washing((28, 6, 6), (8, 12, -13), 5, 2.0); horn((-26, 0, -4), 3.2, 9); [pod((x, 9.6, -20.5), 2.6, hang=4.4) for x in (-16, -8, 0, 17)]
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
