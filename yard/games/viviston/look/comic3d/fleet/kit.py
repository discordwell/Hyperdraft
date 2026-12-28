# What the enemy's ships are put together of: iron, engines and other people's plates (Melk), long bent spars (Bitaxi), white blocks (Court). Used inside Blender; every ship is built with its bow to +x.
import sys, os; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.dirname(HERE))
from lib import *
from bpy_extras.object_utils import world_to_camera_view
IRON, DARK, STEEL, CAST = '#77706a', '#4a4547', '#b3aea2', '#7d7672'
PAINT = ['#a8553c', '#8a8f78', '#c9b58a', '#5f7f8a', '#b98a4a', '#d6cbb2', '#56705e', '#c78f7a']
WHITE, SHADE, LINE = '#eeece2', '#c9ccc8', '#5a6470'
IVORY, CORD = '#efe3c6', '#a8553c'
def iron(): return mat('iron', IRON)
def dark(): return mat('dark', DARK)
def steel(): return mat('steel', STEEL)
def rot(ax, a): return Matrix.Rotation(a, 3, ax)
def named(*names): return [o for o in bpy.context.scene.collection.objects if o.name.split('.')[0] in names]
def fix(o):
    import bmesh; b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(o.data); b.free()
def slab(name, line, y0, y1, m, axis='y', **k):
    """a flat outline (x, z) drawn out from y0 to y1; axis 'z': the outline is (x, y) and it goes up"""
    n = len(line); P = lambda q, h: (q[0], h, q[1]) if axis == 'y' else (q[0], q[1], h)
    V = [P(q, y0) for q in line]+[P(q, y1) for q in line]; F = [tuple(range(n)), tuple(range(n, 2*n))[::-1]]+[(i, i+n, (i+1) % n+n, (i+1) % n) for i in range(n)]
    o = obj(name, V, F, m, **k); fix(o); return o
def bev(o, w, n=2): b = o.modifiers.new('b', 'BEVEL'); b.width = w; b.segments = n; b.limit_method = 'ANGLE'; return o
def beam(name, keys, m, n=2.6, seg=28, steps=60, smooth=True):
    """a hull along x through (x, half width, top, bottom)"""
    x0, x1 = keys[0][0], keys[-1][0]; R = []
    for i in range(steps+1): x = x0+(x1-x0)*i/steps; w, t, b = hermite(keys, x); R.append(sect(x, max(w, .02), t, b, n, seg))
    o = loft(name, R, m, smooth); fix(o); return o
def bell(c, r, L, axis=(-1, 0, 0), m=None):
    """a cold engine, cast in one piece: its middle where it leaves the hull, how wide, how long"""
    c = Vector(c); d = Vector(axis).normalized(); m = m or mat('eng', CAST)
    o = revolve('eng', c, [(.55*r, -.35*L), (.82*r, -.1*L), (.95*r, .25*L), (1.0*r, .55*L), (.86*r, .68*L), (.92*r, .8*L), (1.08*r, L), (.98*r, L), (.78*r, .72*L), (.7*r, .5*L)], m, d, 26, False); o['fire'] = [*(c+d*L), 1.0*r]
    revolve('flange', c, [(.95*r, .56*L), (1.07*r, .56*L), (1.07*r, .64*L), (.9*r, .64*L)], dark(), d, 26, False); revolve('hole', c, [(.75*r, .70*L), (.74*r, .71*L)], mat('hole', '#2b2830'), d, 26, False)
def patch(on, n, size, seed=1, colours=PAINT, where=None, thick=.5, turn=.25):
    """odd plates bolted on to what is there: n of them, size (from, to)"""
    r = random.Random(seed); bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); T = []
    for o in on:
        e = o.evaluated_get(dg); me = e.to_mesh(); M = o.matrix_world
        for p in me.polygons:
            v = [M @ me.vertices[i].co for i in p.vertices]
            for i in range(1, len(v)-1):
                a = (v[i]-v[0]).cross(v[i+1]-v[0])
                if a.length > 1e-6: T.append((a.length/2, v[0].copy(), v[i].copy(), v[i+1].copy(), a.normalized()))
        e.to_mesh_clear()
    W = [t[0] for t in T]; k = tries = 0
    while k < n and tries < n*60:
        tries += 1; _, a, b, c, nn = r.choices(T, W)[0]; u, v = r.random(), r.random()
        if u+v > 1: u, v = 1-u, 1-v
        p = a+(b-a)*u+(c-a)*v
        if where and not where(p, nn): continue
        x = Vector((1, 0, 0)); x = x-nn*x.dot(nn); x = x.normalized() if x.length > .2 else frame(nn)[1]; y = nn.cross(x); q = Matrix((x, y, nn)).transposed() @ rot('Z', r.uniform(-turn, turn))
        w, h = r.uniform(*size)*1.35, r.uniform(*size)*.85; c = r.choice(colours); s = r.uniform(.0, .25)
        L = [(-w/2, -h/2), (w/2, -h/2*(1-s)), (w/2*(1-s), h/2), (-w/2, h/2*(1-s*.5))]; V = [p+q @ Vector((i, j, e)) for e in (-.1, thick*r.uniform(.7, 1.6)) for i, j in L]
        o = obj('plate', V, [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], mat('p'+c, c)); fix(o); k += 1
def chain(P, one, m=None):
    Q = smoothline(P, 24) if len(P) > 2 else [Vector(P[0]).lerp(Vector(P[1]), i/60) for i in range(61)]; L = [0]
    for a, b in zip(Q, Q[1:]): L.append(L[-1]+(b-a).length)
    k = max(2, round(L[-1]/(one*1.25))); at = lambda s: next(Q[i]+(Q[i+1]-Q[i])*((s-L[i])/max(1e-9, L[i+1]-L[i])) for i in range(len(L)-1) if L[i+1] >= s-1e-6)
    for i in range(k):
        a, b = at(L[-1]*i/k), at(L[-1]*(i+1)/k); d, s, u = frame(b-a); w = s if i % 2 else u; c = (a+b)/2
        tube('link', [c+d*math.cos(t)*one*.66+w*math.sin(t)*one*.36 for t in [2*math.pi*j/12 for j in range(13)]], one*.17, m or dark(), 7, cap=False)
def teeth(P, Q, n, high, wide, m, out=(0, 0, -1), lean=.35):
    """a row of n teeth from P to Q, standing out that way"""
    P, Q, out = Vector(P), Vector(Q), Vector(out).normalized(); d = (Q-P)/n; s = d.normalized().cross(out)*wide/2
    for i in range(n):
        a, b = P+d*i, P+d*(i+1); t = a+d*(.5+lean)+out*high; o = obj('tooth', [a-s, a+s, b+s, b-s, t-s*.25, t+s*.25], [(0, 1, 2, 3), (0, 4, 5, 1), (1, 5, 2), (2, 5, 4, 3), (3, 4, 0)], m); fix(o)
def crate(c, s=(6, 2.4, 2.5), colour='#c8452f', q=None):
    q = q or Matrix.Identity(3); m = mat('box'+colour, colour); d = mat('boxd'+colour, '#%02x%02x%02x' % tuple(int(int(colour[i:i+2], 16)*.72) for i in (1, 3, 5))); c = Vector(c); box('crate', c, s, m, q)
    for i in range(9):
        for e in (-1, 1): box('rib', c+q @ Vector(((i-4)*s[0]/9.6, e*s[1]*.5, 0)), (s[0]*.035, s[1]*.05, s[2]*.86), d, q)
        box('rib', c+q @ Vector(((i-4)*s[0]/9.6, 0, s[2]*.5)), (s[0]*.035, s[1]*.86, s[2]*.05), d, q)
def view(yaw=24, tip=-8, roll=0, up=10, far=2.6, w=1500, h=900, fill=.94):
    """the way every ship is seen, a little from the front and from above, its bow to the left and lying level: turns all there is and finds the camera so that it just fits"""
    s = bpy.context.scene; bpy.context.view_layer.update(); O = [o for o in s.collection.objects if o.type == 'MESH' and not o.hide_render and o.parent is None]
    R = Matrix.Rotation(math.radians(180+yaw), 4, 'Z') @ Matrix.Rotation(math.radians(tip), 4, 'X')
    for o in O: o.matrix_world = R @ o.matrix_world
    bpy.context.view_layer.update(); V = [o.matrix_world @ v.co for o in O for v in o.data.vertices]; lo = Vector([min(v[i] for v in V) for i in range(3)]); hi = Vector([max(v[i] for v in V) for i in range(3)]); c = (lo+hi)/2; L = (hi-lo).length
    a = math.radians(up); cam = camera(c+Vector((0, -math.cos(a), math.sin(a)))*L*far, c, 50, roll=roll); s.render.resolution_x, s.render.resolution_y = w, h; bpy.context.view_layer.update()
    for _ in range(3):
        P = [world_to_camera_view(s, cam, v) for v in V]; x0, x1, y0, y1 = min(p.x for p in P), max(p.x for p in P), min(p.y for p in P), max(p.y for p in P); k = fill/max(x1-x0, y1-y0); cam.data.shift_x += ((x0+x1)/2-.5); cam.data.shift_y += ((y0+y1)/2-.5)*h/w
        cam.data.lens *= k; cam.data.shift_x *= k; cam.data.shift_y *= k; bpy.context.view_layer.update()
    return cam
SUN = (-.4, -.6, .7)
def shoot(path, w, h, light=(-.45, -.62, .72), dim=.46, **k):
    """the render of lib.py with a light of our own: plain day from the upper left before us; what looks up or to the left is bright, what looks down is dark"""
    import numpy as np; s = bpy.context.scene; bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); l = Vector(light).normalized(); l = np.array(l)
    for o in [o for o in s.collection.objects if o.type == 'MESH' and not o.hide_render]:
        if o.modifiers: me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data = me
        me = o.data; m = me.materials[0]; n = np.empty(len(me.loops)*3, np.float32); me.corner_normals.foreach_get('vector', n); n = n.reshape(-1, 3) @ np.array(o.matrix_world.to_3x3().inverted_safe()); n /= np.linalg.norm(n, axis=1, keepdims=True)+1e-9
        n = np.tile(np.array([0, -1., 0]), (len(n), 1)) if o.get('flat') else n; t = np.clip(n @ l*.62+.55, 0, 1); t = dim+(1.06-dim)*t; c = np.array(m.diffuse_color)[None, :3]; a = me.color_attributes.get('lit') or me.color_attributes.new('lit', 'FLOAT_COLOR', 'CORNER'); q = np.ones((len(t), 4), np.float32); q[:, :3] = np.clip(c*(t[:, None]**2.0), 0, 1); a.data.foreach_set('color', q.ravel()); me.color_attributes.active_color = a
    sh = s.display.shading; r0 = bpy.ops.render.render
    s.render.engine = 'BLENDER_WORKBENCH'; sh.light = 'FLAT'; sh.color_type = 'VERTEX'; sh.show_object_outline = True; sh.object_outline_color = (.05, .05, .09); sh.show_cavity = True; sh.cavity_type = 'BOTH'; sh.cavity_ridge_factor = .5; sh.cavity_valley_factor = 1.6; sh.curvature_ridge_factor = .6; sh.curvature_valley_factor = 1.2
    sh.show_shadows = True; sh.shadow_intensity = .3; s.display.light_direction = Vector(light).normalized(); s.display.shadow_focus = .1; sh.show_specular_highlight = False; s.display.render_aa = '16'
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = w, h, 100; s.render.film_transparent = True; s.view_settings.view_transform = 'Standard'; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; s.render.filepath = str(path); r0(write_still=True)
def bowed(name, keys, m, n=2.8, seg=28, steps=70, smooth=True):
    """a hull whose middle line is bent: (x, z, half width, half height) from stern to bow"""
    K = [(i, *k) for i, k in enumerate(keys)]; P = [hermite(K, i*(len(K)-1)/steps) for i in range(steps+1)]; R = []
    for i, (x, z, w, h) in enumerate(P):
        a, b = P[max(i-1, 0)], P[min(i+1, steps)]; d = Vector((b[0]-a[0], 0, b[1]-a[1])).normalized(); u = Vector((-d.z, 0, d.x)); c = Vector((x, 0, z))
        R.append([c+Vector((0, q.y, 0))+u*q.z for q in sect(0, max(w, .03), max(h, .03), -max(h, .03), n, seg)])
    o = loft(name, R, m, smooth); fix(o); return o
def part(name, before):
    """all that has been built since `before` (a set of names) is this part of the ship: it moves by itself in the game and is painted by itself"""
    for o in bpy.context.scene.collection.objects:
        if o.name not in before: o['part'] = name
def said(stem, w, h):
    """where the open end of every engine lies in the picture, and how high it is: stem.json"""
    import json; s = bpy.context.scene; bpy.context.view_layer.update(); cam = s.camera; F = []; at = lambda v: (lambda p: (p.x*w, (1-p.y)*h))(world_to_camera_view(s, cam, v))
    for o in s.collection.objects:
        if 'fire' in o: *c, r = o['fire']; p = at(o.matrix_world @ Vector(c)); q = at(o.matrix_world @ (Vector(c)+Vector((0, 0, r)))); F.append([round(p[0], 1), round(p[1], 1), round(2*math.dist(p, q), 1)])
    json.dump({'size': [w, h], 'fires': F}, open(stem+'.json', 'w'))
def there(): return {o.name for o in bpy.context.scene.collection.objects}
def shoot_parts(stem, w, h, **k):
    """the whole ship, and each of its parts alone in the same place of the same picture"""
    said(stem, w, h); shoot(f'{stem}.png', w, h, **k); O = [o for o in bpy.context.scene.collection.objects if o.type == 'MESH']; names = sorted({o.get('part', 'hull') for o in O})
    if len(names) > 1:
        for n in names:
            for o in O: o.hide_render = o.get('part', 'hull') != n
            shoot(f'{stem}-{n}.png', w, h, **k)
        for o in O: o.hide_render = False
def upright(name, keys, m, n=3.2, seg=36, steps=40, smooth=True):
    """a hull that stands on end: (z, middle x, half length, half width)"""
    z0, z1 = keys[0][0], keys[-1][0]; R = []
    for i in range(steps+1): z = z0+(z1-z0)*i/steps; c, a, b = hermite(keys, z); R.append([Vector((c+q.y, q.z, z)) for q in sect(0, max(a, .03), max(b, .03), -max(b, .03), n, seg)])
    o = loft(name, R, m, smooth); fix(o); return o
def barrel(P, Q, r, m=None, rings=5):
    """an engine from outside, long: a casing with cooling rings and two pipes along it"""
    P, Q = Vector(P), Vector(Q); d = Q-P; L = d.length; revolve('barrel', P, [(r*.8, 0), (r, .04*L), (r, .97*L), (r*.8, L)], m or mat('eng', CAST), d, 22)
    for i in range(rings): t = (.12+.76*i/(rings-1))*L; revolve('ring', P, [(r, t-.5), (r*1.13, t-.4), (r*1.13, t+.4), (r, t+.5)], dark(), d, 22, False)
def saw(c, r, n, normal=(0, -1, 0), thick=.7, m=None, hub=True, broken=()):
    """a round saw blade with hooked teeth, its middle at c"""
    c = Vector(c); d, s, u = frame(normal); V = []; m = m or steel()
    for h in (-thick/2, thick/2):
        for i in range(n*2): a = i*math.pi/n+(.16*math.pi/n*2 if i % 2 else 0); q = r*(.84 if i//2 in broken else 1) if i % 2 else r*(1-1.7/n-.02); V.append(c+d*h+(s*math.cos(a)+u*math.sin(a))*q)
    o = obj('saw', V, [tuple(range(n*2)), tuple(range(n*2, n*4))[::-1]]+[(i, (i+1) % (2*n), (i+1) % (2*n)+2*n, i+2*n) for i in range(2*n)], m); fix(o)
    if hub: revolve('hub', c-d*(thick*.5+r*.13), [(.12*r, 0), (.17*r, .04*r), (.17*r, .26*r+thick), (.12*r, .3*r+thick)], dark(), d, 16, False); revolve('disc', c-d*(thick*.5+.03*r), [(.42*r, 0), (.42*r, .06*r+thick)], iron(), d, 24, False)
    return o
def arm(P, Q, a, b, m, flat=1., **k):
    """a square beam from P to Q, so thick here and there"""
    P, Q = Vector(P), Vector(Q); d, s, u = frame(Q-P); V = [P+s*x*a*flat+u*z*a for x, z in ((-1, -1), (1, -1), (1, 1), (-1, 1))]+[Q+s*x*b*flat+u*z*b for x, z in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    o = obj('arm', V, [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], m, **k); fix(o); return o
def strakes(keys, rows=9, long=(9, 17), colours=('#6b2326',), seed=1, n=2.8, lift=(.12, .5), gap=.16, ends=(.05, .95), v0=0., v1=2*math.pi):
    """plates that follow a bent hull (`bowed`): rows of them along it, each a little prouder or deeper than the next, every joint clean"""
    r = random.Random(seed); K = [(i, *k) for i, k in enumerate(keys)]; N = len(K)-1
    def at(t, v, up):
        x, z, w, h = hermite(K, t*N); a, b = hermite(K, max(0, t*N-.02)), hermite(K, min(N, t*N+.02)); d = Vector((b[0]-a[0], 0, b[1]-a[1])).normalized(); u = Vector((-d.z, 0, d.x)); c, s = math.cos(v), math.sin(v); return Vector((x, math.copysign(abs(c)**(2/n), c)*(w+up), z))+u*math.copysign(abs(s)**(2/n), s)*(h+up)
    L = [0]; Q = [at(i/200, math.pi/2, 0) for i in range(201)]
    for a, b in zip(Q, Q[1:]): L.append(L[-1]+(b-a).length)
    t_of = lambda s: next((i+(s-L[i])/max(1e-9, L[i+1]-L[i]))/200 for i in range(200) if L[i+1] >= s-1e-6)
    for j in range(rows):
        a0, a1 = v0+(v1-v0)*j/rows, v0+(v1-v0)*(j+1)/rows; s = L[-1]*ends[0]+r.uniform(0, 3)
        while s < L[-1]*ends[1]-4:
            e = min(s+r.uniform(*long), L[-1]*ends[1]); up = r.uniform(*lift); c = r.choice(colours); g = gap/12; V = []
            for i in range(9):
                t = t_of(s+gap+(e-s-2*gap)*i/8)
                for k in range(5): v = a0+g+(a1-a0-2*g)*k/4; V += [at(t, v, -.1), at(t, v, up)]
            q = lambda i, k, o: (i*5+k)*2+o; F = [(q(i, k, 1), q(i, k+1, 1), q(i+1, k+1, 1), q(i+1, k, 1)) for i in range(8) for k in range(4)]+[(q(i, k, 0), q(i+1, k, 0), q(i+1, k, 1), q(i, k, 1)) for i in range(8) for k in (0, 4)]+[(q(i, k, 0), q(i, k, 1), q(i, k+1, 1), q(i, k+1, 0)) for i in (0, 8) for k in range(4)]
            o = obj('strake', V, F, mat('p'+c, c)); fix(o); s = e
