# The two crossings between the acts in clay: a whole sky, she small in it, and what lies before her. HER=<folder with ship_d.py and mesh/> blender -b -P crossing.py -- OUTDIR cordon siege
# Every ship is built once, by its own function in this folder, and then stood where it is wanted in the picture: `put` takes places in dots of the page, 1500 x 811.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *; import numpy as np, act1, act2, act3, bitaxi
W, H = 1500, 811; LENS = 28; F = LENS/36*W; BANK = {}


def bake(name, build):
    """what `build` makes, as bare numbers: points, faces and colour, so that it can be stood in the picture many times"""
    if name in BANK: return BANK[name]
    clear(); MATS.clear(); build(); bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); out = []
    for o in [o for o in bpy.context.scene.collection.objects if o.type == 'MESH' and not o.hide_render]:
        me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); n = len(me.vertices); v = np.empty(n*3); me.vertices.foreach_get('co', v); M = np.array(o.matrix_world); v = v.reshape(-1, 3) @ M[:3, :3].T+M[:3, 3]; p = len(me.polygons)
        if not p: continue
        s, t, m, sm = (np.empty(p, q) for q in (np.int32, np.int32, np.int32, bool)); L = np.empty(len(me.loops), np.int32); me.polygons.foreach_get('loop_start', s); me.polygons.foreach_get('loop_total', t); me.polygons.foreach_get('material_index', m); me.polygons.foreach_get('use_smooth', sm); me.loops.foreach_get('vertex_index', L)
        for k in np.unique(m):
            g = m == k; at = np.concatenate([np.arange(a, a+b) for a, b in zip(s[g], t[g])]); used, idx = np.unique(L[at], return_inverse=True); mt = me.materials[min(k, len(me.materials)-1)]; out.append((v[used], idx.astype(np.int32), t[g], sm[g], tuple(mt.diffuse_color)[:3]))
    lo = np.min([q[0].min(0) for q in out], 0); hi = np.max([q[0].max(0) for q in out], 0); BANK[name] = out, (lo+hi)/2, hi-lo; print('baked', name, len(out), [round(x) for x in hi-lo]); return BANK[name]


def eye(pitch): clear(); MATS.clear(); c = camera((0, 0, 0), (0, math.cos(math.radians(pitch)), math.sin(math.radians(pitch))), LENS); s = bpy.context.scene; s.render.resolution_x, s.render.resolution_y = W, H; bpy.context.view_layer.update(); return c
def at(cam, x, y, d): return cam.matrix_world @ Vector(((x-W/2)/F*d, -(y-H/2)/F*d, -d))


def stand(name, P, k, yaw=0, tip=0, roll=0, haze=0., air='#dfe6d2'):
    """one of the bank at this place in the world, so many times as large; `haze`: how much air is before it"""
    parts, c, size = BANK[name]; R = np.array(Matrix.Rotation(math.radians(yaw), 3, 'Z') @ Matrix.Rotation(math.radians(-tip), 3, 'Y') @ Matrix.Rotation(math.radians(roll), 3, 'X'))*k; A = np.array([int(air[i:i+2], 16)/255 for i in (1, 3, 5)])
    for v, idx, t, sm, col in parts:
        q = (v-c) @ R.T+np.array(P); me = bpy.data.meshes.new(name); me.vertices.add(len(q)); me.vertices.foreach_set('co', q.astype(np.float32).ravel()); me.loops.add(len(idx)); me.loops.foreach_set('vertex_index', idx); me.polygons.add(len(t)); me.polygons.foreach_set('loop_start', np.concatenate([[0], np.cumsum(t)[:-1]]).astype(np.int32)); me.polygons.foreach_set('use_smooth', sm); me.update(calc_edges=True)
        w = np.array([v*12.92 if v <= .0031308 else 1.055*v**(1/2.4)-.055 for v in col])*(1-haze)+A*haze; hx = '#%02x%02x%02x' % tuple(int(255*max(0, min(1, z))) for z in w); me.materials.append(mat('c'+hx, hx)); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)


def put(cam, name, x, y, wide, d, yaw=0, tip=0, roll=0, **k): stand(name, at(cam, x, y, d), wide/F*d/BANK[name][2][0], yaw, tip, roll, **k); return at(cam, x, y, d)


def rope(A, B, sag, r, colour='#a5613f', bells=0, n=14):
    """from one to the next, hanging a little, with their small bells on it"""
    P = [A.lerp(B, i/n)+Vector((0, 0, -sag*4*(i/n)*(1-i/n))) for i in range(n+1)]; tube('rope', P, r, mat('rope'+colour, colour), 6)
    for i in range(1, bells+1): p = P[round(i*n/(bells+1))]; tube('cord', [p, p+Vector((0, 0, -r*7))], r*.5, mat('rope'+colour, colour), 5); ball('bell', tuple(p+Vector((0, 0, -r*11))), r*4.2, mat('bone', '#efe2c4'), 10, (1, 1, 1.35))


def grove(seed=1):
    """one of the wooded ones: a woven bowl with a wood in it, two sails like fins, and round bells under it"""
    r = random.Random(seed); bitaxi.nest(Vector((0, 0, 0)), 15, seed=seed)
    for i in range(9): a = r.uniform(0, 6.28); q = 10*math.sqrt(r.random()); bitaxi.tree(Vector((math.cos(a)*q, math.sin(a)*q, 4)), r.uniform(8, 13), seed=seed*10+i)
    for x, h, c in ((-13, 34, '#7d93a8'), (12, 25, '#d9b45a')): bitaxi.feather(Vector((x, 0, 3)), Vector((x-14, 0, h)), 9, (4, 0, 0), c)
    for x in (-8, -2, 5): bitaxi.pod(Vector((x, -3, -9)), 1.7)


def hers():
    """she herself, shut, as look has built her"""
    sys.path.insert(0, os.environ['HER']); import ship_d; ship_d.ship(doors='shut', asleep=True, arms=('fold2',))      # and one of her arms asleep on her deck


def city(): sys.path.insert(0, os.path.dirname(HERE)); import viviston; viviston.build()


def cordon(out):
    """out of the lilac into the green: a line from edge to edge, birds and woods with ropes between them and Melk in their pay, and the Heron over all of it. Nobody has seen her."""
    for n, f in (('her', hers), ('heron', lambda: bitaxi.heron_a(True)), ('swift', bitaxi.swift_a), ('peregrine', bitaxi.peregrine_a), ('shrike', bitaxi.shrike_a), ('magpie', bitaxi.magpie_a), ('eider', bitaxi.eider_a), ('lapwing', bitaxi.lapwing_a), ('grove1', lambda: grove(1)), ('grove2', lambda: grove(2)), ('anvil', act2.anvil_a), ('strongarm', act2.strongarm_a), ('tug', act2.sawline_a), ('khan', act2.khan_a), ('grinder', act1.flayer_a)): bake(n, f)
    cam = eye(-9); AIR = '#dfe6c6'
    # The Heron wades through the line as through shallow water: one foot is closed round the rope, the other lifted.
    k = 424/F*862/BANK['heron'][2][0]; mid = put(cam, 'heron', 806, 292, 424, 862, 180, haze=.26, air=AIR); c = BANK['heron'][1]; foot = mid+Vector((-(-9-c[0]), -(-6-c[1]), -89.4-c[2]))*k
    # the line: name, x, y, how wide, how far, which way it looks
    LINE = [('grove1', 30, 392, 190, 520, 20), ('anvil', 172, 452, 124, 560, 200), ('eider', 296, 380, 170, 600, 160), ('grove2', 440, 424, 128, 680, -15), ('tug', 544, 474, 92, 720, 195), ('shrike', 632, 420, 118, 760, 170), ('grove1', 742, 446, 92, 840, 30), ('strongarm', 962, 486, 84, 880, 190),
            ('magpie', 924, 424, 92, 940, 175), ('grove2', 1016, 440, 74, 1020, 10), ('khan', 1092, 440, 62, 1080, 200), ('peregrine', 1164, 424, 86, 1140, 165), ('grove1', 1250, 432, 58, 1240, 25), ('grinder', 1318, 436, 48, 1300, 190), ('lapwing', 1372, 420, 46, 1360, 170), ('grove2', 1440, 426, 46, 1460, 0), ('swift', 1492, 418, 34, 1520, 150)]
    P = [(n, put(cam, n, x, y, w, d, yaw, haze=min(.45, (d-480)/2400), air=AIR), w/F*d) for n, x, y, w, d, yaw in LINE]; own = [q for q in P if q[0] not in ('anvil', 'tug', 'strongarm', 'khan', 'grinder')]
    for (_, a, wa), (_, b, wb) in zip(own, own[1:]): D = (b-a).length; a_, b_ = a+Vector((0, 0, wa*.02)), b+Vector((0, 0, wb*.02)); [rope(p_, q_, (q_-p_).length*g, D*.0042, bells=n_) for p_, q_, g, n_ in (((a_, foot, .03, 1), (foot, b_, .05, 3)) if a.x < foot.x < b.x else ((a_, b_, .10, 4),))]; rope(a+Vector((0, 0, -wa*.10)), b+Vector((0, 0, -wb*.10)), D*.13, D*.0034)
    for x, y, w, d in ((1120, 372, 20, 2600), (1240, 366, 16, 2800), (560, 356, 24, 2600), (420, 330, 20, 2800), (250, 300, 26, 2600)): put(cam, 'grove1', x, y, w, d, 10, haze=.8, air=AIR)
    put(cam, 'her', 300, 604, 178, 190, 42, 4); shoot(f'{out}/cordon.png', 2200, 1190)


def siege(out):
    """the white ones in rows, each exactly behind and beside and over the next, a sky full of them; one gap, and through that, small and far off, the city"""
    for n, f in (('her', hers), ('frame', act3.eclipse_a), ('cube', act3.conclave_a), ('wall', act3.barrier_a), ('hole', act3.successor_a), ('city', city)): bake(n, f)
    cam = eye(-7); a = math.radians(38); U = Vector((math.cos(a), math.sin(a), 0)); N = Vector((-math.sin(a), math.cos(a), 0)); Z = Vector((0, 0, 1)); O = at(cam, 30, 388, 600); ROWS = ['wall', 'cube', 'hole', 'wall']; step, high = 96, 63
    seen = lambda p: (lambda q: q.x*W)(world_to_camera_view(bpy.context.scene, cam, p)); GAP = (556, 668)                 # the one gap: whoever stood between these two places of the page is not there, however far behind
    for k in range(5):
        for j, n in enumerate(ROWS):
            for i in range(-3, 34):
                p = O+U*step*i+Z*(high*(j-1.5)-5*k)+N*190*k; x = seen(p); d = (cam.matrix_world.inverted() @ p).z
                if d > -300 or x < -90 or x > W+60 or GAP[0]-26 < x < GAP[1]+26: continue
                stand(n, p, (56 if n != 'cube' else 36)/BANK[n][2][0], 180+38, haze=min(.66, max(0, (-d-560)/3400)), air='#d5e4e0')
    put(cam, 'city', 612, 402, 104, 5200, haze=.18, air='#e6d3cf'); put(cam, 'her', 296, 646, 160, 190, 52, 6); shoot(f'{out}/siege.png', 2200, 1190)


if __name__ == '__main__':
    out, *names = sys.argv[sys.argv.index('--')+1:]
    for n in names or ('cordon', 'siege'): globals()[n](out)
