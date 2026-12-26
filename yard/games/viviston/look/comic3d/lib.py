# Small kit for the comic's scenes: flat colours, tubes, lofts, and a render with lines. Used inside Blender.
import bpy, math, random
from mathutils import Vector, Matrix, Euler

def clear():
    bpy.ops.wm.read_factory_settings(use_empty=True)

MATS = {}
def mat(name, hexa):
    k = (name, hexa)
    if k in MATS: return MATS[k]
    m = bpy.data.materials.new(name)
    c = tuple(int(hexa[i:i+2], 16) / 255 for i in (1, 3, 5))
    lin = tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c)
    m.diffuse_color = (*lin, 1)
    m.use_nodes = True
    b = m.node_tree.nodes.get('Principled BSDF')
    if b: b.inputs['Base Color'].default_value = (*lin, 1); b.inputs['Roughness'].default_value = 1
    MATS[k] = m
    return m

def obj(name, verts, faces, m, smooth=False, parent=None, M=None):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in verts], [], faces); me.update()
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    me.materials.append(m)
    if smooth:
        for p in me.polygons: p.use_smooth = True
    if M is not None: o.matrix_world = M
    if parent is not None: o.parent = parent
    return o

def frame(d):
    d = Vector(d).normalized(); up = Vector((0, 0, 1)) if abs(d.z) < .95 else Vector((1, 0, 0))
    s = d.cross(up).normalized(); return d, s, s.cross(d).normalized()

def smoothline(pts, n=6):
    P = [Vector(p) for p in pts]
    if len(P) < 3: return P
    out = []
    for i in range(len(P) - 1):
        a, b, c, d = P[max(i-1, 0)], P[i], P[i+1], P[min(i+2, len(P)-1)]
        for k in range(n):
            t = k / n
            out.append(.5 * ((2*b) + (c-a)*t + (2*a-5*b+4*c-d)*t*t + (3*b-a-3*c+d)*t**3))
    return out + [P[-1]]

def tube(name, pts, r, m, seg=14, cap=True, smooth=True, flat=1.0, up=None, **k):
    """pts: list of points; r: number or list of radii; flat: the ratio of height to width of the section."""
    P = [Vector(p) for p in pts]; R = r if isinstance(r, (list, tuple)) else [r] * len(P)
    if len(R) != len(P): R = [R[min(int(i * (len(R)-1) / (len(P)-1)), len(R)-2)] * (1 - (i*(len(R)-1)/(len(P)-1)) % 1) + R[min(int(i * (len(R)-1) / (len(P)-1)) + 1, len(R)-1)] * ((i*(len(R)-1)/(len(P)-1)) % 1) for i in range(len(P))]
    V, F = [], []; s0 = None
    for i, p in enumerate(P):
        d = (P[min(i+1, len(P)-1)] - P[max(i-1, 0)]).normalized()
        if s0 is None:
            s = d.cross(Vector(up)).normalized() if up else frame(d)[1]
        else: s = (s0 - d * s0.dot(d)).normalized()
        s0 = s; u = s.cross(d)
        for j in range(seg):
            a = 2 * math.pi * j / seg
            V.append(p + s * math.cos(a) * R[i] + u * math.sin(a) * R[i] * flat)
    for i in range(len(P) - 1):
        for j in range(seg):
            a, b = i*seg+j, i*seg+(j+1) % seg
            F.append((a, b, b+seg, a+seg))
    if cap: F += [tuple(range(seg))[::-1], tuple(range((len(P)-1)*seg, len(P)*seg))]
    return obj(name, V, F, m, smooth, **k)

def box(name, c, s, m, rot=None, bevel=0, **k):
    x, y, z = (q / 2 for q in s)
    V = [Vector((a, b, d)) for a in (-x, x) for b in (-y, y) for d in (-z, z)]
    if rot is not None: V = [rot @ v for v in V]
    V = [v + Vector(c) for v in V]
    o = obj(name, V, [(0,1,3,2), (4,6,7,5), (0,4,5,1), (2,3,7,6), (0,2,6,4), (1,5,7,3)], m, **k)
    if bevel:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 3
    return o

def ball(name, c, r, m, seg=28, scale=(1, 1, 1), rot=None, **k):
    V, F = [], []; n = seg // 2
    for i in range(n + 1):
        t = math.pi * i / n
        for j in range(seg):
            a = 2*math.pi*j/seg; v = Vector((math.sin(t)*math.cos(a)*scale[0], math.sin(t)*math.sin(a)*scale[1], math.cos(t)*scale[2])) * r
            if rot is not None: v = rot @ v
            V.append(v + Vector(c))
    for i in range(n):
        for j in range(seg): F.append((i*seg+j, (i+1)*seg+j, (i+1)*seg+(j+1) % seg, i*seg+(j+1) % seg))
    return obj(name, V, F, m, True, **k)

def revolve(name, c, prof, m, axis=(0, 0, 1), seg=32, smooth=True, **k):
    """prof: list of (r, h) along the axis."""
    d, s, u = frame(axis); V, F = [], []
    for r, h in prof:
        for j in range(seg):
            a = 2*math.pi*j/seg; V.append(Vector(c) + d*h + s*math.cos(a)*r + u*math.sin(a)*r)
    for i in range(len(prof)-1):
        for j in range(seg): F.append((i*seg+j, i*seg+(j+1) % seg, (i+1)*seg+(j+1) % seg, (i+1)*seg+j))
    F += [tuple(range(seg))[::-1], tuple(range((len(prof)-1)*seg, len(prof)*seg))]
    return obj(name, V, F, m, smooth, **k)

def sect(x, w, top, bot, n=2.4, seg=40, nb=None):
    """a superellipse section across x: half width w, from bot to top; n squareness (nb below)."""
    zc, h = (top + bot) / 2, (top - bot) / 2; out = []
    for j in range(seg):
        a = 2*math.pi*j/seg; c, s = math.cos(a), math.sin(a); q = (nb or n) if s < 0 else n
        out.append(Vector((x, math.copysign(abs(c) ** (2/q), c) * w, zc + math.copysign(abs(s) ** (2/q), s) * h)))
    return out

def loft(name, rings, m, smooth=True, **k):
    seg = len(rings[0]); V = [v for r in rings for v in r]; F = []
    for i in range(len(rings)-1):
        for j in range(seg): F.append((i*seg+j, (i+1)*seg+j, (i+1)*seg+(j+1) % seg, i*seg+(j+1) % seg))
    F += [tuple(range(seg)), tuple(range((len(rings)-1)*seg, len(rings)*seg))[::-1]]
    return obj(name, V, F, m, smooth, **k)

def lerpk(keys, x):
    """keys: list of (x, v...) sorted by x; a smooth in-between."""
    if x <= keys[0][0]: return keys[0][1:]
    for a, b in zip(keys, keys[1:]):
        if x <= b[0]:
            t = (x - a[0]) / (b[0] - a[0]); return tuple(p + (q-p)*t for p, q in zip(a[1:], b[1:]))
    return keys[-1][1:]

def hermite(keys, x):
    """the same through a Catmull-Rom, so that an outline has no corners."""
    n = len(keys)
    if x <= keys[0][0]: return keys[0][1:]
    if x >= keys[-1][0]: return keys[-1][1:]
    i = next(i for i in range(n-1) if x <= keys[i+1][0])
    a, b, c, d = keys[max(i-1, 0)], keys[i], keys[i+1], keys[min(i+2, n-1)]; h = c[0]-b[0]; t = (x-b[0])/h; out = []
    for k in range(1, len(b)):
        m0 = (c[k]-a[k])/(c[0]-a[0]) if c[0] != a[0] else 0; m1 = (d[k]-b[k])/(d[0]-b[0]) if d[0] != b[0] else 0
        if (c[k]-b[k])*(b[k]-a[k]) <= 0: m0 = 0
        if (d[k]-c[k])*(c[k]-b[k]) <= 0: m1 = 0
        out.append((2*t**3-3*t*t+1)*b[k] + (t**3-2*t*t+t)*h*m0 + (-2*t**3+3*t*t)*c[k] + (t**3-t*t)*h*m1)
    return tuple(out)

def cut(o, cutter):
    b = o.modifiers.new('cut', 'BOOLEAN'); b.object = cutter; b.operation = 'DIFFERENCE'; b.solver = 'EXACT'
    cutter.hide_render = True; cutter.hide_viewport = False; cutter.display_type = 'WIRE'
    return b

def apply(o):
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data = me

def join(objs, parent):
    for o in objs: o.parent = parent

def empty(name='e'):
    e = bpy.data.objects.new(name, None); bpy.context.scene.collection.objects.link(e); return e

def camera(at, to, lens=50, roll=0, ortho=None, shift=(0, 0)):
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); bpy.context.scene.collection.objects.link(o)
    o.location = at; q = (Vector(to) - Vector(at)).to_track_quat('-Z', 'Y'); o.rotation_euler = (q.to_matrix() @ Matrix.Rotation(math.radians(roll), 3, 'Z')).to_euler()
    c.lens = lens; c.clip_end = 100000; c.clip_start = .1; c.shift_x, c.shift_y = shift
    if ortho: c.type = 'ORTHO'; c.ortho_scale = ortho
    bpy.context.scene.camera = o; return o

ROT = math.radians(-35)
def render(path, w, h, sun=(-.5, -.6, .7), sky='#dfe7d8', cavity=True, shadow=True, transparent=False):
    s = bpy.context.scene; s.render.engine = 'BLENDER_WORKBENCH'; sh = s.display.shading
    sh.light = 'STUDIO'; sh.use_world_space_lighting = True; sh.studiolight_rotate_z = ROT; sh.color_type = 'MATERIAL'; sh.show_object_outline = True; sh.object_outline_color = (.05, .05, .09)
    sh.show_cavity = cavity; sh.cavity_type = 'BOTH'; sh.cavity_ridge_factor = .6; sh.cavity_valley_factor = 1.6; sh.curvature_ridge_factor = .6; sh.curvature_valley_factor = 1.2
    sh.show_shadows = shadow; sh.shadow_intensity = .45; s.display.light_direction = Vector(sun).normalized(); s.display.shadow_focus = .2
    sh.show_specular_highlight = False
    s.display.render_aa = '16'
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = w, h, 100
    s.render.film_transparent = transparent; s.view_settings.view_transform = 'Standard'
    if s.world is None: s.world = bpy.data.worlds.new('w')
    c = tuple(int(sky[i:i+2], 16)/255 for i in (1, 3, 5)); s.world.color = tuple(x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4 for x in c)
    s.render.image_settings.file_format = 'PNG'; s.render.filepath = str(path); bpy.ops.render.render(write_still=True)
