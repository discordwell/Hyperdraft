# The three last ones, and Talok's two friends: three shapes of each. blender -b -P last.py -- OUTDIR name name ...
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
RED, REDD, REDL = '#7c2c2c', '#561f22', '#9a4038'; REDS = [RED, REDD, REDL, RED, '#8a3530']
def painted(h, seed=3, x0=-44, x1=46, n=36):
    """all of it is under one coat of dark red, and where that has chipped one sees whose plates they were"""
    patch(h, n, (5, 9), seed, REDS, lambda p, q: x0 < p.x < x1 and abs(q.x) < .5, .28, turn=.08); patch(h, 5, (1.4, 2.4), seed+5, ['#8a8f78', '#c9b58a', '#5f7f8a'], lambda p, q: x0 < p.x < x1 and q.z > -.3, .36, turn=.5)
# ---- Infernal Course
def infernal_a(open_=0.):
    """a mantis' arm, folded, or a knife that is shut: a long lean bent hull, and under it, with a finger of sky between, the blade laid back along it; it waits like that, and then it is open"""
    red, deep = mat('red', '#5c1f22'), mat('redd', '#4a181c'); K = (47, -4.6); keys = [(-58, 4.6, 1.4, 1.6), (-50, 3.4, 3.4, 3.4), (-38, 3.8, 4.0, 4.0), (-18, 5.4, 4.2, 4.4), (6, 5.6, 4.2, 4.4), (28, 3.0, 3.8, 3.9), (42, -1.8, 3.7, 3.9), (50, -5.8, 3.0, 3.5), (55, -8.4, 1.0, 1.5)]
    h = bowed('hull', keys, red); strakes(keys, 10, (10, 19), ['#6b2326', '#6b2326', '#752a2a', '#602022', '#6b2326'], 5, ends=(.07, .885)); strakes(keys, 10, (9, 9.5), ['#752a2a'], 6, ends=(.955, .995), lift=(.1, .2))
    revolve('knee', (K[0], -4.4, K[1]), [(4.0, 0), (4.4, .6), (4.4, 8.2), (4.0, 8.8)], deep, (0, 1, 0), 30, False); revolve('pin', (K[0], 4.2, K[1]), [(1.9, 0), (1.9, 1.0), (1.6, 1.4)], steel(), (0, 1, 0), 18, False)
    q = Matrix.Rotation(open_, 3, 'Y'); at = lambda x, z: (lambda v: (v.x+K[0], v.z+K[1]))(q @ Vector((x-K[0], 0, z-K[1])))
    had = there(); top = [(48, -1.4), (38, -4.2), (24, -2.6), (4, -1.3), (-14, -1.7), (-30, -4.0), (-45, -8.4)]; low = [(-32, -7.6), (-14, -6.2), (4, -6.0), (22, -7.4), (38, -9.4), (50, -8.4)]
    bev(slab('blade', [at(*p) for p in top+low], -1.5, 1.5, steel()), .4, 1); slab('edge', [at(x, z) for x, z in [(-45, -8.4)]+low[:5]]+[at(x, z+1.3) for x, z in low[:5][::-1]], -1.72, 1.72, mat('bright', '#e2ddcf'))
    for i in range(12):                                                                       # the spikes on the back of the blade, one filed for every kill
        x = -29+i*5.2; z = next(z0+(z1-z0)*(x-x0)/(x1-x0) for (x1, z1), (x0, z0) in zip(top, top[1:]) if x0 <= x <= x1); slab('spike', [at(x+1.5, z-.4), at(x-1.0, z+2.6), at(x-1.5, z-.4)], -.6, .6, steel())
    part('blade', had)
    for y, z in ((-2.7, 6.0), (2.7, 6.0), (0, 1.4)): bell((-52, y, z), 2.7, 9.5, (-1, 0, .05))
    patch(named('strake'), 4, (1.3, 2.2), 8, ['#8a8f78', '#c9b58a', '#5f7f8a'], lambda p, q: -40 < p.x < 40 and q.z > -.3 and p.y > 0, .12, turn=.6)
def infernal_open(): infernal_a(-2.55)
def infernal_b():
    """a sabre: all of the ship is one blade, its back plated, its belly ground bright from end to end"""
    red, deep = mat('red', RED), mat('redd', REDD); h = bowed('hull', [(-56, -1.6, 2.2, 1.7), (-48, .4, 3.2, 3.0), (-28, 4.4, 3.8, 4.4), (-4, 6.0, 3.8, 4.7), (20, 3.6, 3.3, 4.2), (40, -2.8, 2.2, 2.9), (52, -8.8, 1.0, 1.4), (57, -11.8, .1, .15)], red, 2.4)
    e = [(-34, -.2), (-18, .6), (-2, .9), (16, -.4), (34, -5.2), (48, -9.8), (57, -12)]; f = [(-34, .6), (-18, -.9), (-2, -1.0), (16, -2.4), (34, -7.0), (48, -11.2)]; slab('edge', e+f[::-1], -.9, .9, steel())
    for y, z in ((-1.7, 0), (1.7, 0), (0, -2.8), (0, 2.6)): bell((-53, y, z-1.2), 1.8, 8, (-1, 0, -.12))
    painted([h], x0=-46, x1=36)
def infernal_c():
    """a pike: long flat snout, shut, the line of its mouth along a third of it, everything deep and strong far aft"""
    red, deep = mat('red', RED), mat('redd', REDD)
    h = beam('hull', [(-52, 2.2, 2.6, -2.6), (-44, 4.8, 6.4, -5.6), (-32, 6.0, 9.4, -7.2), (-16, 5.6, 7.4, -7.0), (4, 4.4, 3.4, -4.6), (24, 3.5, 1.7, -2.6), (44, 3.1, 1.0, -1.5), (53, 2.6, .5, -.9), (56.5, 1.4, .1, -.4)], red, 2.7)
    for s in (-1, 1): tube('lip', smoothline([(55.6, s*1.5, -.1), (48, s*3.0, -.25), (34, s*3.4, -.5), (20, s*3.8, -.6), (10, s*4.4, .8)], 8), .36, deep, 6)
    teeth((54, 2.6, -.2), (16, 4.0, -.6), 22, 1.3, .6, steel(), (0, .3, -1), 0)
    for i in range(4): tube('gill', smoothline([(-9-i*3.6, 5.2, 5.0), (-11-i*3.6, 6.1, 0), (-9-i*3.6, 5.0, -5.4)], 8), .5, deep, 6)
    for z in (2.6, -2.6):
        for y in (-2.4, 2.4): bell((-49, y, z), 2.5, 9)
    painted([h], x1=40)
# ---- the Maul: Vokh's
def maul_a():
    """a block of armour as large as a house, cut out of the bow of a ship that was beaten and still in its paint, hung crosswise with the cut end down and that shod with iron; what is left of its stem is a short beak above; behind it nothing but engine"""
    old, cream = mat('oldpaint', '#6f8f8c'), mat('stripe', '#dccfac'); W = 9.6
    prof = [(8.6, -11), (34.4, -11), (36.0, -2), (33.6, 8), (28.6, 13.4), (13.4, 13.4), (9.6, 8.6), (7.4, -2)]; head = bev(slab('head', prof, -W, W, old), 1.5, 2)
    line = [(7.4, -2.4), (36.05, 1.6), (35.0, 5.4), (7.9, 1.2)]; slab('stripe', line, -W-.12, W+.12, cream); slab('stripe', [(32.9, 10.5), (35.0, 5.2), (36.2, 1.4), (36.3, 1.6), (35.2, 5.4), (33.2, 10.7)], -W*.82, W*.82, cream)
    bev(slab('shoe', [(6.6, -10.6), (36.4, -10.6), (37.6, -13.6), (36.6, -20.5), (6.4, -20.5), (5.4, -13.6)], -12, 12, steel()), 1.1, 2); box('band', (21.5, 0, -10.3), (30.4, 22.6, 1.9), dark(), bevel=.2)
    bev(slab('beak', [(15.5, 13), (30.4, 12.6), (33.4, 16.0), (35.4, 21.6), (35.0, 25.4), (30.0, 22.4), (23.0, 19.6), (16.6, 17.4)], -4.6, 4.6, iron()), .7, 2); bev(slab('tip', [(33.0, 15.4), (35.6, 21.4), (35.4, 26.0), (29.4, 22.4), (31.4, 19)], -4.8, 4.8, steel()), .5, 1)
    for x in (13.4, 29.4): box('strap', (x, 0, 3.4), (2.2, 2*W+1.6, 21), iron(), bevel=.25)
    for y, z in ((-3.5, 6.6), (3.5, 6.6), (-3.3, .2), (3.3, .2)): barrel((9, y*.95, z), (-26, y, z), 3.3, rings=5); bell((-24, y*1.12, z+(z-3.4)*.12), 4.0, 15)
    box('yoke', (4.6, 0, 3.4), (5, 15.4, 14.6), iron(), bevel=.4); box('yoke', (-15, 0, 3.4), (2.4, 14.4, 13.6), dark(), bevel=.3)
    patch([head], 6, (4, 7), 23, ['#a8553c', '#77706a', '#c9b58a', '#6a635e'], where=lambda p, n: (abs(n.y) > .8 and (p.z > 5 or p.z < -4)) or n.x > .8 and p.z < 0, turn=.5); patch(named('yoke'), 8, (3, 5.5), 5, where=lambda p, n: abs(n.x) < .4, turn=.4)
def maul_b(at=.8):
    """a pile driver: the block runs up its rails, a mark for each turn, and comes down"""
    for y in (-8.6, 8.6):
        for x in (11, 29): box('rail', (x, y, 2), (1.9, 1.9, 46), iron(), bevel=.15)
        for z in (-20, -7.5, 5, 17.5): box('cross', (20, y, z), (18, 1.4, 1.6), dark())
    for z in (-20, 24): 
        for x in (11, 29): box('cross', (x, 0, z), (1.4, 17, 1.6), dark())
    z = -10+at*24; bev(box('block', (20, 0, z), (15.5, 15, 14), steel()), .9, 2); [box('band', (20, 0, z+q), (16.2, 15.7, 1.8), dark()) for q in (3.8, -3.8)]; bell((20, 0, z+7), 5.2, 10, (0, 0, 1))
    h = tube('hull', [(10, 0, 0), (0, 0, 0), (-18, 0, 0), (-24, 0, 0)], [4.4, 5.6, 6.0, 5.0], dark(), 8, smooth=False); patch([h], 34, (3.6, 6.6), 4, where=lambda p, n: -22 < p.x < 9 and abs(n.x) < .6)
    for y in (-4.4, 4.4): bell((-21, y, 0), 4.0, 13)
def maul_c():
    """a mallet, from the front nothing but its face"""
    head = revolve('head', (2, 0, 0), [(10.5, 0), (12.5, 1.2), (12.5, 20), (13.6, 21), (13.6, 26), (12.2, 27.5)], iron(), (1, 0, 0), 8, False)
    for x in (4.5, 11, 17.5): revolve('band', (x, 0, 0), [(12.9, 0), (13.3, .2), (13.3, 1.9), (12.9, 2.1)], dark(), (1, 0, 0), 8, False)
    revolve('face', (28.6, 0, 0), [(12.6, 0), (12.8, .4), (11.6, 2.2)], steel(), (1, 0, 0), 8, False); h = tube('hull', [(3, 0, 0), (-8, 0, 0), (-16, 0, 0)], [8.4, 7.4, 6.6], dark(), 8, smooth=False)
    for y, z in ((-5, 5), (5, 5), (-5, -5), (5, -5)): bell((-13, y, z), 4.4, 14)
    patch([head], 14, (4, 8), 4, where=lambda p, n: abs(n.x) < .3 and 3 < p.x < 21, turn=.4); patch([h], 16, (3.4, 6), 5, where=lambda p, n: abs(n.x) < .6)
# ---- the Looter: Chy'ss's
BOXES = ['#c8452f', '#e3b13a', '#3f78a8', '#d9d3bf', '#6f8a4a']
def load(at, s=(8.2, 4, 4.2)):
    for i, (x, y, z, t) in enumerate(at): crate((x, y, z), s, BOXES[i % 5], rot('Y', t))
def looter_a():
    """an open tub, and before it two jaws one over the other"""
    m = iron()
    for y in (-8.5, 8.5): slab('side', [(-20, 5), (-18, -8), (12, -8), (17, 5)], y-.5, y+.5, m); box('rim', (-1.5, y*1.03, 5), (38, 1.6, 1.5), dark())
    slab('floor', [(-18.4, -8), (12.4, -8), (12.4, -7), (-18.4, -7)], -8.5, 8.5, dark()); slab('back', [(-20.5, 5), (-19, 5), (-17, -8), (-18.5, -8)], -8.5, 8.5, m); slab('front', [(16, 5), (17.4, 5), (12.6, -8), (11.4, -8)], -8.5, 8.5, m)
    load([(-11, 3, .4, 0), (-1, 3, .4, 0), (9, 3, .8, .1), (-7, 3, 5, .06), (4, 2.8, 5.4, -.14)])
    for s in (1, -1):
        bev(slab('jaw', [(12, s*2.2-1), (24, s*9-1), (36, s*7.5-1), (44, s*1.4-1), (35, s*4.4-1), (24, s*5.2-1), (15, -1+s*.2)], -4.4, 4.4, m), .4, 1); teeth((43, 0, s*1.6-1), (28, 0, s*4.8-1), 6, 1.9, 7.5, steel(), (0, 0, -s), 0)
    revolve('hinge', (13.5, -9.6, -1), [(3.2, 0), (3.2, 19.2)], dark(), (0, 1, 0), 22, False)
    for y in (-4.6, 4.6): bell((-19, y, -1.5), 4.0, 13)
    patch(named('side'), 15, (4, 7), 6, where=lambda p, n: abs(n.y) > .8 and p.z < 3, turn=.3)
def looter_b(gape=.42):
    """its mouth is the tub: a lower jaw as deep as a hold, with our containers in it, and an upper one that shuts on them"""
    m = iron(); c, s_ = math.cos(gape), math.sin(gape); up = lambda x, z: (-10+(x+10)*c-(z-3)*s_, 3+(x+10)*s_+(z-3)*c)
    for y in (-8.6, 8.6): slab('side', [(-14, 2), (-15, -8), (-6, -12), (16, -12), (30, -7), (41, 1.6), (36, 1.2), (30, -1.6), (16, -2.6)], y-.6, y+.6, m)
    slab('floor', [(-15, -8), (-6, -12), (16, -12), (30, -7), (41, 1.6), (38.6, 1.4), (29, -5.8), (15.6, -10.8), (-5.6, -10.8), (-14, -7)], -8.6, 8.6, dark()); slab('back', [(-15, 2), (-15, -8), (-13.6, -8), (-13.6, 2)], -8.6, 8.6, dark())
    had = there(); bev(slab('upper', [up(*p) for p in [(-14, 3), (-12, 8.4), (4, 11), (22, 9), (38, 3.6), (42, -1.4), (38, .4), (20, 4), (-2, 3.4)]], -9.4, 9.4, m), .5, 1)
    a, b = up(42, -1.2), up(24, 3.4); teeth((a[0], 0, a[1]), (b[0], 0, b[1]), 6, 2.8, 15, steel(), (0, 0, -1), 0); revolve('hinge', (-10, -10.4, 3), [(4.2, 0), (4.2, 20.8)], dark(), (0, 1, 0), 24, False); revolve('pin', (-10, 10, 3), [(1.7, 0), (1.9, .5), (1.9, 1)], steel(), (0, 1, 0), 16, False); patch(named('upper'), 9, (4, 8), 7, where=lambda p, n: abs(n.y) > .8 or n.z > .7, turn=.4); part('upper', had); teeth((41, 0, 1.4), (34, 0, -2.6), 4, 2.6, 15, steel(), (-.4, 0, 1), 0)
    had = there(); load([(-1, 5, -2.6, 0), (9, 5, -2.6, .0), (19, 5, -2.8, -.06), (3, 4.2, 2.4, .1), (13.4, 3.8, 2.2, -.12), (-1, -1, -2.6, 0), (9, -1, -2.6, 0), (4, -2, 2.4, .1)], (9.4, 5.6, 4.8)); part('boxes', had)
    h = tube('hull', [(-13, 0, -2), (-20, 0, -2), (-26, 0, -1.6)], [7.4, 7.0, 5.6], dark(), 8, smooth=False)
    for y, z in ((-4.6, 3), (4.6, 3), (0, -6)): bell((-23, y, z), 4.0, 13)
    patch([h], 18, (3.2, 6), 6, where=lambda p, n: abs(n.x) < .6); patch(named('side'), 8, (3.4, 6), 9, where=lambda p, n: abs(n.y) > .8 and p.x < 24 and p.z < -5, turn=.3)
def looter_near():
    """the wall of its hold that is nearer to us, by itself: what lies in there lies behind it"""
    looter_b()
    for o in bpy.context.scene.collection.objects:
        if o.type == 'MESH': o['part'] = 'near' if o.name.startswith('side') and sum(v.co.y for v in o.data.vertices)/len(o.data.vertices) > 0 else 'rest'
def looter_c():
    """a stag beetle: two long jaws left and right, and the tub slung between them"""
    m = iron(); box('floor', (-2, 0, -5), (32, 14, 1.2), dark())
    for y in (-7.4, 7.4): box('side', (-2, y, -1.4), (32, 1.2, 8), m, bevel=.15)
    for x in (-18, 14): box('end', (x, 0, -1.4), (1.2, 14, 8), m)
    load([(-11, 2.6, .6, 0), (-1.6, 2.6, .6, 0), (7.8, 2.6, .6, 0), (-6, 2, 5, .05), (4, 2.4, 5.2, -.1)])
    for s in (-1, 1):
        bev(slab('jaw', [(4, s*8), (14, s*13), (28, s*14), (40, s*8.5), (45, s*1.6), (37, s*4.8), (27, s*8), (16, s*8.6)], -4, 2.4, m, 'z'), .5, 1)
        teeth((43.6, s*2.6, -.8), (26, s*8.4, -.8), 6, 2.2, 5.6, steel(), (0, -s, 0), 0); revolve('hinge', (6, s*8.6, -5), [(3.4, 0), (3.4, 8.6)], dark(), (0, 0, 1), 20, False)
    for y in (-4.4, 4.4): bell((-20, y, -1.4), 4.2, 13)
    patch(named('side', 'jaw'), 18, (3.6, 6.5), 9, where=lambda p, n: (abs(n.y) > .8 or n.z > .8) and p.x < 30, turn=.3)
# ---- Appeal: a long white house with three open niches, its head to -x here (it is seen without being turned)
def stands(x, y, z, k, kind, m):
    """who stands there: today's worst ones, in the Court's white, in rough"""
    if kind == 0:                                                                             # a Raider
        for s in (1, -1): slab('w', [(x-9*k, z+s*2.6*k), (x+3*k, z+s*3.2*k), (x+3*k, z+s*1.0*k)], y-1.5*k, y+1.5*k, m); revolve('w', (x+9*k, y, z+s*2.6*k), [(1.6*k, 0), (2.2*k, 3*k), (2.6*k, 5*k)], m, (1, 0, 0), 16, False)
        tube('w', [(x+2*k, y, z), (x+10*k, y, z)], [3.2*k, 3.4*k], m, 8, smooth=False)
    if kind == 1: ball('w', (x+3*k, y, z), 4.8*k, m, 24, (1.25, 1, 1)); tube('w', [(x-10*k, y, z-1.2*k), (x-2*k, y, z)], [.3*k, 1.5*k], m, 10); revolve('w', (x+8*k, y, z), [(1.6*k, 0), (2.4*k, 3.4*k)], m, (1, 0, 0), 16, False)      # a Leech
    if kind == 2:                                                                             # a Grinder
        revolve('w', (x-3*k, y-.4*k, z), [(6.4*k, 0), (6.4*k, .8*k)], m, (0, 1, 0), 30, False); tube('w', [(x-2*k, y, z), (x+9*k, y, z+.6*k)], [1.2*k, 2.6*k], m, 8, smooth=False); revolve('w', (x+9*k, y, z+.6*k), [(1.8*k, 0), (2.5*k, 3.6*k)], m, (1, 0, 0), 16, False)
        for i in range(18): a = i*math.pi/9; box('w', (x-3*k+math.cos(a)*6.6*k, y, z+math.sin(a)*6.6*k), (1.6*k, .7*k, .9*k), m, rot('Y', -a+.5))
GHOST = '#d9dbd8'
def appeal_a():
    """one long block, and the three niches are cut right through it: one sees the sky behind whoever stands there"""
    w, ln = mat('white', WHITE), mat('line', LINE); T = 22; g = mat('ghost', GHOST)
    box('roof', (0, 0, 10.6), (150, T, 6), w); box('floor', (0, 0, -11), (150, T, 4), w); box('head', (-61, 0, -.7), (28, T, 16.7), w); box('tail', (71, 0, -.7), (8, T, 16.7), w)
    for x in (-9.5, 29.5): box('pier', (x, 0, -.7), (5, T, 16.7), w)
    box('hair', (0, -T/2-.02, 7.0), (150, .08, .2), ln); box('door', (-61, -T/2-.02, -2.4), (.2, .08, 13), ln)
    for i, x in enumerate((-29, 10, 49.5)): stands(x, 0, -.6, 1.02, i, g)
def appeal_b():
    """a roof as long as a street on thin square posts; under it the three stand in the open, like in a dock"""
    w, ln = mat('white', WHITE), mat('line', LINE); g = mat('ghost', GHOST); box('roof', (0, 0, 11), (156, 30, 4.4), w); box('step', (0, 0, -12), (156, 30, 3), w); box('step', (0, -3, -14.4), (164, 38, 1.8), w)
    for x in (-15.5, 30, 76):
        for y in (-13, 13): box('post', (x, y, -.8), (3, 3, 19.4), w)
    box('hair', (0, -15.03, 9.6), (156, .08, .2), ln); box('hall', (-70, 0, -.8), (16, 29, 19.4), w); box('door', (-70, -14.53, -2.6), (.2, .08, 15.6), ln)
    for i, x in enumerate((-39, 7, 53)): stands(x, 0, -.6, 1.15, i, g)
def appeal_c():
    """a stair of three houses, each deeper and taller than the last, and in each an open square room"""
    w, sh, ln = mat('white', WHITE), mat('shade', SHADE), mat('line', LINE); g = mat('ghost', GHOST)
    box('head', (-68, 0, -1), (20, 22, 20), w); box('door', (-68, -11.03, -3), (.25, .08, 14), ln); x = -58; t = 5
    for i in range(3):
        W, H, T = 40+i*5, 26+i*7, 24+i*7; c = x+W/2; z = -11+H/2
        box('top', (c, 0, -11+H-t/2), (W, T, t), w); box('bot', (c, 0, -9.5), (W, T, t-1), w); box('l', (c-W/2+t/2, 0, z), (t, T, H-.02), w); box('r', (c+W/2-t/2, 0, z), (t, T, H-.02), w); box('back', (c, T/2-1, z), (W, 2, H-.02), sh)
        stands(c, -T*.12, z, .92+.14*i, i, g); x += W
# ---- the same house for the fight, straight from the front, in the measure of client/ink/walls.ts: x from the seam of its head, y down from its top, 1 is a dot of a page 1728 wide
HOUSE = dict(left=-300, right=1140, high=330, niches=(190, 544, 898), wide=276, top=44, floor=262, deep=170, far=900, eye=(420, 292), door=(-99, 67, 64, 262))
def appeal_front():
    h = HOUSE; ex, ey = h['eye']; w, sh, ln = mat('white', WHITE), mat('shade', '#b9bdba'), mat('line', LINE); lit, dim, soffit = mat('lit', '#dfe0da'), mat('dim', '#a4a9a8'), mat('soffit', '#8f9596')
    def at(x, y, d=0): k = h['far']/(h['far']+d); return Vector((ex+(x-ex)*k, d*.01, -(ey+(y-ey)*k)))
    def flat(P, m, y=0): o = obj('flat', [v+Vector((0, y, 0)) for v in P], [tuple(range(len(P)))], m); o['flat'] = 1
    band = lambda x0, x1, y0, y1, m, y=0: flat([at(x0, y0), at(x1, y0), at(x1, y1), at(x0, y1)], m, y); half = h['wide']/2; X = [h['left']]+[q for n in h['niches'] for q in (n-half, n+half)]+[h['right']]
    band(h['left'], h['right'], 0, h['top'], w); band(h['left'], h['right'], h['floor'], h['high']-10, w); band(h['left'], h['right'], h['high']-10, h['high'], sh); [band(X[i], X[i+1], h['top'], h['floor'], w) for i in range(0, len(X), 2)]
    for n in h['niches']:
        a, b, t, f, T = n-half, n+half, h['top'], h['floor'], h['deep']
        flat([at(a, t), at(b, t), at(b, t, T), at(a, t, T)], soffit, .5); flat([at(a, t), at(a, t, T), at(a, f, T), at(a, f)], dim if a > ex else dim, .6) if a < ex else None; flat([at(b, t), at(b, t, T), at(b, f, T), at(b, f)], lit, .6) if b > ex else None
        for P in ((a, t, b, t), (a, t, a, f), (b, t, b, f), (a, f, b, f)): x0, y0, x1, y1 = P; band(min(x0, x1)-.7, max(x0, x1)+.7, min(y0, y1)-.7, max(y0, y1)+.7, ln, -.2)
    band(h['left'], h['right'], 26, 27.4, ln, -.2); d, r, t, f = h['door']; band(d-r, d+r, t, f, w, -.1)
    for P in ((d-r, t, d+r, t), (d-r, t, d-r, f), (d+r, t, d+r, f), (d, t, d, f)): x0, y0, x1, y1 = P; band(x0-.8, x1+.8, y0-.8, y1+.8, ln, -.3)
    band(d-r, d+r, t, t+7, sh, -.2); band(d-r, d-r+5, t, f, sh, -.2); band(-.7, .7, 26, h['high'], ln, -.2)
def appeal_left(): appeal_front()
def appeal_right(): appeal_front()
# ---- Absolute: the wall without an end. One shutter to the next is 1; it is so high, its shutters stand there, and under them is the slit behind which somebody runs
WIDE, S0, S1, SLIT, HIGH, DEEP = .46, .50, 1.14, (.325, .362), 3.4, .10; DARKIN, LAMP = '#28303a', '#f3cf72'
def someone(put, x, m, k=.62):
    """the Provost, running behind the slit, bent forward; put(x, z) says where a place of the wall is"""
    F = [(-.05, .0), (-.02, .035), (.03, .012), (.035, .0), (.05, .02), (.012, .05), (.03, .072), (.018, .088), (-.0, .076), (-.022, .056)]; None if x is None else obj('someone', [put(x+u*k, SLIT[0]-.012+v*k) for u, v in F], [tuple(range(len(F)))], m)
class Wall:
    """how the plane of the wall lies in the picture: put(x, z) in shutters along it and up"""
    def level(x, z): return Vector((x, 0, z))
    def round(x, z, D=3.0): r = math.hypot(x, D); return Vector((D*math.atan2(x, D), 0, z*D/r))
    def folded(x, z, at=1.5, out=4.72, a=.23):
        """three planes: level before us, and from two ruled corners on it goes away to both sides"""
        q = abs(x)-at
        if q <= 0: return Vector((x, 0, z))
        s = 1/(1+a*q); return Vector((math.copysign(out-(out-at)*s, x), 0, z*s))
    def away(x, z, a=.115): s = 1/(1+a*x); return Vector((-s/a, 0, z*s))
def absolute(put, x0, x1, first, last, open_=(-1, 1), lit=(1,), corners=(), fine=.012):
    """white; its lids are of the same white, each told by a hair line and by how deep it lies; an open one is a dark hole with bars in it"""
    w, sh, ln, hole, lamp, bar, jamb = mat('white', WHITE), mat('shade', SHADE), mat('line', LINE), mat('hole', DARKIN), mat('lamp', LAMP), mat('bar', '#dcdcd4'), mat('jamb', '#a9adab')
    def flat(name, line, m, y):
        """an outline on the wall, cut fine enough to bend with it"""
        o = obj(name, [put(x, z)+Vector((0, y, 0)) for x, z in line], [tuple(range(len(line)))], m); o['flat'] = 1
    def band(a, b, za, zb, m, y, n=None):
        n = n or max(1, round(min(400, abs(b-a)*8))); xs = [a+(b-a)*i/n for i in range(n+1)] if b-a < 12 else sorted({math.copysign((abs(t)**4)*max(abs(a), abs(b)), t) for t in [-1+2*i/n for i in range(n+1)] if a-1e-6 <= math.copysign((abs(t)**4)*max(abs(a), abs(b)), t) <= b+1e-6} | {a, b, 0 if a < 0 < b else a})
        P = [put(x, z)+Vector((0, y, 0)) for x in xs for z in (za, zb)]; o = obj('band', P, [(2*i, 2*i+2, 2*i+3, 2*i+1) for i in range(len(xs)-1)], m); o['flat'] = 1
    band(x0, x1, .07, HIGH, w, 0); band(x0, x1, 0, .07, sh, 0); band(x0, x1, HIGH-.07, HIGH-.058, ln, -.01); band(x0, x1, *SLIT, hole, -.01); someone(lambda x, z: put(x, z)+Vector((0, -.02, 0)), 1.62 if last-first > 40 and first < 0 else None, mat('who', '#f3ecdc'))
    # of a lid that lies deep one sees the side that is turned to us: the farther one
    side = lambda a, b, i: None if i == 0 else band(b-.03, b, S0, S1, jamb, -.025) if i > 0 else band(a, a+.03, S0, S1, jamb, -.025)
    for c in corners: band(c-.004, c+.004, 0, HIGH, ln, -.012)
    for i in range(first, last):
        a, b, f = i-WIDE/2, i+WIDE/2, fine; near = abs(i) < 14; band(a-f, b+f, S0-f, S1+f, ln, -.01)
        if i in open_ or i in lit:
            band(a, b, S0, S1, lamp if i in lit else hole, -.02); side(a, b, i); band(a, b, S1-.045, S1, jamb, -.024)
            for k in range(3): c = a+(b-a)*(k+1)/4-(.0 if i == 0 else math.copysign(.008, i)); band(c-.016, c+.016, S0, S1-.045, bar, -.03)
        else:
            band(a, b, S0, S1, w, -.02)
            if near: side(a, b, i); band(a, b, S1-.045, S1, sh, -.024)
def absolute_a(): absolute(Wall.level, -25, 25, -25, 25)
def absolute_b(): absolute(Wall.round, -300, 300, -45, 46)
def wall_middle(open_=()): absolute(Wall.level, -3, 3, -1, 2, open_, (), fine=.008)
def wall_middle_open(): wall_middle((-1, 0, 1))
def wall_wing(open_=()): absolute(Wall.folded, -1.4, 300, 1, 47, open_, (), corners=(1.5,), fine=.008)
def wall_wing_open(): wall_wing((2,))
def absolute_c(): absolute(Wall.folded, -300, 300, -46, 47, corners=(-1.5, 1.5))
def absolute_d(): absolute(Wall.away, -2.6, 300, -2, 90)
ALL = {f.__name__: f for f in (infernal_a, infernal_open, infernal_b, infernal_c, maul_a, maul_b, maul_c, looter_a, looter_b, looter_near, looter_c, appeal_a, appeal_b, appeal_c, appeal_left, appeal_right, absolute_a, absolute_b, absolute_c, absolute_d, wall_middle, wall_middle_open, wall_wing, wall_wing_open)}
if __name__ == '__main__':
    out, *names = sys.argv[sys.argv.index('--')+1:]
    for n in names or ALL:
        clear(); MATS.clear(); ALL[n](); k = n.split('_')[0]; s = bpy.context.scene.render; s.resolution_x, s.resolution_y = (3000, 900) if k == 'absolute' else (1500, 620)
        if n == 'absolute_a': camera((0, -200, 1.3), (0, 0, 1.3), 50, ortho=48); s.resolution_x, s.resolution_y = 2400, 150
        elif n.startswith('wall_middle'): camera((0, -200, .82), (0, 0, .82), 50, ortho=3.52); s.resolution_x, s.resolution_y = 1672, 941
        elif n.startswith('wall_wing'): camera((3.06, -200, .82), (3.06, 0, .82), 50, ortho=3.52); s.resolution_x, s.resolution_y = 1672, 941
        elif n in ('absolute_b', 'absolute_c'): camera((0, -200, 1.35), (0, 0, 1.35), 50, ortho=9.6)
        elif n == 'absolute_d': camera((-6, -200, 1.35), (-6, 0, 1.35), 50, ortho=12.6)
        elif n in ('appeal_left', 'appeal_right'): x = 60 if n == 'appeal_left' else 780; camera((x, -2000, -165), (x, 0, -165), 50, ortho=800); s.resolution_x, s.resolution_y = 1672, 941
        elif k == 'appeal': view(yaw=-180-14, tip=0, up=8, far=1.6, h=620)
        elif k == 'infernal': view(yaw=22, tip=-6, up=9, h=620)
        else: view()
        shoot_parts(f'{out}/{n}', s.resolution_x, s.resolution_y)
