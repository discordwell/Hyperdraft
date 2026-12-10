"""Render every shot in shots.txt with Blender, headless.

  Blender -b --factory-startup --python render.py -- [--only a,b] [--out DIR] [--no-sheet]

Models are .cubes files in models/. Each shot is one picture: a figure in a
pose, framed at a fixed scale (pixels per voxel) and stood on the baseline, or
a scene with its own camera. Pictures are RGBA PNGs; a sidecar .json gives the
scale and the pixel where the figure's foot point (0, 0, 0) landed.
"""
import json
import math
import os
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

import bpy  # noqa: E402
from mathutils import Matrix, Vector  # noqa: E402

import cubes  # noqa: E402

ARGS = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []


def arg(name, default=None):
    return ARGS[ARGS.index(name) + 1] if name in ARGS else default


OUT = arg("--out", os.path.join(HERE, "pictures"))
ONLY = set(arg("--only", "").split(",")) - {""}

# my frame (x forward, y up, z toward viewer) -> Blender (X, -Z.., Z up)
C = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))
C3 = C.to_3x3()

KEYLINE = (0.035, 0.05, 0.085)  # dark navy, not black


def srgb_to_lin(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def hexrgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))


# ---------------------------------------------------------------- shots

def read_shots(path):
    shots, ppv = [], 9.0
    with open(path) as f:
        for i, line in enumerate(f, 1):
            t = line.split("#", 1)[0].split()
            if not t:
                continue
            if t[0] == "ppv":
                ppv = float(t[1])
                continue
            shot = {"name": t[0], "model": t[1], "pose": None, "ppv": ppv}
            rest = t[2:]
            if rest and rest[0] not in ("ppv",):
                shot["pose"] = rest.pop(0)
            if rest[:1] == ["ppv"]:
                shot["ppv"] = float(rest[1])
            shots.append(shot)
    return shots


# ---------------------------------------------------------------- scene

def setup_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    if arg("--engine", "eevee") == "cycles":  # CPU path tracing: no GPU needed, slower
        sc.render.engine = "CYCLES"
        sc.cycles.device = "CPU"
        sc.cycles.samples = 48
        sc.cycles.use_denoising = True
    else:
        sc.render.engine = "BLENDER_EEVEE"
        sc.eevee.taa_render_samples = 32
        sc.eevee.use_shadows = True
    sc.render.film_transparent = True
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGBA"
    sc.render.image_settings.color_depth = "8"
    sc.render.resolution_percentage = 100
    sc.render.filter_size = 1.2
    sc.view_settings.view_transform = "Standard"
    sc.view_settings.look = "None"
    sc.display_settings.display_device = "sRGB"

    world = bpy.data.worlds.new("night")
    world.use_nodes = True
    bg = world.node_tree.nodes["Background"]
    bg.inputs[0].default_value = (*[srgb_to_lin(c) for c in hexrgb("#2a4058")], 1)
    bg.inputs[1].default_value = 0.9
    sc.world = world

    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
    cam.data.type = "ORTHO"
    cam.data.clip_start = 0.1
    cam.data.clip_end = 5000
    sc.collection.objects.link(cam)
    sc.camera = cam

    # Freestyle keyline: outer contour heavy, inner creases light.
    sc.render.use_freestyle = True
    sc.render.line_thickness_mode = "ABSOLUTE"
    sc.render.line_thickness = 1.0
    fs = bpy.context.view_layer.freestyle_settings
    fs.crease_angle = math.radians(120)
    for ls in list(fs.linesets):
        fs.linesets.remove(ls)
    outer = fs.linesets.new("outer")
    outer.select_by_visibility = True
    outer.visibility = "VISIBLE"
    outer.select_by_edge_types = True
    outer.select_silhouette = True
    outer.select_border = True
    outer.select_crease = False
    outer.select_external_contour = True
    outer.linestyle = bpy.data.linestyles.new("outer")
    outer.linestyle.color = KEYLINE
    outer.linestyle.caps = "SQUARE"
    outer.linestyle.chaining = "PLAIN"
    inner = fs.linesets.new("inner")
    inner.select_by_visibility = True
    inner.visibility = "VISIBLE"
    inner.select_by_edge_types = True
    inner.select_silhouette = False
    inner.select_border = False
    inner.select_crease = True
    inner.linestyle = bpy.data.linestyles.new("inner")
    inner.linestyle.color = KEYLINE
    inner.linestyle.alpha = 0.35
    inner.linestyle.caps = "SQUARE"
    return sc


def material():
    m = bpy.data.materials.new("cubes")
    m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    col = nt.nodes.new("ShaderNodeAttribute")
    col.attribute_name = "col"
    ao = nt.nodes.new("ShaderNodeAttribute")
    ao.attribute_name = "ao"
    glow = nt.nodes.new("ShaderNodeAttribute")
    glow.attribute_name = "glow"
    mul = nt.nodes.new("ShaderNodeMix")
    mul.data_type = "RGBA"
    mul.blend_type = "MULTIPLY"
    mul.inputs["Factor"].default_value = 1.0
    nt.links.new(col.outputs["Color"], mul.inputs[6])
    nt.links.new(ao.outputs["Color"], mul.inputs[7])
    dif = nt.nodes.new("ShaderNodeBsdfDiffuse")
    nt.links.new(mul.outputs[2], dif.inputs["Color"])
    em = nt.nodes.new("ShaderNodeEmission")
    nt.links.new(col.outputs["Color"], em.inputs["Color"])
    nt.links.new(glow.outputs["Fac"], em.inputs["Strength"])
    add = nt.nodes.new("ShaderNodeAddShader")
    nt.links.new(dif.outputs[0], add.inputs[0])
    nt.links.new(em.outputs[0], add.inputs[1])
    nt.links.new(add.outputs[0], out.inputs["Surface"])
    return m


LIGHTS = [
    # name, direction the light comes FROM in camera space (x right, y up, z toward viewer), colour, strength, shadow
    ("key", (0.35, 0.8, 0.75), "#d8e6ff", 3.2, True),
    ("fill", (-0.8, 0.15, 0.6), "#6fa6b4", 1.1, False),
    ("warm", (-0.95, 0.4, -0.55), "#ffc47e", 2.2, False),
]


def setup_lights(sc):
    objs = []
    for name, _, colour, strength, shadow in LIGHTS:
        li = bpy.data.lights.new(name, "SUN")
        li.color = tuple(srgb_to_lin(c) for c in hexrgb(colour))
        li.energy = strength
        li.use_shadow = shadow
        li.angle = math.radians(4)
        ob = bpy.data.objects.new(name, li)
        sc.collection.objects.link(ob)
        objs.append(ob)
    return objs


def camera_axes(az, el):
    """Right, up, back vectors in my frame for a camera at azimuth az (from +z toward +x) and elevation el."""
    a, e = math.radians(az), math.radians(el)
    back = Vector((math.sin(a) * math.cos(e), math.sin(e), math.cos(a) * math.cos(e)))
    right = Vector((0, 1, 0)).cross(back).normalized()
    up = back.cross(right).normalized()
    return right, up, back


def aim_lights(lights, axes):
    right, up, back = axes
    for ob, (_, d, *_rest) in zip(lights, LIGHTS):
        src = (right * d[0] + up * d[1] + back * d[2]).normalized()
        travel = C3 @ (-src)
        ob.rotation_mode = "QUATERNION"
        ob.rotation_quaternion = travel.to_track_quat("-Z", "Y")


# ---------------------------------------------------------------- meshes

_mesh_cache = {}


def bmesh_for(placed, mat):
    key = placed.key
    if key in _mesh_cache:
        return _mesh_cache[key]
    md = cubes.mesh_part(placed.part, placed.model)
    me = bpy.data.meshes.new(key)
    me.from_pydata(md.verts, [], md.faces)
    me.materials.append(mat)
    col = me.attributes.new("col", "FLOAT_COLOR", "FACE")
    flat = []
    for r, g, b in md.face_rgb:
        flat += (srgb_to_lin(r), srgb_to_lin(g), srgb_to_lin(b), 1.0)
    col.data.foreach_set("color", flat)
    glow = me.attributes.new("glow", "FLOAT", "FACE")
    glow.data.foreach_set("value", md.face_glow)
    ao = me.attributes.new("ao", "FLOAT_COLOR", "CORNER")
    aflat = []
    for quad in md.face_ao:
        for v in quad:
            aflat += (v, v, v, 1.0)
    ao.data.foreach_set("color", aflat)
    me.update()
    _mesh_cache[key] = (me, md)
    return me, md


def xf_matrix(xf):
    R, t = xf.R, xf.t
    return Matrix((
        (R[0][0], R[0][1], R[0][2], t[0]),
        (R[1][0], R[1][1], R[1][2], t[1]),
        (R[2][0], R[2][1], R[2][2], t[2]),
        (0, 0, 0, 1),
    ))


# ---------------------------------------------------------------- one shot

def render_shot(sc, lights, mat, lib, shot):
    t0 = time.time()
    for ob in list(sc.collection.objects):
        if ob.type == "MESH" or ob.name.startswith("scene-light"):
            bpy.data.objects.remove(ob)
    model = lib[shot["model"]]
    placed = cubes.place(model, shot["pose"], cubes.Xf.ident(), lib)
    mats = []
    world_pts = []
    stand_ys = []
    for p in placed:
        me, md = bmesh_for(p, mat)
        M = xf_matrix(p.xf)
        mats.append((p, me, md, M))
        for v in md.verts:
            w = M @ Vector(v)
            world_pts.append(w)
            if p.model is model and p.part.name in model.stand:
                stand_ys.append(w.y)
    if not world_pts:
        raise cubes.ModelError(f"{shot['name']}: nothing to draw")

    cam_spec = model.camera
    is_scene = cam_spec is not None and cam_spec.frame is not None
    lift = 0.0 if is_scene else -min(stand_ys or [p.y for p in world_pts])  # stand on the baseline
    L = Matrix.Translation((0, lift, 0))
    for p, me, _md, M in mats:
        ob = bpy.data.objects.new(p.key, me)
        ob.matrix_world = C @ L @ M
        sc.collection.objects.link(ob)

    for i, (pos, col, power) in enumerate(model.lights):
        li = bpy.data.lights.new(f"scene-light{i}", "POINT")
        li.color = tuple(srgb_to_lin(c) for c in model.colours[col].rgb)
        li.energy = power
        li.shadow_soft_size = 2.0
        li.use_shadow = False  # a lamp's light sits inside its own glowing block
        ob = bpy.data.objects.new(f"scene-light{i}", li)
        ob.location = C3 @ Vector(pos)
        sc.collection.objects.link(ob)

    az = cam_spec.az if cam_spec else 36.0
    el = cam_spec.el if cam_spec else 12.0
    right, up, back = camera_axes(az, el)
    aim_lights(lights, (right, up, back))
    pts = [L @ p for p in world_pts]
    xs = [p.dot(right) for p in pts]
    ys = [p.dot(up) for p in pts]
    ds = [p.dot(back) for p in pts]
    if is_scene:
        W, H = cam_spec.frame
        ppv = cam_spec.ppv
        look = Vector(cam_spec.look)
        cx, cy = look.dot(right), look.dot(up)
    else:
        ppv = shot["ppv"]
        margin = 6 / ppv  # 6 px of air around the figure
        x0, x1 = min(xs) - margin, max(xs) + margin
        y0, y1 = min(ys) - margin, max(ys) + margin
        W, H = math.ceil((x1 - x0) * ppv), math.ceil((y1 - y0) * ppv)
        cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    sc.render.resolution_x, sc.render.resolution_y = W, H
    cam = sc.camera
    cam.data.ortho_scale = max(W, H) / ppv
    centre = right * cx + up * cy
    dist = max(ds) + 50
    pos = centre + back * dist
    rot = Matrix((
        tuple(C3 @ right), tuple(C3 @ up), tuple(C3 @ back),
    )).transposed()
    cam.matrix_world = Matrix.Translation(C3 @ pos) @ rot.to_4x4()
    cam.data.clip_end = dist + 2000

    # keyline weight follows scale so a figure's line is the same at every size
    sc.render.line_thickness = 1.0
    fs = bpy.context.view_layer.freestyle_settings
    fs.linesets["outer"].linestyle.thickness = max(1.6, min(3.2, 0.36 * ppv))
    fs.linesets["inner"].linestyle.thickness = max(0.8, min(1.5, 0.12 * ppv))

    os.makedirs(OUT, exist_ok=True)
    path = os.path.join(OUT, shot["name"] + ".png")
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)
    # where the foot point (0,0,0) after the lift lands, in pixels from the top-left
    foot = Vector((0, lift, 0))
    fx = (foot.dot(right) - cx) * ppv + W / 2
    fy = H / 2 - (foot.dot(up) - cy) * ppv
    meta = {"ppv": ppv, "size": [W, H], "foot": [round(fx, 1), round(fy, 1)],
            "seconds": round(time.time() - t0, 2), "faces": sum(len(md.faces) for _p, _me, md, _M in mats)}
    with open(os.path.join(OUT, shot["name"] + ".json"), "w") as f:
        json.dump(meta, f)
    print(f"[shot] {shot['name']:<14} {W}x{H}  {meta['seconds']:.2f}s  faces={meta['faces']}")
    return meta


def main():
    t0 = time.time()
    lib = cubes.load_library(os.path.join(HERE, "models"))
    shots = read_shots(os.path.join(HERE, "shots.txt"))
    if ONLY:
        shots = [s for s in shots if s["name"] in ONLY]
    sc = setup_scene()
    mat = material()
    lights = setup_lights(sc)
    for shot in shots:
        render_shot(sc, lights, mat, lib, shot)
    print(f"[done] {len(shots)} pictures in {time.time() - t0:.1f}s")
    if "--no-sheet" not in ARGS and not ONLY:
        import sheet
        sheet.build(OUT, os.path.join(HERE, "sheet.png"), shots)


main()
