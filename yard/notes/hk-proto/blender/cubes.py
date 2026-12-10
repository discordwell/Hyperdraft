"""The .cubes model format: parse, pose and mesh. Plain Python, no Blender.

A model is text, one statement per line, '#' starts a comment.
Axes: x forward (a figure faces +x, screen right), y up, z toward the viewer.
Units are voxels. A box is its low corner and its size.

  model miner                    name (optional)
  include palette                read palette.cubes from the same folder first
  colour coat #2b4a6a [glow 2]   a named colour; glow makes it give light
  vary 0.05                      per-voxel brightness jitter (0 = flat)
  part arm parent body pivot 3 17 0
  box  x y z  w h d  colour      add voxels to the current part (later boxes paint over)
  cut  x y z  w h d              remove voxels from the current part
  slab x y z  w h d  colour      one flat cuboid, not voxels (skies, big backdrops)
  light x y z colour power       a point light (scenes)
  mirror legL as legR            copy a part mirrored across z = 0
  key G grass dirt stone         terrain: char -> top colour, body colour(s) picked per block
  grid 12 at x y z depth 2       terrain rows follow, top row first, '|' prefixed
  |..GG..
  end
  use pickaxe [pose swing] at x y z [rot a b c] [scale s] [parent p]
  camera az 0 el 15 frame 1600 600 ppv 4 look x y z
  pose swing [from idle]
    arm rot 0 0 120 move 0 1 0   rotate about the part's pivot (degrees, x then y then z)
"""
from __future__ import annotations

import math
import os
import re
from dataclasses import dataclass, field

Vec = tuple[float, float, float]


class ModelError(Exception):
    pass


@dataclass
class Colour:
    rgb: tuple[float, float, float]  # sRGB 0..1
    glow: float = 0.0


@dataclass
class Grid:
    size: int
    origin: tuple[int, int, int]
    depth: int
    rows: list[str]  # top first


@dataclass
class Use:
    model: str
    pose: str | None
    at: Vec
    rot: Vec
    scale: float
    parent: str | None


@dataclass
class Part:
    name: str
    parent: str | None
    pivot: Vec
    vox: dict[tuple[int, int, int], str] = field(default_factory=dict)
    grids: list[Grid] = field(default_factory=list)
    slabs: list[tuple[int, int, int, int, int, int, str]] = field(default_factory=list)


@dataclass
class PoseEntry:
    rot: Vec = (0.0, 0.0, 0.0)
    move: Vec = (0.0, 0.0, 0.0)


@dataclass
class Camera:
    az: float = 30.0
    el: float = 15.0
    frame: tuple[int, int] | None = None
    ppv: float | None = None
    look: Vec | None = None


@dataclass
class Model:
    name: str
    colours: dict[str, Colour] = field(default_factory=dict)
    parts: dict[str, Part] = field(default_factory=dict)
    poses: dict[str, dict[str, PoseEntry]] = field(default_factory=dict)
    keys: dict[str, tuple[str, list[str]]] = field(default_factory=dict)  # char -> top, body choices
    uses: list[Use] = field(default_factory=list)
    vary: float = 0.04
    camera: Camera | None = None
    stand: list[str] = field(default_factory=list)  # parts whose lowest point meets the baseline
    lights: list[tuple[Vec, str, float]] = field(default_factory=list)
    lines: int = 0  # statement lines written by hand, includes excluded


HEX = re.compile(r"^#?([0-9a-fA-F]{6})$")
COMMENT = re.compile(r"(?:^|\s)#(?:\s|$)")  # '# text'; '#2f74bb' is a colour


def _nums(tokens: list[str], n: int, where: str) -> list[float]:
    if len(tokens) < n:
        raise ModelError(f"{where}: needs {n} numbers, got {len(tokens)}")
    try:
        return [float(t) for t in tokens[:n]]
    except ValueError as e:
        raise ModelError(f"{where}: {e}") from None


def _kv(tokens: list[str], where: str, keys: set[str]) -> dict[str, list[str]]:
    """Split 'rot 1 2 3 move 4 5 6 parent x' into keyword groups."""
    out: dict[str, list[str]] = {}
    key = None
    for t in tokens:
        if t in keys:
            key = t
            if key in out:
                raise ModelError(f"{where}: '{key}' given twice")
            out[key] = []
        elif key is None:
            raise ModelError(f"{where}: unexpected '{t}'")
        else:
            out[key].append(t)
    return out


def load(path: str, _seen: set[str] | None = None) -> Model:
    folder = os.path.dirname(path)
    name = os.path.splitext(os.path.basename(path))[0]
    model = Model(name=name)
    _parse_into(model, path, folder, _seen or set())
    _check(model, path)
    return model


def _parse_into(model: Model, path: str, folder: str, seen: set[str]) -> None:
    if path in seen:
        raise ModelError(f"{path}: included twice")
    seen.add(path)
    with open(path) as f:
        raw = f.read().splitlines()
    part: Part | None = None
    pose: dict[str, PoseEntry] | None = None
    grid: Grid | None = None
    for i, line in enumerate(raw, 1):
        where = f"{os.path.basename(path)}:{i}"
        text = COMMENT.split(line, 1)[0].rstrip() if not line.lstrip().startswith("|") else line.rstrip()
        if not text.strip():
            continue
        model.lines += 1
        if grid is not None:
            if text.strip() == "end":
                if part is None:
                    raise ModelError(f"{where}: grid outside a part")
                part.grids.append(grid)
                grid = None
            elif text.lstrip().startswith("|"):
                grid.rows.append(text.lstrip()[1:])
            else:
                raise ModelError(f"{where}: inside a grid, expected '|row' or 'end'")
            continue
        tok = text.split()
        head, args = tok[0], tok[1:]
        if pose is not None and head not in ("pose", "part", "box", "cut", "mirror", "use",
                                             "colour", "camera", "vary", "key", "grid", "model", "include", "stand",
                                             "slab", "light"):
            # a pose line: <part> rot a b c move x y z
            kv = _kv(args, where, {"rot", "move"})
            entry = PoseEntry(
                rot=tuple(_nums(kv["rot"], 3, where)) if "rot" in kv else (0.0, 0.0, 0.0),
                move=tuple(_nums(kv["move"], 3, where)) if "move" in kv else (0.0, 0.0, 0.0),
            )
            pose[head] = entry
            continue
        if head == "model":
            model.name = args[0]
        elif head == "include":
            _parse_into(model, os.path.join(folder, args[0] + ".cubes"), folder, seen)
        elif head == "colour":
            if len(args) < 2 or not HEX.match(args[1]):
                raise ModelError(f"{where}: colour <name> #rrggbb [glow n]")
            h = HEX.match(args[1]).group(1)
            glow = float(args[3]) if len(args) >= 4 and args[2] == "glow" else 0.0
            model.colours[args[0]] = Colour(tuple(int(h[k:k + 2], 16) / 255 for k in (0, 2, 4)), glow)
        elif head == "stand":
            model.stand = list(args)
        elif head == "vary":
            model.vary = _nums(args, 1, where)[0]
        elif head == "part":
            pose = None
            kv = _kv(args[1:], where, {"parent", "pivot"})
            if args[0] in model.parts:
                raise ModelError(f"{where}: part '{args[0]}' defined twice")
            parent = kv.get("parent", [None])[0]
            pivot = tuple(_nums(kv["pivot"], 3, where)) if "pivot" in kv else (0.0, 0.0, 0.0)
            part = Part(args[0], parent, pivot)
            model.parts[part.name] = part
        elif head in ("box", "cut"):
            if part is None:
                raise ModelError(f"{where}: '{head}' before any part")
            x, y, z, w, h, d = (int(v) for v in _nums(args, 6, where))
            if min(w, h, d) <= 0:
                raise ModelError(f"{where}: box size must be positive")
            if head == "box":
                if len(args) < 7:
                    raise ModelError(f"{where}: box needs a colour")
                col = args[6]
                for a in range(x, x + w):
                    for b in range(y, y + h):
                        for c in range(z, z + d):
                            part.vox[(a, b, c)] = col
            else:
                for a in range(x, x + w):
                    for b in range(y, y + h):
                        for c in range(z, z + d):
                            part.vox.pop((a, b, c), None)
        elif head == "slab":
            if part is None:
                raise ModelError(f"{where}: 'slab' before any part")
            x, y, z, w, h, d = (int(v) for v in _nums(args, 6, where))
            if len(args) < 7:
                raise ModelError(f"{where}: slab needs a colour")
            part.slabs.append((x, y, z, w, h, d, args[6]))
        elif head == "light":
            x, y, z = _nums(args, 3, where)
            if len(args) < 5:
                raise ModelError(f"{where}: light x y z colour power")
            model.lights.append(((x, y, z), args[3], float(args[4])))
        elif head == "mirror":
            if len(args) not in (3, 5) or args[1] != "as" or (len(args) == 5 and args[3] != "parent"):
                raise ModelError(f"{where}: mirror <part> as <new> [parent <part>]")
            src = model.parts.get(args[0])
            if src is None:
                raise ModelError(f"{where}: no part '{args[0]}'")
            if args[2] in model.parts:
                raise ModelError(f"{where}: part '{args[2]}' defined twice")
            px, py, pz = src.pivot
            part = Part(args[2], args[4] if len(args) == 5 else src.parent, (px, py, -pz))
            vox = _grid_voxels(src, model) if src.grids else {}
            vox.update(src.vox)
            part.vox = {(a, b, -c - 1): col for (a, b, c), col in vox.items()}
            part.slabs = [(x, y, -z - d, w, h, d, col) for x, y, z, w, h, d, col in src.slabs]
            model.parts[part.name] = part
        elif head == "key":
            if len(args) < 2 or len(args[0]) != 1:
                raise ModelError(f"{where}: key <char> <top colour> [body colour ...]")
            model.keys[args[0]] = (args[1], args[2:] or [args[1]])
        elif head == "grid":
            kv = _kv(args[1:], where, {"at", "depth"})
            size = int(args[0])
            at = tuple(int(v) for v in _nums(kv.get("at", []), 3, where))
            depth = int(kv.get("depth", ["1"])[0])
            grid = Grid(size, at, depth, [])
        elif head == "use":
            kv = _kv(args[1:], where, {"pose", "at", "rot", "scale", "parent"})
            model.uses.append(Use(
                model=args[0],
                pose=kv.get("pose", [None])[0],
                at=tuple(_nums(kv.get("at", ["0", "0", "0"]), 3, where)),
                rot=tuple(_nums(kv["rot"], 3, where)) if "rot" in kv else (0.0, 0.0, 0.0),
                scale=float(kv.get("scale", ["1"])[0]),
                parent=kv.get("parent", [None])[0],
            ))
        elif head == "camera":
            kv = _kv(args, where, {"az", "el", "frame", "ppv", "look"})
            cam = Camera()
            if "az" in kv:
                cam.az = float(kv["az"][0])
            if "el" in kv:
                cam.el = float(kv["el"][0])
            if "frame" in kv:
                cam.frame = (int(kv["frame"][0]), int(kv["frame"][1]))
            if "ppv" in kv:
                cam.ppv = float(kv["ppv"][0])
            if "look" in kv:
                cam.look = tuple(_nums(kv["look"], 3, where))
            model.camera = cam
        elif head == "pose":
            part = None
            kv = _kv(args[1:], where, {"from"})
            pose = {}
            if "from" in kv:
                base = model.poses.get(kv["from"][0])
                if base is None:
                    raise ModelError(f"{where}: pose '{kv['from'][0]}' not defined yet")
                pose.update(base)
            model.poses[args[0]] = pose
        else:
            raise ModelError(f"{where}: unknown statement '{head}'")
    if grid is not None:
        raise ModelError(f"{path}: grid not closed with 'end'")


def _check(model: Model, path: str) -> None:
    for p in model.parts.values():
        if p.parent is not None and p.parent not in model.parts:
            raise ModelError(f"{path}: part '{p.name}' has unknown parent '{p.parent}'")
        for col in set(p.vox.values()) | {sl[6] for sl in p.slabs}:
            if col not in model.colours:
                raise ModelError(f"{path}: part '{p.name}' uses unknown colour '{col}'")
        for g in p.grids:
            for row in g.rows:
                for ch in row:
                    if ch not in ". " and ch not in model.keys:
                        raise ModelError(f"{path}: grid char '{ch}' has no key")
    for top, bodies in model.keys.values():
        for col in [top, *bodies]:
            if col not in model.colours:
                raise ModelError(f"{path}: key uses unknown colour '{col}'")
    for _pos, col, _power in model.lights:
        if col not in model.colours:
            raise ModelError(f"{path}: light uses unknown colour '{col}'")
    for name in model.stand:
        if name not in model.parts:
            raise ModelError(f"{path}: stand names unknown part '{name}'")
    for pname, pose in model.poses.items():
        for part in pose:
            if part not in model.parts:
                raise ModelError(f"{path}: pose '{pname}' moves unknown part '{part}'")
    # parent cycles
    for p in model.parts.values():
        seen, cur = set(), p
        while cur.parent is not None:
            if cur.name in seen:
                raise ModelError(f"{path}: parent cycle at '{p.name}'")
            seen.add(cur.name)
            cur = model.parts[cur.parent]


# ---------------------------------------------------------------- maths (3x3 + translation, my frame)

def _rot(rx: float, ry: float, rz: float) -> list[list[float]]:
    """Rotate about x, then y, then z (degrees)."""
    def mx(a):
        c, s = math.cos(a), math.sin(a)
        return [[1, 0, 0], [0, c, -s], [0, s, c]]

    def my(a):
        c, s = math.cos(a), math.sin(a)
        return [[c, 0, s], [0, 1, 0], [-s, 0, c]]

    def mz(a):
        c, s = math.cos(a), math.sin(a)
        return [[c, -s, 0], [s, c, 0], [0, 0, 1]]

    r = math.radians
    return mm(mz(r(rz)), mm(my(r(ry)), mx(r(rx))))


def mm(a, b):
    return [[sum(a[i][k] * b[k][j] for k in range(3)) for j in range(3)] for i in range(3)]


def mv(a, v):
    return tuple(sum(a[i][k] * v[k] for k in range(3)) for i in range(3))


@dataclass
class Xf:
    """x -> R x + t"""
    R: list[list[float]]
    t: Vec

    @staticmethod
    def ident() -> "Xf":
        return Xf([[1, 0, 0], [0, 1, 0], [0, 0, 1]], (0.0, 0.0, 0.0))

    def __matmul__(self, o: "Xf") -> "Xf":
        t = mv(self.R, o.t)
        return Xf(mm(self.R, o.R), (t[0] + self.t[0], t[1] + self.t[1], t[2] + self.t[2]))

    def apply(self, v: Vec) -> Vec:
        p = mv(self.R, v)
        return (p[0] + self.t[0], p[1] + self.t[1], p[2] + self.t[2])


def _trans(v: Vec) -> Xf:
    return Xf([[1, 0, 0], [0, 1, 0], [0, 0, 1]], tuple(v))


def _scale(s: float) -> Xf:
    return Xf([[s, 0, 0], [0, s, 0], [0, 0, s]], (0.0, 0.0, 0.0))


# ---------------------------------------------------------------- meshing

FACES = {
    # direction: (normal, four corner offsets, counter-clockwise seen from outside)
    (1, 0, 0): [(1, 0, 0), (1, 1, 0), (1, 1, 1), (1, 0, 1)],
    (-1, 0, 0): [(0, 0, 0), (0, 0, 1), (0, 1, 1), (0, 1, 0)],
    (0, 1, 0): [(0, 1, 0), (0, 1, 1), (1, 1, 1), (1, 1, 0)],
    (0, -1, 0): [(0, 0, 0), (1, 0, 0), (1, 0, 1), (0, 0, 1)],
    (0, 0, 1): [(0, 0, 1), (1, 0, 1), (1, 1, 1), (0, 1, 1)],
    (0, 0, -1): [(0, 0, 0), (0, 1, 0), (1, 1, 0), (1, 0, 0)],
}


def _hash(*v: int) -> float:
    h = 2166136261
    for x in v:
        h = ((h ^ (x & 0xFFFFFFFF)) * 16777619) & 0xFFFFFFFF
    h ^= h >> 13
    h = (h * 0x5bd1e995) & 0xFFFFFFFF
    h ^= h >> 15
    return h / 0xFFFFFFFF


@dataclass
class MeshData:
    verts: list[Vec]
    faces: list[tuple[int, int, int, int]]
    face_rgb: list[tuple[float, float, float]]  # sRGB
    face_glow: list[float]
    face_ao: list[tuple[float, float, float, float]]  # per corner, 1 = open


def _grid_voxels(part: Part, model: Model) -> dict[tuple[int, int, int], str]:
    """Expand terrain grids into voxels; a block whose top is open gets its key's top colour as a cap."""
    blocks = []  # (x0, y0, z0, size, zlen, top, body)
    for g in part.grids:
        s = g.size
        nrows = len(g.rows)
        for r, row in enumerate(g.rows):
            for c, ch in enumerate(row):
                if ch in ". ":
                    continue
                top, bodies = model.keys[ch]
                x0, y0 = g.origin[0] + c * s, g.origin[1] + (nrows - 1 - r) * s
                body = bodies[int(_hash(x0, y0, g.origin[2], 3) * len(bodies)) % len(bodies)]
                blocks.append((x0, y0, g.origin[2], s, s * g.depth, top, body))
    out: dict[tuple[int, int, int], str] = {}
    for x0, y0, z0, s, zl, _top, body in blocks:
        for a in range(s):
            for b in range(s):
                for d in range(zl):
                    out[(x0 + a, y0 + b, z0 + d)] = body
    occupied = set(out) | set(part.vox)
    for x0, y0, z0, s, zl, top, body in blocks:
        if top == body:
            continue
        for a in range(s):
            for d in range(zl):
                if (x0 + a, y0 + s, z0 + d) in occupied:
                    continue
                cap = max(1, s // 4)
                for b in range(s - cap, s):
                    out[(x0 + a, y0 + b, z0 + d)] = top
    return out


def mesh_part(part: Part, model: Model) -> MeshData:
    vox = dict(part.vox)
    if part.grids:
        gv = _grid_voxels(part, model)
        gv.update(vox)
        vox = gv
    verts: list[Vec] = []
    index: dict[Vec, int] = {}
    faces, rgbs, glows, aos = [], [], [], []

    def vid(p: Vec) -> int:
        i = index.get(p)
        if i is None:
            i = index[p] = len(verts)
            verts.append(p)
        return i

    occupied = vox.keys()
    for (x, y, z), col in vox.items():
        c = model.colours[col]
        j = 1.0 + model.vary * (2 * _hash(x, y, z) - 1)
        rgb = tuple(min(1.0, ch * j) for ch in c.rgb)
        for n, corners in FACES.items():
            if (x + n[0], y + n[1], z + n[2]) in occupied:
                continue
            quad = tuple(vid((x + a, y + b, z + cc)) for a, b, cc in corners)
            faces.append(quad)
            rgbs.append(rgb)
            glows.append(c.glow)
            aos.append(tuple(_corner_ao((x, y, z), n, k, occupied) for k in corners))
    for x, y, z, w, h, d, col in part.slabs:
        c = model.colours[col]
        for corners in FACES.values():
            faces.append(tuple(vid((x + a * w, y + b * h, z + cc * d)) for a, b, cc in corners))
            rgbs.append(c.rgb)
            glows.append(c.glow)
            aos.append((1.0, 1.0, 1.0, 1.0))
    return MeshData(verts, faces, rgbs, glows, aos)


def _corner_ao(v, n, corner, occ) -> float:
    """Classic voxel ambient occlusion for one face corner (1 open .. 0.4 closed)."""
    # the two in-plane axes
    axes = [i for i in range(3) if n[i] == 0]
    base = (v[0] + n[0], v[1] + n[1], v[2] + n[2])
    s = []
    for ax in axes:
        step = 1 if corner[ax] == 1 else -1
        p = list(base)
        p[ax] += step
        s.append(tuple(p) in occ)
    p = list(base)
    for ax in axes:
        p[ax] += 1 if corner[ax] == 1 else -1
    diag = tuple(p) in occ
    if s[0] and s[1]:
        level = 3
    else:
        level = int(s[0]) + int(s[1]) + int(diag)
    return 1.0 - 0.2 * level


# ---------------------------------------------------------------- posing

@dataclass
class Placed:
    key: str              # cache key for the mesh: model/part
    model: Model
    part: Part
    xf: Xf                # rest-space voxel coords -> world (my frame)


def place(model: Model, pose: str | None, base: Xf, library: dict[str, Model], depth: int = 0) -> list[Placed]:
    if depth > 6:
        raise ModelError("use nesting too deep")
    if pose is not None and pose not in model.poses:
        raise ModelError(f"{model.name}: no pose '{pose}' (has {sorted(model.poses)})")
    entries = model.poses.get(pose, {}) if pose else {}
    world: dict[str, Xf] = {}

    def xf_of(name: str) -> Xf:
        if name in world:
            return world[name]
        p = model.parts[name]
        e = entries.get(name, PoseEntry())
        local = _trans(tuple(p.pivot[i] + e.move[i] for i in range(3))) @ Xf(_rot(*e.rot), (0, 0, 0)) @ _trans(tuple(-c for c in p.pivot))
        parent = xf_of(p.parent) if p.parent else base
        world[name] = parent @ local
        return world[name]

    out = [Placed(f"{model.name}/{n}", model, model.parts[n], xf_of(n)) for n in model.parts]
    for u in model.uses:
        sub = library.get(u.model)
        if sub is None:
            raise ModelError(f"{model.name}: uses unknown model '{u.model}'")
        anchor = xf_of(u.parent) if u.parent else base
        xf = anchor @ _trans(u.at) @ Xf(_rot(*u.rot), (0, 0, 0)) @ _scale(u.scale)
        out.extend(place(sub, u.pose, xf, library, depth + 1))
    return out


def load_library(folder: str) -> dict[str, Model]:
    lib = {}
    for fn in sorted(os.listdir(folder)):
        if fn.endswith(".cubes") and fn != "palette.cubes":
            m = load(os.path.join(folder, fn))
            lib[m.name] = m
    return lib
