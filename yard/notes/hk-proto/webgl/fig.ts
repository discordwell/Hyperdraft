// The model format: a figure or scene written by hand as text (models/*.cubes), parsed and built into voxels per part.
// Pure: text in, voxel data out; render.ts hands it to the page.
//
// Coordinates are voxels: +x is the way the figure faces, y up, +z toward the viewer (the figure's right side); the
// origin is on the ground under the figure. `#` starts a comment.
//
//   figure <name> | scene <name>
//   facing <deg>                      figure: turned this far toward the viewer (default 30)
//   frame <w> <h> | look <x y z> | zoom <px per voxel>     scene: picture size, centre, scale
//   sky <top> <bottom> [stars] | lamp <x y z> <colour> <radius>   scene: sky behind, the one warm point light
//   part <name> [on <parent>] [at <x y z>] [unit N] [grain N] [jitter J] [hidden]
//     box <x y z> <w h d> <colour>    min corner from the pivot, then size
//     ball <cx cy cz> <r> <colour>    line <x1 y1 z1> <x2 y2 z2> <r> <colour>
//     paint <shape...> <colour>       recolour voxels already there      cut <shape...>   remove voxels
//     like <part> [mirror]            copy a finished part (mirrored across z)
//   pose <name> [from <pose>]
//     <part|root> <swing> [<twist> [<spread>]] [@ <dx dy dz>]   degrees; swing is about z (counter-clockwise as seen)
//     show <parts...> | hide <parts...>
//
// `at` is the pivot in the parent's voxels. `unit N` counts the part's numbers in N-voxel blocks and draws a seam
// each block; `grain N` draws the seams alone. A figure needs a pose called idle. Every error names file and line.

export type Vec3 = [number, number, number];

export interface Colour {
  rgb: Vec3; // 0..1 sRGB
  glow: boolean; // drawn unlit (lamps, ore, eyes)
}

type Shape =
  | { kind: "box"; min: Vec3; size: Vec3 }
  | { kind: "ball"; c: Vec3; r: number }
  | { kind: "line"; a: Vec3; b: Vec3; r: number };

type Op =
  | { mode: "add" | "paint"; shape: Shape; colour: string; line: number }
  | { mode: "cut"; shape: Shape; line: number }
  | { mode: "like"; part: string; mirror: boolean; line: number };

interface PartSpec {
  name: string;
  parent: string | null;
  at: Vec3;
  unit: number;
  grain: number;
  jitter: number;
  hidden: boolean;
  ops: Op[];
}

export interface Joint {
  rot: Vec3; // swing (about z), twist (about y), spread (about x), degrees
  move: Vec3;
}

interface PoseSpec {
  name: string;
  joints: Map<string, Joint>;
  show: Set<string>;
  hide: Set<string>;
}

export interface View {
  frame: [number, number] | null; // scene output size in px
  look: Vec3; // scene point at frame centre
  zoom: number; // scene px per voxel
  sky: { top: Vec3; bottom: Vec3; stars: number } | null;
  lamp: { at: Vec3; rgb: Vec3; radius: number } | null; // a warm point light (scenes)
}

export interface BuiltPart {
  name: string;
  parent: string | null;
  at: Vec3;
  grain: number;
  hidden: boolean;
  count: number;
  // base64 of a Float32Array, 13 per voxel: x y z, r g b, glow, ao for faces +x -x +y -y +z -z (4 corners x 2 bits)
  data: string;
}

export interface BuiltPose {
  joints: Record<string, [number, number, number, number, number, number]>;
  visible: Record<string, boolean>;
}

export interface Built {
  name: string;
  kind: "figure" | "scene";
  facing: number;
  view: View;
  parts: BuiltPart[];
  poses: Record<string, BuiltPose>;
  poseOrder: string[];
  lines: number; // lines of model text that say something (no blanks, no comments)
  warnings: string[];
}

export class ModelError extends Error {}

const fail = (file: string, line: number, msg: string): never => {
  throw new ModelError(`${file}:${line}: ${msg}`);
};

function hex(s: string): Vec3 | null {
  const m = /^#([0-9a-fA-F]{6})$/.exec(s);
  if (!m) return null;
  const n = parseInt(m[1]!, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

/** palette file: `name #rrggbb [glow]` per line. */
export function parsePalette(text: string, file = "palette"): Map<string, Colour> {
  const out = new Map<string, Colour>();
  text.split("\n").forEach((raw, i) => {
    const t = raw.replace(/#(?![0-9a-fA-F]{6}\b).*$/, "").trim();
    if (!t) return;
    const [name, value, flag] = t.split(/\s+/);
    const rgb = value ? hex(value) : null;
    if (!name || !rgb) fail(file, i + 1, `expected "name #rrggbb [glow]", got "${t}"`);
    if (flag !== undefined && flag !== "glow") fail(file, i + 1, `unknown flag "${flag}"`);
    if (out.has(name!)) fail(file, i + 1, `colour "${name}" defined twice`);
    out.set(name!, { rgb: rgb!, glow: flag === "glow" });
  });
  return out;
}

const SHAPE_ARGS = { box: 6, ball: 4, line: 7 } as const;

function parseShape(words: string[], file: string, line: number): { shape: Shape; rest: string[] } {
  const kind = words[0] as keyof typeof SHAPE_ARGS;
  const n = SHAPE_ARGS[kind];
  if (n === undefined) return fail(file, line, `unknown shape "${words[0]}" (box, ball, line)`);
  const nums = words.slice(1, 1 + n).map(Number);
  if (nums.length < n || nums.some((v) => !Number.isFinite(v))) fail(file, line, `${kind} takes ${n} numbers`);
  const v = (i: number): Vec3 => [nums[i]!, nums[i + 1]!, nums[i + 2]!];
  const rest = words.slice(1 + n);
  if (kind === "box") {
    const size = v(3);
    if (size.some((s) => s <= 0)) fail(file, line, "box sizes are above 0");
    return { shape: { kind, min: v(0), size }, rest };
  }
  if (kind === "ball") return { shape: { kind, c: v(0), r: nums[3]! }, rest };
  return { shape: { kind, a: v(0), b: v(3), r: nums[6]! }, rest };
}

function scaleShape(s: Shape, u: number, file: string, line: number): Shape {
  const m = (v: Vec3): Vec3 => [v[0] * u, v[1] * u, v[2] * u];
  if (s.kind === "box") {
    const out = { kind: s.kind, min: m(s.min), size: m(s.size) };
    if ([...out.min, ...out.size].some((x) => !Number.isInteger(x))) fail(file, line, u === 1 ? "box numbers are whole numbers" : `box lands between voxels at unit ${u}`);
    return out;
  }
  if (s.kind === "ball") return { kind: s.kind, c: m(s.c), r: s.r * u };
  return { kind: s.kind, a: m(s.a), b: m(s.b), r: s.r * u };
}

/** Voxels (integer cells) a shape covers. A cell is the unit cube [i,i+1); it is inside when its centre is. */
function* cells(s: Shape): Generator<Vec3> {
  if (s.kind === "box") {
    const [x, y, z] = s.min;
    const [w, h, d] = s.size;
    for (let i = x; i < x + w; i++) for (let j = y; j < y + h; j++) for (let k = z; k < z + d; k++) yield [i, j, k];
    return;
  }
  const lo = s.kind === "ball" ? s.c.map((c) => c - s.r) : s.a.map((a, i) => Math.min(a, s.b[i]!) - s.r);
  const hi = s.kind === "ball" ? s.c.map((c) => c + s.r) : s.a.map((a, i) => Math.max(a, s.b[i]!) + s.r);
  for (let i = Math.floor(lo[0]!); i <= Math.ceil(hi[0]!); i++)
    for (let j = Math.floor(lo[1]!); j <= Math.ceil(hi[1]!); j++)
      for (let k = Math.floor(lo[2]!); k <= Math.ceil(hi[2]!); k++) {
        const p: Vec3 = [i + 0.5, j + 0.5, k + 0.5];
        if (s.kind === "ball") {
          if (dist2(p, s.c) <= s.r * s.r) yield [i, j, k];
        } else if (segDist2(p, s.a, s.b) <= s.r * s.r) yield [i, j, k];
      }
}

const dist2 = (a: Vec3, b: Vec3) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;

function segDist2(p: Vec3, a: Vec3, b: Vec3): number {
  const ab: Vec3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const len2 = ab[0] ** 2 + ab[1] ** 2 + ab[2] ** 2;
  const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((p[0] - a[0]) * ab[0] + (p[1] - a[1]) * ab[1] + (p[2] - a[2]) * ab[2]) / len2));
  return dist2(p, [a[0] + ab[0] * t, a[1] + ab[1] * t, a[2] + ab[2] * t]);
}

const num3 = (ws: string[], file: string, line: number, what: string): Vec3 => {
  const v = ws.slice(0, 3).map(Number);
  if (v.length < 3 || v.some((x) => !Number.isFinite(x))) fail(file, line, `${what} takes 3 numbers`);
  return [v[0]!, v[1]!, v[2]!];
};

export function parseModel(text: string, palette: Map<string, Colour>, file = "model"): Built {
  let name = "";
  let kind: "figure" | "scene" = "figure";
  let facing = 30;
  const view: View = { frame: null, look: [0, 0, 0], zoom: 8, sky: null, lamp: null };
  const parts: PartSpec[] = [];
  const poses: PoseSpec[] = [];
  let part: PartSpec | null = null;
  let pose: PoseSpec | null = null;
  let lines = 0;
  const colour = (c: string | undefined, line: number): string => {
    if (!c) return fail(file, line, "missing colour");
    if (!palette.has(c)) fail(file, line, `unknown colour "${c}"`);
    return c;
  };
  const findPart = (n: string, line: number): PartSpec =>
    parts.find((p) => p.name === n) ?? fail(file, line, `no part "${n}" above this line`);

  text.split("\n").forEach((raw, i) => {
    const line = i + 1;
    const t = raw.replace(/#.*$/, "").trim();
    if (!t) return;
    lines++;
    const w = t.split(/\s+/);
    const head = w[0]!;
    if (head === "figure" || head === "scene") {
      kind = head;
      name = w[1] ?? fail(file, line, `${head} needs a name`);
      return;
    }
    if (head === "facing") return void (facing = Number(w[1]));
    if (head === "frame") return void (view.frame = [Number(w[1]), Number(w[2])]);
    if (head === "look") return void (view.look = num3(w.slice(1), file, line, "look"));
    if (head === "zoom") return void (view.zoom = Number(w[1]));
    if (head === "sky") {
      const top = palette.get(colour(w[1], line))!.rgb;
      const bottom = palette.get(colour(w[2], line))!.rgb;
      return void (view.sky = { top, bottom, stars: Number(w[3] ?? 0) });
    }
    if (head === "lamp") {
      const at = num3(w.slice(1), file, line, "lamp");
      return void (view.lamp = { at, rgb: palette.get(colour(w[4], line))!.rgb, radius: Number(w[5] ?? 40) });
    }
    if (head === "part") {
      pose = null;
      const n = w[1] ?? fail(file, line, "part needs a name");
      if (n === "root") fail(file, line, `"root" is the figure itself; name the part something else`);
      if (parts.some((p) => p.name === n)) fail(file, line, `part "${n}" defined twice`);
      let parent: string | null = null;
      let at: Vec3 = [0, 0, 0];
      let unit = 1;
      let grain = 0;
      let jitter = 0.035;
      let hidden = false;
      for (let k = 2; k < w.length; k++) {
        if (w[k] === "on") parent = findPart(w[++k] ?? "", line).name;
        else if (w[k] === "at") (at = num3(w.slice(k + 1), file, line, "at")), (k += 3);
        else if (w[k] === "grain") grain = Number(w[++k]);
        else if (w[k] === "unit") unit = Number(w[++k]);
        else if (w[k] === "jitter") jitter = Number(w[++k]);
        else if (w[k] === "hidden") hidden = true;
        else fail(file, line, `unknown word "${w[k]}" on a part line (on, at, unit, grain, jitter, hidden)`);
      }
      if (!(unit >= 1) || !Number.isInteger(unit)) fail(file, line, "unit is a whole number from 1");
      part = { name: n, parent, at, unit, grain: grain || unit, jitter, hidden, ops: [] };
      parts.push(part);
      return;
    }
    if (head === "pose") {
      part = null;
      const n = w[1] ?? fail(file, line, "pose needs a name");
      if (poses.some((p) => p.name === n)) fail(file, line, `pose "${n}" defined twice`);
      pose = { name: n, joints: new Map(), show: new Set(), hide: new Set() };
      if (w[2] === "from") {
        const base = poses.find((p) => p.name === w[3]) ?? fail(file, line, `no pose "${w[3]}" above this line`);
        for (const [k, v] of base.joints) pose.joints.set(k, { rot: [...v.rot], move: [...v.move] });
        base.show.forEach((s) => pose!.show.add(s));
        base.hide.forEach((s) => pose!.hide.add(s));
      } else if (w.length > 2) fail(file, line, `expected "pose <name> [from <pose>]"`);
      poses.push(pose);
      return;
    }
    if (pose) {
      if (head === "show" || head === "hide") {
        for (const n of w.slice(1)) {
          findPart(n, line);
          (head === "show" ? pose.show : pose.hide).add(n);
          (head === "show" ? pose.hide : pose.show).delete(n);
        }
        return;
      }
      // <part|root> swing [twist [spread]] [@ dx dy dz]
      if (head !== "root") findPart(head, line);
      const at = w.indexOf("@");
      const rotWords = (at < 0 ? w.slice(1) : w.slice(1, at)).map(Number);
      if (rotWords.length > 3 || rotWords.some((x) => !Number.isFinite(x))) fail(file, line, "a pose line is: part swing [twist [spread]] [@ dx dy dz]");
      const prev = pose.joints.get(head);
      const rot: Vec3 = [rotWords[0] ?? 0, rotWords[1] ?? 0, rotWords[2] ?? 0];
      const move: Vec3 = at < 0 ? (prev?.move ?? [0, 0, 0]) : num3(w.slice(at + 1), file, line, "@");
      pose.joints.set(head, { rot: rotWords.length ? rot : (prev?.rot ?? rot), move });
      return;
    }
    if (!part) return fail(file, line, `"${head}" outside a part or pose`);
    if (head === "like") {
      const src = findPart(w[1] ?? "", line);
      if (src === part) fail(file, line, "a part cannot be like itself");
      const extra = w.slice(2);
      if (extra.length > 1 || (extra[0] !== undefined && extra[0] !== "mirror")) fail(file, line, `expected "like <part> [mirror]"`);
      part.ops.push({ mode: "like", part: src.name, mirror: extra[0] === "mirror", line });
      return;
    }
    const mode = head === "paint" || head === "cut" ? head : "add";
    const parsed = parseShape(mode === "add" ? w : w.slice(1), file, line);
    const shape = scaleShape(parsed.shape, part.unit, file, line);
    const rest = parsed.rest;
    if (mode === "cut") {
      if (rest.length) fail(file, line, "cut takes no colour");
      part.ops.push({ mode, shape, line });
    } else {
      if (rest.length !== 1) fail(file, line, `${mode === "add" ? w[0] : "paint"} ends with one colour`);
      part.ops.push({ mode, shape, colour: colour(rest[0], line), line });
    }
  });

  if (!name) fail(file, 1, "the file needs a `figure <name>` or `scene <name>` line");
  if (parts.length === 0) fail(file, 1, "no parts");
  if (kind === "figure" && !poses.some((p) => p.name === "idle")) fail(file, 1, "a figure needs a pose called idle");
  if (poses.length === 0) poses.push({ name: "still", joints: new Map(), show: new Set(), hide: new Set() });

  // Build each part's voxels in order, so `like` sees a finished part.
  const names = [...palette.keys()];
  const index = new Map(names.map((n, i) => [n, i + 1]));
  const grids = new Map<string, Grid>();
  for (const p of parts) {
    const lo: Vec3 = [Infinity, Infinity, Infinity];
    const hi: Vec3 = [-Infinity, -Infinity, -Infinity];
    const grow = (l: Vec3, h: Vec3) => l.forEach((v, i) => ((lo[i] = Math.min(lo[i]!, v)), (hi[i] = Math.max(hi[i]!, h[i]!))));
    for (const op of p.ops) {
      if (op.mode === "add") grow(...shapeBounds(op.shape));
      if (op.mode === "like") {
        const src = grids.get(op.part)!;
        const sh: Vec3 = [src.lo[0] + src.n[0], src.lo[1] + src.n[1], src.lo[2] + src.n[2]];
        grow(op.mirror ? [src.lo[0], src.lo[1], -sh[2]] : src.lo, op.mirror ? [sh[0], sh[1], -src.lo[2]] : sh);
      }
    }
    if (!Number.isFinite(lo[0])) fail(file, 1, `part "${p.name}" has no voxels`);
    const g = new Grid(lo, hi);
    for (const op of p.ops) {
      if (op.mode === "like") {
        const src = grids.get(op.part)!;
        src.each((x, y, z, c) => g.set(x, y, op.mirror ? -1 - z : z, c));
        continue;
      }
      let hit = 0;
      for (const [x, y, z] of cells(op.shape)) {
        if (op.mode === "add") g.set(x, y, z, index.get(op.colour)!), hit++;
        else if (g.get(x, y, z)) g.set(x, y, z, op.mode === "paint" ? index.get(op.colour)! : 0), hit++;
      }
      if (hit === 0) fail(file, op.line, `this ${op.mode === "add" ? "shape" : op.mode} touches no voxel`);
    }
    grids.set(p.name, g);
  }

  const built: BuiltPart[] = parts.map((p) => buildPart(p, grids.get(p.name)!, names.map((n) => palette.get(n)!)));
  const warnings = coincidentFaces(parts, grids, poses);
  const builtPoses: Record<string, BuiltPose> = {};
  for (const ps of poses) {
    const joints: BuiltPose["joints"] = {};
    for (const [k, j] of ps.joints) joints[k] = [...j.rot, ...j.move];
    const visible: Record<string, boolean> = {};
    for (const p of parts) visible[p.name] = ps.show.has(p.name) || (!p.hidden && !ps.hide.has(p.name));
    builtPoses[ps.name] = { joints, visible };
  }
  return { name, kind, facing, view, parts: built, poses: builtPoses, poseOrder: poses.map((p) => p.name), lines, warnings };
}

/**
 * Two parts that draw the same face (same cell, same side, both open) flicker between each other where the face
 * shows (z-fighting). Checked at rest (every joint at 0), for parts at whole-voxel offsets that some pose shows together.
 */
function coincidentFaces(parts: PartSpec[], grids: Map<string, Grid>, poses: PoseSpec[]): string[] {
  const offset = new Map<string, Vec3>();
  for (const p of parts) {
    const base: Vec3 = p.parent ? offset.get(p.parent)! : [0, 0, 0];
    offset.set(p.name, [base[0] + p.at[0], base[1] + p.at[1], base[2] + p.at[2]]);
  }
  const shown = (p: PartSpec, ps: PoseSpec) => ps.show.has(p.name) || (!p.hidden && !ps.hide.has(p.name));
  const faces = new Map<string, Set<string>>();
  for (const p of parts) {
    const o = offset.get(p.name)!;
    if (!o.every(Number.isInteger)) continue;
    const g = grids.get(p.name)!;
    const set = new Set<string>();
    g.each((x, y, z) => {
      FACES.forEach((f, fi) => {
        if (!g.get(x + f.n[0], y + f.n[1], z + f.n[2])) set.add(`${x + o[0]},${y + o[1]},${z + o[2]},${fi}`);
      });
    });
    faces.set(p.name, set);
  }
  const out: string[] = [];
  const named = parts.filter((p) => faces.has(p.name));
  for (let i = 0; i < named.length; i++)
    for (let j = i + 1; j < named.length; j++) {
      const a = named[i]!, b = named[j]!;
      if (!poses.some((ps) => shown(a, ps) && shown(b, ps))) continue;
      const fb = faces.get(b.name)!;
      let n = 0;
      let first = "";
      for (const k of faces.get(a.name)!) if (fb.has(k)) (first ||= k), n++;
      if (!n) continue;
      const [x, y, z, f] = first.split(",").map(Number);
      const side = ["+x", "-x", "+y", "-y", "+z", "-z"][f!];
      out.push(`parts "${a.name}" and "${b.name}" draw ${n} of the same faces at rest, first the ${side} face of cell ${x} ${y} ${z} (figure space); they will flicker: move one a voxel`);
    }
  return out;
}

// A hash so a voxel's (or a grain cell's) shade is stable from run to run.
function hash3(x: number, y: number, z: number): number {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

// Faces in order +x -x +y -y +z -z; for each, the two in-face axes whose signs pick the corner (corner bit0 = u+, bit1 = v+).
const FACES: { n: Vec3; u: Vec3; v: Vec3 }[] = [
  { n: [1, 0, 0], u: [0, 1, 0], v: [0, 0, 1] },
  { n: [-1, 0, 0], u: [0, 1, 0], v: [0, 0, 1] },
  { n: [0, 1, 0], u: [1, 0, 0], v: [0, 0, 1] },
  { n: [0, -1, 0], u: [1, 0, 0], v: [0, 0, 1] },
  { n: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] },
  { n: [0, 0, -1], u: [1, 0, 0], v: [0, 1, 0] },
];

/** A part's voxels: a dense box of colour indices (0 = empty), sized from the shapes that add to it. */
class Grid {
  readonly lo: Vec3;
  readonly n: Vec3;
  private readonly cells: Uint16Array;
  constructor(lo: Vec3, hi: Vec3) {
    this.lo = lo;
    this.n = [hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]];
    this.cells = new Uint16Array(this.n[0] * this.n[1] * this.n[2]);
  }
  private at(x: number, y: number, z: number): number {
    const i = x - this.lo[0], j = y - this.lo[1], k = z - this.lo[2];
    if (i < 0 || j < 0 || k < 0 || i >= this.n[0] || j >= this.n[1] || k >= this.n[2]) return -1;
    return (i * this.n[1] + j) * this.n[2] + k;
  }
  get(x: number, y: number, z: number): number {
    const i = this.at(x, y, z);
    return i < 0 ? 0 : this.cells[i]!;
  }
  set(x: number, y: number, z: number, c: number): void {
    this.cells[this.at(x, y, z)] = c;
  }
  each(fn: (x: number, y: number, z: number, c: number) => void): void {
    const [nx, ny, nz] = this.n;
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < ny; j++)
        for (let k = 0; k < nz; k++) {
          const c = this.cells[(i * ny + j) * nz + k]!;
          if (c) fn(i + this.lo[0], j + this.lo[1], k + this.lo[2], c);
        }
  }
}

function shapeBounds(s: Shape): [Vec3, Vec3] {
  if (s.kind === "box") return [s.min, [s.min[0] + s.size[0], s.min[1] + s.size[1], s.min[2] + s.size[2]]];
  const lo = s.kind === "ball" ? s.c.map((c) => c - s.r) : s.a.map((a, i) => Math.min(a, s.b[i]!) - s.r);
  const hi = s.kind === "ball" ? s.c.map((c) => c + s.r) : s.a.map((a, i) => Math.max(a, s.b[i]!) + s.r);
  return [lo.map(Math.floor) as Vec3, hi.map((v) => Math.ceil(v) + 1) as Vec3];
}

function buildPart(p: PartSpec, g: Grid, colours: Colour[]): BuiltPart {
  const has = (x: number, y: number, z: number) => g.get(x, y, z) !== 0;
  const data: number[] = [];
  let count = 0;
  g.each((x, y, z, ci) => {
    if (FACES.every((f) => has(x + f.n[0], y + f.n[1], z + f.n[2]))) return; // buried: never seen
    const c = colours[ci - 1]!;
    const gr = p.grain;
    const block = (hash3(Math.floor(x / gr), Math.floor(y / gr), Math.floor(z / gr)) * 2 - 1) * p.jitter;
    const speck = gr > 1 ? (hash3(x + 101, y + 211, z + 307) * 2 - 1) * 0.03 : 0;
    const j = 1 + block + speck;
    data.push(x, y, z, c.rgb[0] * j, c.rgb[1] * j, c.rgb[2] * j, c.glow ? 1 : 0);
    for (const f of FACES) {
      let packed = 0;
      for (let corner = 0; corner < 4; corner++) {
        const su = corner & 1 ? 1 : -1;
        const sv = corner & 2 ? 1 : -1;
        const o = (a: number, b: number) => has(x + f.n[0] + a * f.u[0] + b * f.v[0], y + f.n[1] + a * f.u[1] + b * f.v[1], z + f.n[2] + a * f.u[2] + b * f.v[2]);
        const s1 = o(su, 0) ? 1 : 0;
        const s2 = o(0, sv) ? 1 : 0;
        const cc = o(su, sv) ? 1 : 0;
        packed += (s1 && s2 ? 0 : 3 - (s1 + s2 + cc)) * 4 ** corner;
      }
      data.push(packed);
    }
    count++;
  });
  return { name: p.name, parent: p.parent, at: p.at, grain: p.grain, hidden: p.hidden, count, data: Buffer.from(new Float32Array(data).buffer).toString("base64") };
}
