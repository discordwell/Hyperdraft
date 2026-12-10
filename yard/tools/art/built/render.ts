// The built route's renderer: cube faces under a fixed orthographic camera, z-buffered, flat shaded by face, with
// ambient occlusion between touching cubes, a keyline from the silhouette and thinner lines at depth creases,
// supersampled and averaged down. Node alone: no GPU, no browser, no Blender. The same inputs give the same bytes.

import type { Joint, Model, Part, Pose, Vec3 } from "./model.ts";
import { key, unkey, zeroJoint } from "./model.ts";
import type { Image } from "./png.ts";

export type Camera = {
  /** Degrees the model is turned toward the viewer (0 a pure side view; negative for a figure facing left). */
  readonly turn: number;
  /** Degrees the camera looks down. */
  readonly pitch: number;
  /** Final pixels per world unit. */
  readonly px: number;
  /** Supersampling a side. */
  readonly ss: number;
};

export type Light = { readonly dir: Vec3; readonly rgb: Vec3 };
export type PointLight = { readonly pos: Vec3; readonly rgb: Vec3; readonly radius: number };

export type Lighting = {
  /** Ambient from above. */
  readonly sky: Vec3;
  /** Ambient from below. */
  readonly ground: Vec3;
  readonly lights: readonly Light[];
  readonly points?: readonly PointLight[];
  /** 0..1: how dark a fully enclosed corner gets. */
  readonly ao: number;
};

export type Fog = { readonly rgb: Vec3; readonly near: number; readonly far: number; readonly max: number };

export type SceneObject = {
  readonly model: Model;
  readonly pose: string;
  /** Where the model's origin stands in the world. */
  readonly at: Vec3;
  /** World units a voxel. */
  readonly scale: number;
  /** A silhouette line and creases. */
  readonly keyline: boolean;
  /** Creases only (a ground). */
  readonly creases: boolean;
  /** Put the lowest fixed cube on y = at.y, unless the pose floats. */
  readonly ground: boolean;
  readonly fog?: Fog;
  /** The model mirrored to face screen left. */
  readonly flipX?: boolean;
};

/** Keyline widths in final pixels; `crease` a depth jump, in voxels of the near object, that draws an inner line. */
export type KeylineStyle = { readonly rgb: Vec3; readonly outer: number; readonly inner: number; readonly crease: number };

export type Scene = { readonly objects: readonly SceneObject[]; readonly camera: Camera; readonly light: Lighting; readonly keyline: KeylineStyle };

/** A picture's size and where the world's origin lands on it, in final pixels. */
export type Frame = { readonly w: number; readonly h: number; readonly ox: number; readonly oy: number };

/** A 3x4 affine matrix, row-major. */
type M = readonly number[];

const rad = (d: number): number => (d * Math.PI) / 180;
function mul(a: M, b: M): M {
  const o = new Array<number>(12).fill(0);
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 4; c++) {
      let s = c === 3 ? a[r * 4 + 3]! : 0;
      for (let k = 0; k < 3; k++) s += a[r * 4 + k]! * b[k * 4 + c]!;
      o[r * 4 + c] = s;
    }
  return o;
}
const T = (x: number, y: number, z: number): M => [1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, z];
const S = (s: number, sx = s): M => [sx, 0, 0, 0, 0, s, 0, 0, 0, 0, s, 0];
const Rx = (d: number): M => [1, 0, 0, 0, 0, Math.cos(rad(d)), -Math.sin(rad(d)), 0, 0, Math.sin(rad(d)), Math.cos(rad(d)), 0];
const Ry = (d: number): M => [Math.cos(rad(d)), 0, Math.sin(rad(d)), 0, 0, 1, 0, 0, -Math.sin(rad(d)), 0, Math.cos(rad(d)), 0];
const Rz = (d: number): M => [Math.cos(rad(d)), -Math.sin(rad(d)), 0, 0, Math.sin(rad(d)), Math.cos(rad(d)), 0, 0, 0, 0, 1, 0];
const apply = (m: M, x: number, y: number, z: number): Vec3 => [m[0]! * x + m[1]! * y + m[2]! * z + m[3]!, m[4]! * x + m[5]! * y + m[6]! * z + m[7]!, m[8]! * x + m[9]! * y + m[10]! * z + m[11]!];
const applyDir = (m: M, x: number, y: number, z: number): Vec3 => [m[0]! * x + m[1]! * y + m[2]! * z, m[4]! * x + m[5]! * y + m[6]! * z, m[8]! * x + m[9]! * y + m[10]! * z];
const norm = (v: Vec3): Vec3 => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};
const corners = (x: number, y: number, z: number): Vec3[] => Array.from({ length: 8 }, (_, c) => [x + (c & 1), y + ((c >> 1) & 1), z + ((c >> 2) & 1)] as Vec3);

/** Every visible part of a model in a pose, with its model-space matrix; the lowest fixed cube on y = 0 unless the pose floats. */
export function posedParts(model: Model, poseName: string, ground: boolean): { readonly part: Part; m: M }[] {
  const pose: Pose | undefined = model.poses.get(poseName);
  if (pose === undefined) throw new Error(`${model.file}: no pose "${poseName}"`);
  const mats = new Map<string, M>();
  const visible = new Map<string, boolean>();
  const out: { part: Part; m: M }[] = [];
  for (const part of model.parts) {
    const j: Joint = pose.joints.get(part.name) ?? zeroJoint();
    const [px, py, pz] = part.pivot;
    const rest = mul(Ry(part.rest[1]), mul(Rx(part.rest[0]), Rz(part.rest[2])));
    const local = mul(T(px + j.dx, py + j.dy, pz + j.dz), mul(Ry(j.ry), mul(Rx(j.rx), mul(Rz(j.rz), mul(rest, T(-px, -py, -pz))))));
    const m = part.parent !== null ? mul(mats.get(part.parent)!, local) : local;
    mats.set(part.name, m);
    const vis = (part.parent !== null ? visible.get(part.parent)! : true) && (j.show || (!part.hidden && !j.hide));
    visible.set(part.name, vis);
    if (vis) out.push({ part, m });
  }
  if (ground && !pose.float) {
    let minY = Infinity;
    for (const { part, m } of out) {
      if (part.loose) continue;
      for (const k of part.cells.keys()) for (const c of corners(...unkey(k))) minY = Math.min(minY, apply(m, ...c)[1]);
    }
    if (Number.isFinite(minY)) for (const o of out) o.m = mul(T(0, -minY, 0), o.m);
  }
  return out;
}

type Placed = { readonly obj: SceneObject; readonly objIndex: number; readonly part: Part; readonly partIndex: number; readonly view: M; readonly world: M };

function place(scene: Scene): Placed[] {
  const V = mul(Rx(scene.camera.pitch), Ry(-scene.camera.turn));
  const out: Placed[] = [];
  let partIndex = 1;
  scene.objects.forEach((obj, objIndex) => {
    const flip = obj.flipX === true ? -1 : 1;
    for (const { part, m } of posedParts(obj.model, obj.pose, obj.ground)) {
      const world = mul(T(...obj.at), mul(S(obj.scale, obj.scale * flip), m));
      out.push({ obj, objIndex, part, partIndex: partIndex++, view: mul(V, world), world });
    }
  });
  return out;
}

export type Bounds = { readonly x0: number; readonly y0: number; readonly x1: number; readonly y1: number };

/** Screen bounds (final px, from the world origin, y down) of a scene, or of the parts `which` keeps. */
export function bounds(scene: Scene, which: (p: Part) => boolean = () => true): Bounds {
  const s = scene.camera.px;
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const p of place(scene)) {
    if (!which(p.part)) continue;
    for (const k of p.part.cells.keys())
      for (const c of corners(...unkey(k))) {
        const v = apply(p.view, ...c);
        x0 = Math.min(x0, v[0] * s);
        x1 = Math.max(x1, v[0] * s);
        y0 = Math.min(y0, -v[1] * s);
        y1 = Math.max(y1, -v[1] * s);
      }
  }
  return { x0, y0, x1, y1 };
}

/**
 * Where a figure stands, in final px from the world origin (y down): the middle of its feet (the fixed cubes that touch
 * the ground) and the row they stand on, and how far below them its lowest cube reaches (a loose tool or tail hanging
 * under the feet: the finals stand the lowest pixel on the baseline, so the figure would float by that much).
 */
export function footing(scene: Scene): { readonly feetX: number; readonly feetY: number; readonly below: number } {
  const s = scene.camera.px;
  const placed = place(scene);
  let lowest = -Infinity;
  for (const p of placed) {
    if (p.part.loose) continue;
    for (const k of p.part.cells.keys()) for (const c of corners(...unkey(k))) lowest = Math.max(lowest, -apply(p.view, ...c)[1] * s);
  }
  // The feet: every fixed cube whose world bottom is within half a voxel of the ground.
  let fx0 = Infinity;
  let fx1 = -Infinity;
  for (const p of placed) {
    if (p.part.loose) continue;
    for (const k of p.part.cells.keys()) {
      const [x, y, z] = unkey(k);
      const bottom = Math.min(...corners(x, y, z).map((c) => apply(p.world, ...c)[1]));
      if (bottom - (p.obj.ground ? p.obj.at[1] : -Infinity) > 0.5 * p.obj.scale) continue;
      for (const c of corners(x, y, z)) {
        const v = apply(p.view, ...c);
        fx0 = Math.min(fx0, v[0] * s);
        fx1 = Math.max(fx1, v[0] * s);
      }
    }
  }
  const all = bounds(scene);
  return { feetX: Number.isFinite(fx0) ? (fx0 + fx1) / 2 : (all.x0 + all.x1) / 2, feetY: lowest, below: Math.max(0, all.y1 - lowest) };
}

// Faces: normal axis, sign, and the two tangent axes.
const FACES: { readonly n: Vec3; readonly a: number; readonly s: number; readonly t1: number; readonly t2: number }[] = [];
for (let a = 0; a < 3; a++)
  for (const s of [1, -1]) {
    const n: Vec3 = [0, 0, 0];
    n[a] = s;
    FACES.push({ n, a, s, t1: (a + 1) % 3, t2: (a + 2) % 3 });
  }

function hash(n: number): number {
  let x = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b);
  x ^= x >>> 13;
  x = Math.imul(x, 0xc2b2ae35);
  x ^= x >>> 16;
  return (x >>> 0) / 4294967295;
}

type Buffers = { readonly W: number; readonly H: number; readonly depth: Float32Array; readonly rgb: Float32Array; readonly obj: Uint8Array };

function rasterize(scene: Scene, frame: Frame): Buffers {
  const { camera, light } = scene;
  const ss = camera.ss;
  const W = frame.w * ss;
  const H = frame.h * ss;
  const depth = new Float32Array(W * H).fill(Infinity);
  const rgb = new Float32Array(W * H * 3);
  const objBuf = new Uint8Array(W * H);
  const k = camera.px * ss;
  const ox = frame.ox * ss;
  const oy = frame.oy * ss;
  const lights = light.lights.map((l) => ({ dir: norm(l.dir), rgb: l.rgb }));
  const pts = light.points ?? [];
  const axis = (i: number): Vec3 => [i === 0 ? 1 : 0, i === 1 ? 1 : 0, i === 2 ? 1 : 0];

  for (const p of place(scene)) {
    const { model } = p.obj;
    const cells = p.part.cells;
    const V = p.view;
    // The screen image of the model's three axes and of its origin: everything is affine.
    const ax = [0, 1, 2].map((i) => {
      const d = applyDir(V, ...axis(i));
      return [d[0] * k, -d[1] * k, -d[2]] as const;
    });
    const o0 = apply(V, 0, 0, 0);
    const org = [o0[0] * k + ox, -o0[1] * k + oy, -o0[2]] as const;
    const fog = p.obj.fog;
    // A later part dressing an earlier one (eyes on a head) wins their shared faces instead of z-fighting.
    const bias = p.partIndex * 2e-3 * p.obj.scale;
    for (const f of FACES) {
      if (applyDir(V, ...f.n)[2] <= 1e-6) continue; // a back face
      const wn = norm(applyDir(p.world, ...f.n));
      const hemi = 0.5 + 0.5 * wn[1];
      const lit: Vec3 = [0, 1, 2].map((c) => light.ground[c]! + (light.sky[c]! - light.ground[c]!) * hemi) as Vec3;
      for (const l of lights) {
        const d = Math.max(0, wn[0] * l.dir[0] + wn[1] * l.dir[1] + wn[2] * l.dir[2]);
        for (let c = 0; c < 3; c++) lit[c]! += l.rgb[c]! * d;
      }
      const e1 = ax[f.t1]!;
      const e2 = ax[f.t2]!;
      const det = e1[0] * e2[1] - e1[1] * e2[0];
      if (Math.abs(det) < 1e-9) continue;
      const duX = e2[1] / det;
      const dvX = -e1[1] / det;
      const duY = -e2[0] / det;
      const dvY = e1[0] / det;
      const eps = 0.5 / Math.max(1, Math.hypot(e1[0], e1[1]), Math.hypot(e2[0], e2[1]));
      const T1 = applyDir(p.world, ...axis(f.t1));
      const T2 = applyDir(p.world, ...axis(f.t2));
      for (const [kk, cell] of cells) {
        const v = unkey(kk);
        const nb: Vec3 = [v[0] + f.n[0], v[1] + f.n[1], v[2] + f.n[2]];
        if (cells.has(key(...nb))) continue;
        const c0: Vec3 = [v[0], v[1], v[2]];
        if (f.s > 0) c0[f.a]! += 1;
        const sx0 = org[0] + c0[0] * ax[0]![0] + c0[1] * ax[1]![0] + c0[2] * ax[2]![0];
        const sy0 = org[1] + c0[0] * ax[0]![1] + c0[1] * ax[1]![1] + c0[2] * ax[2]![1];
        const sd0 = org[2] + c0[0] * ax[0]![2] + c0[1] * ax[1]![2] + c0[2] * ax[2]![2];
        // Ambient occlusion at the four corners, from the cubes beside the face's outer neighbour.
        const occ = (d1: number, d2: number): boolean => {
          const q: Vec3 = [nb[0], nb[1], nb[2]];
          q[f.t1]! += d1;
          q[f.t2]! += d2;
          return cells.has(key(...q));
        };
        const ao = [0, 1, 2, 3].map((c) => {
          const d1 = c & 1 ? 1 : -1;
          const d2 = c & 2 ? 1 : -1;
          const a = occ(d1, 0);
          const b = occ(0, d2);
          const n = a && b ? 3 : (a ? 1 : 0) + (b ? 1 : 0) + (occ(d1, d2) ? 1 : 0);
          return 1 - light.ao * (n / 3);
        }) as [number, number, number, number];
        const col = model.colours[cell.c]!;
        const jit = col.jitter !== 0 ? 1 + col.jitter * (hash(cell.box * 7919 + p.objIndex) * 2 - 1) : 1;
        const glow = col.glow;
        const base = [0, 1, 2].map((c) => col.rgb[c]! * jit * (lit[c]! * (1 - glow) + glow));
        const alb = pts.length > 0 ? col.rgb.map((x) => x * jit * (1 - glow)) : null;
        const P0 = apply(p.world, ...c0);
        const xs = [sx0, sx0 + e1[0], sx0 + e2[0], sx0 + e1[0] + e2[0]];
        const ys = [sy0, sy0 + e1[1], sy0 + e2[1], sy0 + e1[1] + e2[1]];
        const bx0 = Math.max(0, Math.floor(Math.min(...xs)));
        const bx1 = Math.min(W - 1, Math.ceil(Math.max(...xs)));
        const by0 = Math.max(0, Math.floor(Math.min(...ys)));
        const by1 = Math.min(H - 1, Math.ceil(Math.max(...ys)));
        for (let y = by0; y <= by1; y++) {
          const dy = y + 0.5 - sy0;
          let u = (bx0 + 0.5 - sx0) * duX + dy * duY;
          let w = (bx0 + 0.5 - sx0) * dvX + dy * dvY;
          for (let x = bx0; x <= bx1; x++, u += duX, w += dvX) {
            if (u < -eps || u > 1 + eps || w < -eps || w > 1 + eps) continue;
            const d = sd0 + u * e1[2] + w * e2[2] - bias;
            const i = y * W + x;
            if (d >= depth[i]!) continue;
            depth[i] = d;
            objBuf[i] = p.objIndex + 1;
            const uc = Math.min(1, Math.max(0, u));
            const wc = Math.min(1, Math.max(0, w));
            const a = (ao[0] * (1 - uc) + ao[1] * uc) * (1 - wc) + (ao[2] * (1 - uc) + ao[3] * uc) * wc;
            const aof = glow !== 0 ? 1 : a;
            let fr = base[0]! * aof;
            let fg = base[1]! * aof;
            let fb = base[2]! * aof;
            if (alb !== null) {
              const px = P0[0] + u * T1[0] + w * T2[0];
              const py = P0[1] + u * T1[1] + w * T2[1];
              const pz = P0[2] + u * T1[2] + w * T2[2];
              for (const L of pts) {
                const lx = L.pos[0] - px;
                const ly = L.pos[1] - py;
                const lz = L.pos[2] - pz;
                const dist = Math.hypot(lx, ly, lz) || 1;
                const att = Math.max(0, 1 - dist / L.radius) ** 2;
                if (att <= 0) continue;
                const k2 = att * (0.25 + 0.75 * Math.max(0, (wn[0] * lx + wn[1] * ly + wn[2] * lz) / dist)) * a;
                fr += alb[0]! * L.rgb[0] * k2;
                fg += alb[1]! * L.rgb[1] * k2;
                fb += alb[2]! * L.rgb[2] * k2;
              }
            }
            if (fog !== undefined) {
              const t = fog.max * Math.min(1, Math.max(0, (d - fog.near) / (fog.far - fog.near)));
              fr += (fog.rgb[0] - fr) * t;
              fg += (fog.rgb[1] - fg) * t;
              fb += (fog.rgb[2] - fb) * t;
            }
            rgb[i * 3] = fr;
            rgb[i * 3 + 1] = fg;
            rgb[i * 3 + 2] = fb;
          }
        }
      }
    }
  }
  return { W, H, depth, rgb, obj: objBuf };
}

/** The keylines drawn on the supersampled buffers, then a box filter down to the frame. */
function finish(scene: Scene, frame: Frame, b: Buffers): Image {
  const { W, H, depth, rgb, obj } = b;
  const ss = scene.camera.ss;
  const ks = scene.keyline;
  const line = new Float32Array(W * H);
  const disk = (r: number): [number, number][] => {
    const out: [number, number][] = [];
    const R = Math.ceil(r);
    for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) if (dx * dx + dy * dy <= r * r) out.push([dx, dy]);
    return out;
  };
  const outerDisk = disk(ks.outer * ss);
  const innerDisk = disk(Math.max(0.6, ks.inner * ss));
  const N = [[1, 0], [-1, 0], [0, 1], [0, -1]] as const;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      const o = obj[i]!;
      if (o === 0) continue;
      const so = scene.objects[o - 1]!;
      if (!so.keyline && !so.creases) continue;
      const T = ks.crease * so.scale;
      let outer = false;
      let inner = false;
      for (const [dx, dy] of N) {
        const X = x + dx;
        const Y = y + dy;
        if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
        const j = Y * W + X;
        if (depth[j]! - depth[i]! <= T) continue;
        if (so.keyline && obj[j] !== o) outer = true;
        else inner = true;
      }
      if (!outer && !inner) continue;
      const d = outer ? outerDisk : innerDisk;
      const strength = outer ? 1 : so.keyline ? 0.85 : 0.45;
      for (const [dx, dy] of d) {
        const X = x + dx;
        const Y = y + dy;
        if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
        const j = Y * W + X;
        if (depth[j]! - depth[i]! <= T) continue;
        if (outer && obj[j] === o && !inner) {
          line[j] = Math.max(line[j]!, 0.85); // a far part of the same object near the silhouette
          continue;
        }
        line[j] = Math.max(line[j]!, strength);
      }
    }
  const img = new Uint8ClampedArray(frame.w * frame.h * 4);
  const kr = ks.rgb;
  const n = ss * ss;
  for (let y = 0; y < frame.h; y++)
    for (let x = 0; x < frame.w; x++) {
      let r = 0;
      let g = 0;
      let bl = 0;
      let a = 0;
      for (let sy = 0; sy < ss; sy++)
        for (let sx = 0; sx < ss; sx++) {
          const i = (y * ss + sy) * W + (x * ss + sx);
          const l = line[i]!;
          if (obj[i] !== 0) {
            r += rgb[i * 3]! * (1 - l) + kr[0] * l;
            g += rgb[i * 3 + 1]! * (1 - l) + kr[1] * l;
            bl += rgb[i * 3 + 2]! * (1 - l) + kr[2] * l;
            a += 1;
          } else if (l > 0) {
            r += kr[0] * l;
            g += kr[1] * l;
            bl += kr[2] * l;
            a += l;
          }
        }
      const o = (y * frame.w + x) * 4;
      if (a > 0) {
        img[o] = (r / a) * 255;
        img[o + 1] = (g / a) * 255;
        img[o + 2] = (bl / a) * 255;
      }
      img[o + 3] = (a / n) * 255;
    }
  return { w: frame.w, h: frame.h, px: img };
}

export function render(scene: Scene, frame: Frame): Image {
  return finish(scene, frame, rasterize(scene, frame));
}
