// The renderer: cube faces under a fixed orthographic camera, z-buffered,
// flat shaded by face, vertex AO between touching cubes, a keyline from the
// silhouette and thinner lines at depth creases, supersampled then averaged.
import { type Model, type Part, type Pose, type Vec3, type Joint, unkey, key, zeroJoint } from "./model.ts";
import type { Image } from "./png.ts";

export interface Camera {
  turn: number; // degrees the figure is turned toward the viewer (0 = pure side view)
  pitch: number; // degrees the camera looks down
  px: number; // final pixels per world unit
  ss: number; // supersampling factor
}

export interface Light {
  dir: Vec3; // toward the light, world space
  rgb: Vec3;
}

export interface PointLight {
  pos: Vec3; // world space
  rgb: Vec3;
  radius: number; // world units where it fades to nothing
}

export interface Lighting {
  sky: Vec3; // ambient from above
  ground: Vec3; // ambient from below
  lights: Light[];
  points?: PointLight[];
  ao: number; // 0..1, how dark a fully enclosed corner gets
}

export interface Fog {
  rgb: Vec3;
  near: number; // depth (world units) where fog starts
  far: number; // depth where it is full
  max: number; // most it hides, 0..1
}

export interface SceneObject {
  model: Model;
  pose: string;
  at: Vec3; // world offset of the model origin
  scale: number; // world units per voxel
  keyline: boolean; // silhouette line and creases
  creases: boolean; // creases only (for grounds)
  ground: boolean; // shift so the lowest cube sits on y = at.y (unless the pose says float)
  fog?: Fog;
  flipX?: boolean; // mirror to face left
}

export interface KeylineStyle {
  rgb: Vec3;
  outer: number; // final px
  inner: number; // final px
  crease: number; // depth jump, in voxels of the near object, that draws an inner line
}

export interface Scene {
  objects: SceneObject[];
  camera: Camera;
  light: Lighting;
  keyline: KeylineStyle;
}

export interface Frame {
  w: number;
  h: number;
  ox: number; // where world (0,0,0) lands, final px
  oy: number;
}

type M = number[]; // 3x4 affine, row-major: [a b c tx, d e f ty, g h i tz]

const rad = (d: number) => (d * Math.PI) / 180;
const I = (): M => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
function mul(a: M, b: M): M {
  const o = new Array(12).fill(0);
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 4; c++) {
      let s = c === 3 ? a[r * 4 + 3] : 0;
      for (let k = 0; k < 3; k++) s += a[r * 4 + k] * b[k * 4 + c];
      o[r * 4 + c] = s;
    }
  }
  return o;
}
const T = (x: number, y: number, z: number): M => [1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, z];
const S = (s: number, sx = s): M => [sx, 0, 0, 0, 0, s, 0, 0, 0, 0, s, 0];
function Rx(d: number): M {
  const c = Math.cos(rad(d));
  const s = Math.sin(rad(d));
  return [1, 0, 0, 0, 0, c, -s, 0, 0, s, c, 0];
}
function Ry(d: number): M {
  const c = Math.cos(rad(d));
  const s = Math.sin(rad(d));
  return [c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0];
}
function Rz(d: number): M {
  const c = Math.cos(rad(d));
  const s = Math.sin(rad(d));
  return [c, -s, 0, 0, s, c, 0, 0, 0, 0, 1, 0];
}
const apply = (m: M, x: number, y: number, z: number): Vec3 => [
  m[0] * x + m[1] * y + m[2] * z + m[3],
  m[4] * x + m[5] * y + m[6] * z + m[7],
  m[8] * x + m[9] * y + m[10] * z + m[11],
];
const applyDir = (m: M, x: number, y: number, z: number): Vec3 => [m[0] * x + m[1] * y + m[2] * z, m[4] * x + m[5] * y + m[6] * z, m[8] * x + m[9] * y + m[10] * z];
const norm = (v: Vec3): Vec3 => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};

/** Model-space matrix of every visible part in a pose, grounded unless the pose floats. */
export function posedParts(model: Model, poseName: string, ground: boolean): { part: Part; m: M }[] {
  const pose: Pose | undefined = model.poses.get(poseName);
  if (!pose) throw new Error(`${model.name}: no pose "${poseName}"`);
  const mats = new Map<string, M>();
  const out: { part: Part; m: M }[] = [];
  const visible = new Map<string, boolean>();
  for (const part of model.parts) {
    const j: Joint = pose.joints.get(part.name) ?? zeroJoint();
    const [px, py, pz] = part.pivot;
    const [qx, qy, qz] = part.rest;
    const rest = mul(Ry(qy), mul(Rx(qx), Rz(qz)));
    const local = mul(T(px + j.dx, py + j.dy, pz + j.dz), mul(Ry(j.ry), mul(Rx(j.rx), mul(Rz(j.rz), mul(rest, T(-px, -py, -pz))))));
    const m = part.parent ? mul(mats.get(part.parent)!, local) : local;
    mats.set(part.name, m);
    const parentVisible = part.parent ? visible.get(part.parent)! : true;
    const vis = parentVisible && (j.show || (!part.hidden && !j.hide));
    visible.set(part.name, vis);
    if (vis) out.push({ part, m });
  }
  if (ground && !pose.float) {
    let minY = Infinity;
    for (const { part, m } of out) {
      if (part.loose) continue;
      for (const k of part.cells.keys()) {
        const [x, y, z] = unkey(k);
        for (let c = 0; c < 8; c++) minY = Math.min(minY, apply(m, x + (c & 1), y + ((c >> 1) & 1), z + ((c >> 2) & 1))[1]);
      }
    }
    if (Number.isFinite(minY)) for (const o of out) o.m = mul(T(0, -minY, 0), o.m);
  }
  return out;
}

interface Placed {
  obj: SceneObject;
  objIndex: number;
  part: Part;
  partIndex: number;
  view: M; // model voxels -> view space (world units)
  world: M; // model voxels -> world
}

function place(scene: Scene): Placed[] {
  const { camera } = scene;
  const V = mul(Rx(camera.pitch), Ry(-camera.turn));
  const out: Placed[] = [];
  let partIndex = 1;
  scene.objects.forEach((obj, objIndex) => {
    const flip = obj.flipX ? -1 : 1;
    for (const { part, m } of posedParts(obj.model, obj.pose, obj.ground)) {
      const world = mul(T(...obj.at), mul(S(obj.scale, obj.scale * flip), m));
      out.push({ obj, objIndex, part, partIndex: partIndex++, view: mul(V, world), world });
    }
  });
  return out;
}

/** Screen bounds (final px, relative to the world origin) of a scene. */
export function bounds(scene: Scene): { x0: number; y0: number; x1: number; y1: number } {
  const s = scene.camera.px;
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const p of place(scene)) {
    for (const k of p.part.cells.keys()) {
      const [x, y, z] = unkey(k);
      for (let c = 0; c < 8; c++) {
        const v = apply(p.view, x + (c & 1), y + ((c >> 1) & 1), z + ((c >> 2) & 1));
        x0 = Math.min(x0, v[0] * s);
        x1 = Math.max(x1, v[0] * s);
        y0 = Math.min(y0, -v[1] * s);
        y1 = Math.max(y1, -v[1] * s);
      }
    }
  }
  return { x0, y0, x1, y1 };
}

// Faces: normal axis, sign, and the two tangent axes.
const FACES: { n: Vec3; a: number; s: number; t1: number; t2: number }[] = [];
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

export interface Buffers {
  W: number;
  H: number;
  depth: Float32Array;
  rgb: Float32Array;
  obj: Uint8Array; // object index + 1, 0 = empty
  part: Uint16Array;
}

export function rasterize(scene: Scene, frame: Frame): Buffers {
  const { camera, light } = scene;
  const ss = camera.ss;
  const W = frame.w * ss;
  const H = frame.h * ss;
  const depth = new Float32Array(W * H).fill(Infinity);
  const rgb = new Float32Array(W * H * 3);
  const objBuf = new Uint8Array(W * H);
  const partBuf = new Uint16Array(W * H);
  const k = camera.px * ss;
  const ox = frame.ox * ss;
  const oy = frame.oy * ss;
  const lights = light.lights.map((l) => ({ dir: norm(l.dir), rgb: l.rgb }));

  for (const p of place(scene)) {
    const { model } = p.obj;
    const cells = p.part.cells;
    const V = p.view;
    // Screen image of the three model axes and of the origin: everything is affine.
    const ax: [number, number, number][] = [0, 1, 2].map((i) => {
      const d = applyDir(V, i === 0 ? 1 : 0, i === 1 ? 1 : 0, i === 2 ? 1 : 0);
      return [d[0] * k, -d[1] * k, -d[2]];
    });
    const o0 = apply(V, 0, 0, 0);
    const org = [o0[0] * k + ox, -o0[1] * k + oy, -o0[2]];
    const fog = p.obj.fog;
    // Parts overlap where a later part dresses an earlier one (eyes on a head,
    // a scarf on a neck): the later part wins coplanar faces instead of z-fighting.
    const bias = p.partIndex * 2e-3 * p.obj.scale;

    for (const f of FACES) {
      // Back faces never show.
      const vn = applyDir(V, ...f.n);
      if (vn[2] <= 1e-6) continue;
      const wn = norm(applyDir(p.world, ...f.n));
      // Light for this face direction.
      const hemi = 0.5 + 0.5 * wn[1];
      const lit: Vec3 = [0, 1, 2].map((c) => light.ground[c] + (light.sky[c] - light.ground[c]) * hemi) as Vec3;
      for (const l of lights) {
        const d = Math.max(0, wn[0] * l.dir[0] + wn[1] * l.dir[1] + wn[2] * l.dir[2]);
        for (let c = 0; c < 3; c++) lit[c] += l.rgb[c] * d;
      }
      const e1 = ax[f.t1];
      const e2 = ax[f.t2];
      const det = e1[0] * e2[1] - e1[1] * e2[0];
      if (Math.abs(det) < 1e-9) continue;
      const duX = e2[1] / det;
      const dvX = -e1[1] / det;
      const duY = -e2[0] / det;
      const dvY = e1[0] / det;
      const eps = 0.5 / Math.max(1, Math.hypot(e1[0], e1[1]), Math.hypot(e2[0], e2[1]));

      for (const [kk, cell] of cells) {
        const v = unkey(kk);
        const nb = [v[0] + f.n[0], v[1] + f.n[1], v[2] + f.n[2]];
        if (cells.has(key(nb[0], nb[1], nb[2]))) continue;
        // Corner (u,v) = (0,0) of the face in model space.
        const c0: Vec3 = [v[0], v[1], v[2]];
        if (f.s > 0) c0[f.a] += 1;
        const sx0 = org[0] + c0[0] * ax[0][0] + c0[1] * ax[1][0] + c0[2] * ax[2][0];
        const sy0 = org[1] + c0[0] * ax[0][1] + c0[1] * ax[1][1] + c0[2] * ax[2][1];
        const sd0 = org[2] + c0[0] * ax[0][2] + c0[1] * ax[1][2] + c0[2] * ax[2][2];
        // AO at the four corners, from cubes beside the face's outer neighbour.
        const occ = (d1: number, d2: number): boolean => {
          const q = [nb[0], nb[1], nb[2]];
          q[f.t1] += d1;
          q[f.t2] += d2;
          return cells.has(key(q[0], q[1], q[2]));
        };
        const ao = [0, 0, 0, 0];
        for (let c = 0; c < 4; c++) {
          const d1 = c & 1 ? 1 : -1;
          const d2 = c & 2 ? 1 : -1;
          const a = occ(d1, 0);
          const b = occ(0, d2);
          const n = a && b ? 3 : (a ? 1 : 0) + (b ? 1 : 0) + (occ(d1, d2) ? 1 : 0);
          ao[c] = 1 - light.ao * (n / 3);
        }
        const col = model.colours[cell.c];
        const jit = col.jitter ? 1 + col.jitter * (hash(cell.box * 7919 + p.objIndex) * 2 - 1) : 1;
        const base: Vec3 = [0, 1, 2].map((c) => col.rgb[c] * jit * (lit[c] * (1 - col.glow) + col.glow)) as Vec3;
        const glow = col.glow;
        // Point lights need the world position under each pixel.
        const pts = light.points ?? [];
        const alb = pts.length ? col.rgb.map((v) => v * jit * (1 - glow)) : null;
        const P0 = pts.length ? apply(p.world, c0[0], c0[1], c0[2]) : null;
        const T1 = pts.length ? applyDir(p.world, f.t1 === 0 ? 1 : 0, f.t1 === 1 ? 1 : 0, f.t1 === 2 ? 1 : 0) : null;
        const T2 = pts.length ? applyDir(p.world, f.t2 === 0 ? 1 : 0, f.t2 === 1 ? 1 : 0, f.t2 === 2 ? 1 : 0) : null;

        // Bounding box of the parallelogram.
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
            if (d >= depth[i]) continue;
            depth[i] = d;
            objBuf[i] = p.objIndex + 1;
            partBuf[i] = p.partIndex;
            const uc = Math.min(1, Math.max(0, u));
            const wc = Math.min(1, Math.max(0, w));
            const a = (ao[0] * (1 - uc) + ao[1] * uc) * (1 - wc) + (ao[2] * (1 - uc) + ao[3] * uc) * wc;
            const aof = glow ? 1 : a;
            let fr = base[0] * aof;
            let fg = base[1] * aof;
            let fb = base[2] * aof;
            if (alb) {
              const px = P0![0] + u * T1![0] + w * T2![0];
              const py = P0![1] + u * T1![1] + w * T2![1];
              const pz = P0![2] + u * T1![2] + w * T2![2];
              for (const L of pts) {
                const lx = L.pos[0] - px;
                const ly = L.pos[1] - py;
                const lz = L.pos[2] - pz;
                const dist = Math.hypot(lx, ly, lz) || 1;
                const att = Math.max(0, 1 - dist / L.radius) ** 2;
                if (att <= 0) continue;
                const ndl = Math.max(0, (wn[0] * lx + wn[1] * ly + wn[2] * lz) / dist);
                const k2 = att * (0.25 + 0.75 * ndl) * a;
                fr += alb[0] * L.rgb[0] * k2;
                fg += alb[1] * L.rgb[1] * k2;
                fb += alb[2] * L.rgb[2] * k2;
              }
            }
            if (fog) {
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
  return { W, H, depth, rgb, obj: objBuf, part: partBuf };
}

/** Keylines on the supersampled buffers, then a box filter down to the frame. */
export function finish(scene: Scene, frame: Frame, b: Buffers): Image {
  const { W, H, depth, rgb, obj } = b;
  const ss = scene.camera.ss;
  const ks = scene.keyline;
  const line = new Float32Array(W * H); // 0..1 strength of keyline colour
  const disk = (r: number): [number, number][] => {
    const out: [number, number][] = [];
    const R = Math.ceil(r);
    for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) if (dx * dx + dy * dy <= r * r) out.push([dx, dy]);
    return out;
  };
  const outerDisk = disk(ks.outer * ss);
  const innerDisk = disk(Math.max(0.6, ks.inner * ss));
  const N = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      const o = obj[i];
      if (!o) continue;
      const so = scene.objects[o - 1];
      if (!so.keyline && !so.creases) continue;
      const T = ks.crease * so.scale;
      let outer = false;
      let inner = false;
      for (const [dx, dy] of N) {
        const X = x + dx;
        const Y = y + dy;
        if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
        const j = Y * W + X;
        if (depth[j] - depth[i] <= T) continue;
        if (so.keyline && (!obj[j] || obj[j] !== o)) outer = true;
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
        if (depth[j] - depth[i] <= T) continue;
        if (outer && obj[j] === o && !inner && depth[j] - depth[i] > T) {
          // a far part of the same object near the silhouette: inner weight
          line[j] = Math.max(line[j], 0.85);
          continue;
        }
        line[j] = Math.max(line[j], strength);
      }
    }
  // Down to the frame: premultiplied box filter.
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
          const l = line[i];
          if (obj[i]) {
            r += rgb[i * 3] * (1 - l) + kr[0] * l;
            g += rgb[i * 3 + 1] * (1 - l) + kr[1] * l;
            bl += rgb[i * 3 + 2] * (1 - l) + kr[2] * l;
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
