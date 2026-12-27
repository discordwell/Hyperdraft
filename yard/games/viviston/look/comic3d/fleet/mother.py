# Three roughs of the mothership of the Bitaxi, each one ship and two views: `near`, as it hangs over her in a fight (only its lower part is on the page), and `far`, whole. blender -b -P mother.py -- OUTDIR starling albatross weaver [near|far]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *; import numpy as np, bitaxi; from bitaxi import iv, spar, horn, feather, bind, nest, pod, tree, washing, stair, SAILS; from crossing import bake, BANK
SAIL = ['#5b7394', '#b5573e', '#d9a94a', '#efe2c4', '#6f8a5a', '#8fa9bd', '#c9806a', '#3f5a80']; WOOD, STRAW, HOLE, LIT = '#b98f63', '#e2c48c', '#3b3f4a', '#f0c860'
def lay(name, M):
    """one of the bank at this place, turned and as large as M says"""
    R = np.array(M.to_3x3()); T = np.array(M.translation); back = np.linalg.det(R) < 0
    for v, idx, t, sm, col in BANK[name][0]:
        if back: ends = np.cumsum(t); idx = np.concatenate([idx[e-c:e][::-1] for e, c in zip(ends, t)])
        me = bpy.data.meshes.new(name); q = v @ R.T+T; me.vertices.add(len(q)); me.vertices.foreach_set('co', q.astype(np.float32).ravel()); me.loops.add(len(idx)); me.loops.foreach_set('vertex_index', idx); me.polygons.add(len(t)); me.polygons.foreach_set('loop_start', np.concatenate([[0], np.cumsum(t)[:-1]]).astype(np.int32)); me.polygons.foreach_set('use_smooth', sm); me.update(calc_edges=True)
        hx = '#%02x%02x%02x' % tuple(int(255*max(0, min(1, v_*12.92 if v_ <= .0031308 else 1.055*v_**(1/2.4)-.055))) for v_ in col); me.materials.append(mat('c'+hx, hx)); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
def M(P, k=1., turn=0., yaw=0., flip=False): return Matrix.Translation(Vector(P)) @ Matrix.Rotation(turn, 4, 'Y') @ Matrix.Rotation(yaw, 4, 'Z') @ Matrix.Diagonal(Vector((-k if flip else k, k, k, 1)))
def rope(P, r, c=CORD): tube('rope', [Vector(p) for p in P], r, mat('cord'+c, c), 6)
def one(c, h=2.6, coat='#4a5f86'):
    """somebody of them: a coat, a neck, a small head"""
    c = Vector(c); tube('coat', [c, c+Vector((0, 0, h*.62))], [h*.17, h*.09], mat('coat'+coat, coat), 7); tube('neck', [c+Vector((0, 0, h*.6)), c+Vector((h*.05, 0, h*.9))], h*.045, iv(), 5); ball('head', tuple(c+Vector((h*.09, 0, h*.94))), h*.085, iv(), 8, (1.5, 1, .9))
# ---- the Starling: no hull at all, only the boats of four hundred families, roped together
def boat(n):
    """a family's boat, bow to +x: a long seed of a hull, a cabin on it, a sail like a feather, a hanging room below"""
    r = random.Random(n); c = SAIL[n % 8]; beam('hull', [(-9, .3, .9, -.2), (-6, 1.5, 1.2, -1.5), (0, 2.0, 1.0, -2.1), (6, 1.3, 1.3, -1.3), (10, .2, 2.4, .9)], mat('w', (WOOD, '#d8c49a', '#c7a67a')[n % 3]), 2.2, 14, 20)
    tube('mast', [(-.5, 0, 0), (-1.5, 0, 13)], [.34, .2], iv(), 7); feather((-1.0, 0, 1.6), (-7.5-r.uniform(0, 2), 0, 14.5+r.uniform(-1.5, 2)), 6.2, (2.2, 0, .6), c, (1, 0, .35)); feather((1.0, 0, 1.4), (6.5, 0, 8.2), 2.6, (.6, 0, 1), SAIL[(n*3+2) % 8], (1, 0, -.6), shaft=False)
    box('cabin', (3.2, 0, 1.7), (3.6, 2.6, 2.0), mat('cream', '#efe2c4'), bevel=.25); box('roof', (3.2, 0, 2.9), (4.4, 3.2, .4), mat('r'+c, c)); box('door', (3.0, -1.35, 1.6), (.8, .2, 1.3), mat('hole', HOLE)); box('pane', (4.3, -1.35, 1.9), (.7, .2, .7), mat('lit', LIT)); pod((-3.4, 0, -4.4), 1.5, True, 1.6); horn((-9, 0, .3), 1.0, 2.6)
    tube('beak', [(8.6, 0, 1.7), (13, 0, 2.5), (22, 0, 2.2)], [.62, .5, .06], mat('blade', '#aeb6bd'), 9); bind((9.6, 0, 1.9), .8, (1, 0, .15), n=3)
    if n % 2: one((-4.5, -.6, .9), 2.6, SAIL[(n+3) % 8])
    if n % 3 == 0: washing((-1.2, -.8, 6), (6.2, -.8, 4.4), n, .5)
def speck(n):
    """the same boat from far: a hull and its sail"""
    c = SAIL[n % 8]; obj('hull', [Vector(p) for p in ((-9, 0, .6), (10, 0, 1.6), (4, -1.6, -1.6), (-5, -1.6, -1.6))], [(0, 1, 2, 3)], mat('w', (WOOD, '#e6d6b0', '#c7a67a')[n % 3])); obj('sail', [Vector(p) for p in ((-1, -.4, .8), (4.8, -.4, 2.4), (2.4, -.4, 9), (-6, -.4, 15.4), (-3.4, -.4, 8))], [(0, 1, 2, 3, 4)], mat('s'+c, c))
def elder():
    """the one in the middle of them all, with the old wood on it"""
    nest((0, 0, 0), 17, .42, 9, 5); r = random.Random(8); [tree((x, y, 2), h, i, l) for i, (x, y, h, l) in enumerate(((-9, -3, 15, -.1), (-2, -5, 21, 0), (6, -4, 17, .1), (11, 0, 12, .16), (-5, 5, 13, -.1), (4, 6, 15, .1)))]
    beam('prow', [(8, 3.0, 2, -5), (20, 2.2, 3.6, -2.5), (32, 1.2, 6.4, 3), (44, .3, 9.2, 8)], iv(), 2.2); [bind((x, 0, z), w, (1, 0, .3)) for x, z, w in ((22, 1.0, 3.2), (30, 3.8, 2.4), (37, 6.6, 1.5))]; [pod((x, -4, -11), 2.0, True, 2.4) for x in (-8, -3, 3, 8)]; tube('mast', [(0, 0, 0), (0, 0, 40)], [1.0, .5], iv(), 9); feather((-1, 0, 8), (-17, 0, 38), 13, (4, 0, 2), SAIL[7], (1, 0, .4)); feather((1, 0, 12), (13, 0, 30), 7, (1.4, 0, 2), SAIL[1], (1, 0, -.6)); washing((-14, -6, 9), (10, -7, 8), 3, 1); [one((x, -14.5, 5), 3.2, SAIL[i % 8]) for i, x in enumerate((-6, -3.4, 2, 7))]
def flock(rows, cols, span, chord, lift, k, seed=1, flying=(), kind='boat', body=14):
    """both wings of it: rows of boats one under the other, tied along ropes from the middle to the tips"""
    r = random.Random(seed); less = .06 if rows < 6 else .22/(rows-1)
    for s in (1, -1):
        at = lambda u, v: Vector((s*(body+u*span), -v*9-abs(u)*2, lift*math.sin(math.pi*(.16+.62*u))-6-v*chord*(1-.66*u**1.5)))
        for j in range(rows):
            v = j/(rows-1); n = round(cols*(1-.16*(rows-1-j)/rows)); rope([at(i/24*(1-less*j), v)+Vector((0, .6, .2)) for i in range(25)], .24*k); size = k*(.8+.3*v)
            for i in range(n):
                u = (i+.5+.3*(j % 2))/n*(1-less*j); q = at(u, v)
                if (s, j, i) in flying: continue
                b = (j*2+(i//3)+r.randrange(2)) % 8; lay(f'{kind}{b}', M(q+Vector((0, r.uniform(-.6, .6), r.uniform(-.5, .5))), size*(1-.30*u), -s*(.10-.30*u)+r.uniform(-.04, .04), 0, s < 0))
        for i in range(1, 9): u = i/9; rope([at(u, 0), at(u, .35)+Vector((s*.6, 0, 0)), at(u, 1)], .14*k)
def starling(near):
    for n in range(8): bake(f'boat{n}', lambda n=n: boat(n))
    bake('elder', elder); clear(); MATS.clear(); r = random.Random(9)
    if near:
        out = {(1, 3, 3), (1, 3, 4), (1, 3, 5)}; flock(4, 10, 106, 22, 4, .92, 3, out); [lay(f'boat{(i*3+j) % 8}', M((-15+10*i+5*(j % 2), 14, 6-7*j), .8, 0, 0, i > 1)) for j in range(3) for i in range(4)]
        lay('elder', M((0, -8, -12), .74, 0, 0, True)); [lay(f'boat{b}', M((x, -20, z), .98, t, 0, True)) for b, x, z, t in ((1, 38, -31.5, -.5), (6, 53, -27.5, -.42), (2, 24, -29, -.62))]; return cam((0, -300, -46), (0, 0, 6), 50.4)
    bake('elder', elder); [bake(f'speck{n}', lambda n=n: speck(n)) for n in range(8)]; clear(); MATS.clear(); flock(19, 52, 124, 50, 44, .205, 5, (), 'speck', 7); K = .205
    for j in range(24):                                                                                      # her breast and her tail, that opens at its end
        w = 9.5-j*.16 if j < 15 else 7+(j-15)*1.15; n = round(w*2/3.0); [lay(f'speck{(i//2*3+j*5+r.randrange(2)) % 8}', M(((i-(n-1)/2)*3.0+r.uniform(-.2, .2), -j*.6, 26-j*3.3-(abs(i-(n-1)/2)*.5 if j > 14 else 0)), K*1.06, 0, 0, i > n/2)) for i in range(n)]
    lay('elder', M((0, -26, 14), .34, 0, 0, True))
    for x0, z0, s_ in ((-52, -34, 1), (44, -40, -1)): [lay(f'speck{(i*3) % 8}', M((x0+s_*(-(i % 4)*4.6-(i//4)*2.2), -12, z0-(i//4)*3.4-(i % 4)*1.5), K*1.1, s_*-.35, 0, s_ > 0)) for i in range(11)]
    return cam((30, -430, -80), (0, 0, -4), 52)
def cam(at, to, lens): c = camera(at, to, lens); s = bpy.context.scene; s.render.resolution_x, s.render.resolution_y = 1672, 941; bpy.context.view_layer.update(); return c
# ---- the Albatross: a street on the inside of a wheel, and two long wings that never fold
BAY = 25.
def floor(armed=False):
    slab('deck', [(-BAY/2, -1.2), (BAY/2, -1.2), (BAY/2, 0), (-BAY/2, 0)], -8, 13, mat('deck', '#d9bd8e')); [box('beam', (x, 2.5, -2.4), (1.0, 21, 1.6), iv(), bevel=.2) for x in (-10, -3.3, 3.3, 10)]; box('edge', (0, -8.2, -.7), (BAY, 1.0, 2.2), iv(), bevel=.3); box('rail', (0, -8.0, 2.4), (BAY, .3, .3), iv())
    [box('post', (x, -8.0, 1.2), (.3, .3, 2.2), iv()) for x in (-10, -5, 0, 5, 10)]; slab('wall', [(-BAY/2, 0), (BAY/2, 0), (BAY/2, 13), (-BAY/2, 13)], 12.6, 13.4, mat('back', '#e6d3ac'))
    if not armed: [pod((x, -5, -7.2), 1.5, True, 2.8) for x in (-7, 0, 7)]; return
    box('rack', (0, -6, -3.6), (23, 3.4, 1.8), iv(), bevel=.3); [(slab('blade', [(x-1.05, -4.4), (x+1.05, -4.4), (x+1.25, -9), (x, -16.5), (x-1.25, -9)], -6.4, -5.6, mat('blade', '#aeb6bd')), bind((x, -6, -4.9), 1.3, (0, 0, 1), n=3)) for x in (-9.4, -5.6, -1.9, 1.9, 5.6, 9.4)]
def forge():
    floor(True); revolve('oven', (-6, 6, 0), [(4.4, 0), (4.6, 3), (3.8, 6.5), (2, 8.4), (.2, 9)], mat('clay', '#b5573e'), (0, 0, 1), 20); ball('mouth', (-6, 1.8, 2.8), 1.9, mat('lit', LIT), 14, (1, .5, 1)); tube('crane', [(3, 5, 0), (3, 5, 11), (10, -2, 11.5)], .6, iv(), 9); rope([(9.6, -1.8, 11.3), (9.6, -1.8, 6.4)], .22); revolve('hammer', (9.6, -1.8, 5.0), [(0, -1.6), (2.2, -1.6), (2.2, 1.6), (0, 1.6)], mat('iron', IRON), (0, 0, 1), 14); box('anvil', (9.6, -1.8, 1.2), (5, 3, 2.4), mat('iron', IRON), bevel=.4)
    [feather((-1+1.7*i, 9, .3), (-2.4+1.7*i, 10, 10), 1.6, (0, 0, 0), '#d6d2c6', (1, 0, 0)) for i in range(3)]; one((-1.5, -3, 0), 4.2, '#b5573e'); one((5.4, -3, 0), 4.2, '#5b7394')
def sails():
    floor(); [feather((-10+4.1*i, 5-.8*i, 12.6), (-9.4+4.1*i, 4-.8*i, 2.2), 4.0, (0, 0, 0), SAIL[(i*3) % 8], (1, 0, 0)) for i in range(5)]; rope([(-12, 5, 12.6), (12, 1, 12.6)], .3); lay_boat = beam('hull', [(-1, .3, 2.0, 1.0), (4, 1.8, 2.4, .2), (9, 1.6, 2.4, .3), (12.4, .2, 3.6, 2.6)], mat('w', WOOD), 2.2, 14, 16); lay_boat.location.y = -4; one((-6, -5, 0), 4.2, '#6f8a5a'); one((-1.4, -5, 0), 4.0, '#d9a94a')
def table():
    floor(); box('board', (0, -3, 2.6), (19, 3.2, .5), mat('w', WOOD), bevel=.1); [box('leg', (x, -3, 1.2), (.5, 2.2, 2.4), mat('w', WOOD)) for x in (-8, 0, 8)]; [one((-9+2.6*i, 1.2 if i % 2 else -5.6, .2), 4.0, SAIL[i % 8]) for i in range(8)]; [ball('bowl', (-7+3.6*i, -3, 3.3), .8, mat('b%d' % i, SAIL[(i+1) % 8]), 10, (1, 1, .6)) for i in range(5)]
    slab('awning', [(-11, 9.4), (11, 9.4), (11, 9.9), (-11, 9.9)], -5, 9, mat('aw', '#b5573e')); [box('stripe', (-9+4.4*i, 1.9, 9.75), (2.0, 14.2, .7), mat('cream', '#efe2c4')) for i in range(5)]; [ball('fruit', (x, 8, 2.4+(i % 2)*1.4), 1.2, mat('f%d' % (i % 3), ['#d9a94a', '#6f8a5a', '#c9806a'][i % 3]), 10) for i, x in enumerate((-9, -7, -5, 5, 7, 9))]
def eggs():
    floor(); [box('shelf', (0, 6, z), (22, 5, .5), mat('w', WOOD)) for z in (.6, 4.8, 9.0)]; [ball('egg', (-9.4+3.1*i, 5.0, 2.3+4.2*j), 1.25, mat('egg', '#a9c4d6'), 14, (1, 1, 1.32)) for i in range(7) for j in range(3)]; one((-6, -3, 0), 4.6, '#3f5a80'); one((4, -3, 0), 4.6, '#3f5a80'); [box('stem', (x, 6, 6), (.6, 5, 12), iv()) for x in (-11, 11)]
def wood(): floor(); [tree((x, y, 0), h, i, l) for i, (x, y, h, l) in enumerate(((-9, 3, 13, -.06), (-3, -1, 10, .05), (3, 4, 15, 0), (9, 0, 11, .08), (6, 8, 12, .1), (-6, 9, 14, -.1)))]; one((-.5, -5.5, 0), 3.8, '#efe2c4'); washing((-9, -4, 8), (4, -5, 7.4), 6, .6)
def beds():
    floor(); [rope([(x, 4, 13), (x, 4, 9.4+(i % 2)*-4.4)], .16) for i, x in enumerate((-9.5, -5.7, -1.9, 1.9, 5.7, 9.5))]; [pod((x, 4, 7.0-(i % 2)*4.4), 2.0, True) for i, x in enumerate((-9.5, -5.7, -1.9, 1.9, 5.7, 9.5))]; [ball('lit', (x, 2.3, 6.8-(i % 2)*4.4), .7, mat('lit', LIT), 10, (1, .5, 1.4)) for i, x in enumerate((-9.5, 5.7))]; stair((-12, -4, 0), (-5, -4, 9)); one((1, -5, 0), 4.0, '#c9806a'); one((7, -5, 0), 2.6, '#d9a94a')
def spoke(): tube('spoke', [(0, 2, -2), (0, 2, 26), (0, 2, 200)], [1.9, 1.3, 1.1], iv(), 12); [bind((0, 2, z), 1.9, (0, 0, 1)) for z in (4, 15, 24)]; slab('gate', [(-1.3, 0), (1.3, 0), (1.0, 14), (-1.0, 14)], -8, 13, iv())
def long_(): spoke(); tube('spoke', [(0, 2, 180), (0, 2, 320)], [2.6, 3.4], iv(), 10)
QUARTERS = ['beds', 'forge', 'wood', 'table', 'sails', 'eggs']
def albatross(near):
    for n in QUARTERS+['spoke', 'long_']: bake(n, globals()[n])
    clear(); MATS.clear(); n = 48 if near else 84; R = BAY*n/(2*math.pi)+.6; step = 2*math.pi/n; C = Vector((0, 0, R)); rows = range(-5, 6) if near else range(n); first = 1
    for i in rows:
        a = i*step; lay(QUARTERS[(i+first) % 6], Matrix.Translation(C) @ Matrix.Rotation(-a, 4, 'Y') @ Matrix.Translation(-C)); b = a+step/2; lay('spoke' if near else 'long_', Matrix.Translation(C) @ Matrix.Rotation(-b, 4, 'Y') @ Matrix.Translation(-C)) if near or i % 4 == 0 else lay('spoke', Matrix.Translation(C) @ Matrix.Rotation(-b, 4, 'Y') @ Matrix.Translation(-C) @ Matrix.Diagonal(Vector((1, 1, .13, 1))))
    if near: return cam((0, -330, 8), (0, 0, 33), 64)
    if not near:
        revolve('hub', C+Vector((0, -14, 0)), [(.1, 24), (12, 22), (26, 15), (38, 4), (44, -8), (44, -20)], iv(), (0, -1, 0), 34); revolve('ring', C+Vector((0, -14, 0)), [(26, 14.6), (29, 15), (31, 12)], mat('cord', CORD), (0, -1, 0), 34); [ball('port', tuple(C+Vector((35*math.cos(t), -22, 35*math.sin(t)))), 2.2, mat('hole', HOLE), 12) for t in [2*math.pi*k/12 for k in range(20)]]
        for s in (1, -1):
            root, tip = C+Vector((s*34, 30, 14)), C+Vector((s*760, 60, 96)); on = lambda t: root.lerp(tip, t)+Vector((0, 0, 76*math.sin(math.pi*min(1, t*1.1))*.6)); spar([on(k/6) for k in range(7)], [17, 15, 13, 11, 9, 6, 2]); [bind(on(t), 16-12*t, (s, 0, .1), n=5) for t in (.2, .45, .7)]
            for rank, (long, lift, broad) in enumerate(((138, 0, 22), (84, 1.6, 19), (42, 3, 16))): [feather(on(t)+Vector((0, -4*rank, 0)), on(t)+Vector((s*(26+44*t), 5-4*rank, -long*(1-.30*t))), broad, (s*2, 0, 3), SAIL[(3, 0, 5, 7, 3, 0, 5, 1)[(k+rank*3) % 8]], (1, 0, .2)) for k, t in enumerate([.08+.91*j/45 for j in range(46)])]
            [horn(on(t)+Vector((0, 6, 12)), 13, 46, (-s*.2, .6, .5)) for t in (.24, .5)]
        return cam((200, -2260, 90), (0, 0, C.z), 49)
# ---- the Weaver: one roof for all of them, woven for sixty generations, and a door for each family
def door(k):
    """one family's: a round hole with a rim, a sill, and what they have before it"""
    r = random.Random(k); revolve('rim', (0, 0, 0), [(2.6, -.6), (3.7, .2), (3.6, 1.7), (2.6, 2.0)], mat('rim%d' % k, (SAIL[0], SAIL[1], '#efe2c4', SAIL[2], SAIL[4], SAIL[5])[k]), (0, -1, 0), 22); revolve('in', (0, 0, 0), [(.05, 2.15), (2.55, 2.15), (2.6, 1.9)], mat('lit', LIT) if k in (0, 3) else mat('hole', HOLE), (0, -1, 0), 20); box('sill', (0, -2.6, -2.9), (6.2, 3.4, .5), mat('w', WOOD), bevel=.1)
    if k == 0: one((.4, -2.2, -2.6), 4.2, '#5b7394')
    if k == 1: tube('lance', [(0, 0, -.6), (.3, -9, -1.8)], [.62, .3], mat('iron', IRON), 9); one((-1.6, -2, -2.6), 3.8, '#b5573e')
    if k == 2: feather((-3, -1.6, 2.6), (3, -1.8, 2.8), 1.8, (0, 0, .4), SAIL[1], (0, 1, -.6)); washing((-3, -3.4, -2.8), (3.2, -3.4, -2.8), 4, .3)
    if k == 3: stair((0, -3.6, -3.0), (.6, -4.0, -13)) ; one((0, -3.2, -2.6), 3.6, '#6f8a5a')
    if k == 4: tube('lance', [(0, 0, -.4), (-.4, -9, -1.6)], [.62, .3], mat('iron', IRON), 9)
    if k == 5: ball('pot', (-1.8, -3, -2.1), .9, mat('cord', CORD), 10); ball('leaf', (-1.8, -3, -.9), 1.3, mat('leaf', '#6f8a5a'), 10); one((1.4, -2, -2.6), 3.0, '#d9a94a')
def lobe(c, a, h, seed, doors, k=1., dark=False):
    """a hanging part of the nest: straw laid round and round over a full round body, and its doors in rows"""
    r = random.Random(seed); c = Vector(c); tones = [STRAW, '#d2b076', '#ecd3a0', '#c49e66']; prof = lambda t: (math.sin(math.pi*min(1, .03+t*.66))**.72, 1-2*t)               # from the bottom (t 0) up
    revolve('body', c, [(a*prof(1-i/24)[0]*.985, -h*prof(1-i/24)[1]*-1*-1) for i in range(25)][::-1], mat('straw', tones[0]), (0, 0, 1), 40)
    for i in range(26):
        t = .02+i/26*.97; q, z = prof(t); ph = r.uniform(0, 6); tube('wisp', [c+Vector((math.cos(u)*(a*q*1.005+.5*math.sin(5*u+ph)), math.sin(u)*(a*q*1.005+.5*math.sin(5*u+ph)), -h*z+.8*math.sin(3*u+ph))) for u in [2*math.pi*j/44 for j in range(45)]], .62*k, mat('t%d' % (i % 4), tones[i % 4]), 6, cap=False)
    for t, n in doors:
        q, z = prof(t); w = math.pi*.80
        for i in range(n):
            u = -math.pi/2+(i-(n-1)/2)*w/n+r.uniform(-.04, .04); p = c+Vector((math.cos(u)*a*q, math.sin(u)*a*q, -h*z)); lay(f'door{r.choice((0, 1, 2, 3, 4, 5, 1, 4, 5))}', Matrix.Translation(p) @ Matrix.Rotation(u+math.pi/2, 4, 'Z') @ Matrix.Rotation(-.16, 4, 'X') @ Matrix.Diagonal(Vector((k, k, k, 1))))
def eaves(P, Q, n, long, broad, out, lean=0., ranks=2, seed=1):
    """the edge of the roof from P to Q: long feathers one beside the other, a second rank over them"""
    r = random.Random(seed); P, Q = Vector(P), Vector(Q)
    for k in range(ranks):
        for i in range(n): a = P.lerp(Q, (i+.5*(k % 2))/(n-1))+Vector(out)*(.10*k); feather(a+Vector((0, 0, k*long*.42)), a+Vector(out)*(1.0-.1*k)+Vector((lean*(2*i/(n-1)-1)*long, 0, -long*(1-.12*k)*r.uniform(.92, 1.06))), broad*r.uniform(.94, 1.06), Vector(out)*.18, SAIL[(0, 3, 5, 7, 0, 3, 1, 5)[(i+3*k) % 8]], (1, 0, 0))
def weaver(near):
    for k in range(6): bake(f'door{k}', lambda k=k: door(k))
    clear(); MATS.clear()
    if near:
        for i, (x, z, a, h) in enumerate(((-84, 5, 19, 24), (-58, 0, 19, 26), (-31, -3, 20, 28), (-3, -5, 21, 29), (26, -2, 20, 27), (54, 0, 20, 27), (82, 6, 19, 24))): lobe((x, 0, z), a, h, i+3, [(.08, 4), (.21, 5), (.34, 5), (.47, 5), (.60, 5)], .80)
        eaves((-108, -20, 6), (108, -20, 6), 36, 22, 7.8, (0, -7, 0), 0, 5, 4); slab('beam', [(-112, 0), (112, 0), (112, 4.6), (-112, 4.6)], -34, -29, iv()); [bind((x, -31.5, 2.3), 4.0, (1, 0, 0), n=5) for x in (-86, -44, 0, 44, 86)]; [horn((x, -32, 0), 4.6, 11, (0, -.2, -1)) for x in (-66, 66)]
        washing((-28, -22, -15), (-3, -23, -17), 5, 1); washing((30, -23, -14), (55, -22, -13), 8, 1); washing((-86, -20, -9), (-62, -20, -13), 9, 1); return cam((0, -300, -50), (0, 0, 17), 57)
    for k in range(8): bake(f'hole{k}', lambda k=k: (revolve('rim', (0, 0, 0), [(.05, .3), (3.5, .3), (3.5, 0)], mat('rim', (SAIL[0], SAIL[1], '#efe2c4', SAIL[2], SAIL[4], SAIL[5], '#efe2c4', SAIL[1])[k]), (0, -1, 0), 12), revolve('in', (0, 0, 0), [(.05, .6), (2.3, .6), (2.3, .3)], mat('lit', LIT) if k % 4 == 1 else mat('hole', HOLE), (0, -1, 0), 10)))
    clear(); MATS.clear(); r = random.Random(2)
    for row, (many, y, k) in enumerate(((23, 6, 1.0), (22, -8, 1.0), (17, -20, .96))):
        for i in range(many):
            u = (i+.5)/many*2-1; x = u*(136-13*row); a = 8.4*k*r.uniform(.92, 1.1); deep = (46-13*row*-.6)*math.cos(u*1.18)**.9*r.uniform(.80, 1.06); z1 = 14; z0 = z1-deep-6; c = (x, y-6*math.cos(u*1.3), z1); tone = [STRAW, '#d2b076', '#ecd3a0', '#c49e66'][r.randrange(4)]
            revolve('tower', c, [(.05, z0-z1-4), (a*.5, z0-z1-3.2), (a*.86, z0-z1), (a, z0-z1+5), (a, 0)], mat('t'+tone, tone), (0, 0, 1), 14); n = int((z1-z0)/3.3)
            for j in range(n):
                zz = z0+1.6+3.3*j; revolve('ledge', (c[0], c[1], zz-1.55), [(a*.98, 0), (a*1.09, .1), (a*1.09, .45), (a*.98, .5)], mat('w', WOOD), (0, 0, 1), 14)
                for q in range(5): w = -math.pi/2+(q-2+.5*(j % 2)-.25)*.52; lay(f'hole{r.randrange(8)}', Matrix.Translation(Vector((c[0]+math.cos(w)*a*1.02, c[1]+math.sin(w)*a*1.02, zz))) @ Matrix.Rotation(w+math.pi/2, 4, 'Z') @ Matrix.Diagonal(Vector((.36, .36, .36, 1))))
                if r.random() < .3: w = -math.pi/2+r.uniform(-.9, .9); d = Vector((math.cos(w), math.sin(w), -.12)); p = Vector((c[0], c[1], zz))+d*a; tube('gun', [p, p+d*3.4], .22, mat('iron', IRON), 5)
    # the roof: a back like a long hill, and feathers laid on it from the eaves up to the ridge
    H_ = lambda x: 34+44*math.cos(x/150*math.pi/2)**.8 if abs(x) < 150 else 34.; loft('back', [sect(x, 3+22*math.cos(x/152*math.pi/2)**.6, H_(x)-9, 8, 2.2, 30) for x in [-148+296*i/40 for i in range(41)]], mat('roof', '#8f9fb0'))
    for k in range(17):
        t = k/16; n = 92-3*k
        for i in range(n):
            x = (-150+300*(i+.5*(k % 2))/(n-1))*(1-.017*k); q = max(0, math.cos(max(-1, min(1, x/152))*math.pi/2)); y = -(8+46*q**.6)*math.cos(t*1.35); z = 16+(H_(x)-14)*math.sin(t*1.35)*.98; feather((x*.99, y+3, z+7), (x*1.012+r.uniform(-.5, .5), y-3, z-7.5), 5.6, (0, -2.5, 0), SAIL[(0, 3, 5, 7, 0, 5, 1, 3)[(i+3*k) % 8]], (1, 0, 0))
    spar([(-158, 0, 30), (-80, -6, 78), (0, -8, 92), (80, -6, 78), (158, 0, 30)], [3, 4, 4.6, 4, 3]); [bind((x, -7+abs(x)*.02, 92-(abs(x)/80)**2*14), 5.6, (1, 0, -x*.004), n=5) for x in (-60, -20, 20, 60)]
    for s in (1, -1): slab('arm', [(s*132, 14), (s*172, 20), (s*172, 27), (s*132, 30)][::s], -8, 4, iv()); horn((s*160, -2, 16), 9, 22, (s*.12, 0, -1)); horn((s*163, 2, 28), 7, 17, (s*.5, .2, .8)); bind((s*150, -2, 22), 7.5, (1, 0, 0), n=5)
    [tree((x, -26+y, H_(x)-3), h, i, 0) for i, (x, y, h) in enumerate([(r.uniform(-62, 62), r.uniform(-6, 8), r.uniform(5, 8.4)) for _ in range(44)])]; return cam((50, -720, -60), (0, 0, 24), 58)
if __name__ == '__main__':
    out, *names = sys.argv[sys.argv.index('--')+1:]; views = [n for n in names if n in ('near', 'far')] or ['near', 'far']
    for n in [n for n in names if n not in views] or ('starling', 'albatross', 'weaver'):
        for v in views: globals()[n](v == 'near'); shoot(f'{out}/{n}-{v}.png', 1672, 941, transparent=True)
