import * as THREE from 'three';
import type { Build, Point } from './kit.ts';
import { gloss } from './kit.ts';

// Act 3's Hard rooms' famous SCPs (BRIEF 5.69; LN703, LN709): SCP-079, SCP-035, SCP-682, in the 3D cast (the figure pass, 2026-12-21).

const { abs, cos, exp, hypot, max, min, sin, sqrt, PI } = Math;
const clamp = (x: number, low = 0, high = 1): number => min(high, max(low, x));
const ease = (low: number, high: number, x: number): number => { const t = clamp((x - low) / (high - low)); return t * t * (3 - 2 * t); };
const vec = (p: Point): THREE.Vector3 => new THREE.Vector3(...p);

// ---- clay -------------------------------------------------------------------------------------------------------------
//
// SCP-682 is sculpted and not assembled: lumps of clay (eggs and tapered limbs) are melted into one another as a distance
// field, the wounds are carved out of it, and one skin is drawn over the result, so the neck runs into the shoulders and
// the shoulders into the legs with no seam. Every point of the skin follows the bones of the lumps it lies nearest to.

/** How far a point is from a surface: below zero inside it. */
type Field = (x: number, y: number, z: number) => number;
/** One lump: the bone it follows, how softly it melts into the rest, and its surface. */
type Lump = { readonly bone: number; readonly soft: number; readonly away: Field };
/** A part's own space (the skull's, the jaw's): x runs back from its nose, y up, z toward the camera. */
type Frame = { readonly at: THREE.Vector3; readonly turn: THREE.Quaternion };

const put = (frame: Frame, p: Point): Point => { const v = vec(p).applyQuaternion(frame.turn).add(frame.at); return [v.x, v.y, v.z]; };

/** An egg of clay: its three half-widths along a frame's axes, tipped by `tip` (radians about x, y, z). */
function egg(bone: number, soft: number, frame: Frame, at: Point, size: Point, tip: Point = [0, 0, 0]): Lump {
  const [cx, cy, cz] = put(frame, at), [a, b, c] = size;
  const m = new THREE.Matrix4().makeRotationFromQuaternion(frame.turn.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...tip)))).elements as readonly number[];
  const [xx, xy, xz, , yx, yy, yz, , zx, zy, zz] = m as [number, number, number, number, number, number, number, number, number, number, number];
  return { bone, soft, away: (x, y, z) => {
    const px = x - cx, py = y - cy, pz = z - cz;
    const u = (px * xx + py * xy + pz * xz) / a, v = (px * yx + py * yy + pz * yz) / b, w = (px * zx + py * zy + pz * zz) / c;
    const far = sqrt(u * u + v * v + w * w);
    return far < 1e-4 ? -min(a, b, c) : far * (far - 1) / sqrt(u * u / (a * a) + v * v / (b * b) + w * w / (c * c));
  } };
}

/** A tapered limb of clay between two points, as thick as `ra` at the first and `rb` at the second. */
function limb(bone: number, soft: number, a: Point, b: Point, ra: number, rb: number): Lump {
  const [ax, ay, az] = a, bx = b[0] - ax, by = b[1] - ay, bz = b[2] - az;
  const l2 = bx * bx + by * by + bz * bz, rr = ra - rb, a2 = l2 - rr * rr, il2 = 1 / l2;
  return { bone, soft, away: (x, y, z) => {
    const px = x - ax, py = y - ay, pz = z - az, s = px * bx + py * by + pz * bz, t = s - l2;
    const qx = px * l2 - bx * s, qy = py * l2 - by * s, qz = pz * l2 - bz * s, x2 = qx * qx + qy * qy + qz * qz;
    const y2 = s * s * l2, z2 = t * t * l2, k = Math.sign(rr) * rr * rr * x2;
    if (Math.sign(t) * a2 * z2 > k) return sqrt(x2 + z2) * il2 - rb;
    if (Math.sign(s) * a2 * y2 < k) return sqrt(x2 + y2) * il2 - ra;
    return (sqrt(x2 * a2 * il2) + s * rr) * il2 - ra;
  } };
}

/** A run of tapered limbs through points `[x, y, z, thickness]`, each on its own bone. */
const run = (bones: readonly number[], soft: number, path: readonly (readonly [number, number, number, number])[]): Lump[] =>
  path.slice(1).map((to, k) => { const from = path[k]!; return limb(bones[min(k, bones.length - 1)]!, soft, [from[0], from[1], from[2]], [to[0], to[1], to[2]], from[3], to[3]); });

/** Smooth noise, 0 to 1, the same every time. */
function noise(x: number, y: number, z: number): number {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = x - xi, yf = y - yi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
  const at = (a: number, b: number, c: number) => { let n = Math.imul(a + xi, 374761393) + Math.imul(b + yi, 668265263) + Math.imul(c + zi, 1274126177); n = Math.imul(n ^ (n >>> 13), 1103515245); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
  const x0 = (b: number, c: number) => at(0, b, c) * (1 - u) + at(1, b, c) * u;
  return (x0(0, 0) * (1 - v) + x0(1, 0) * v) * (1 - w) + (x0(0, 1) * (1 - v) + x0(1, 1) * v) * w;
}
/** A number 0 to 1 for a whole number, the same every time. */
const chance = (k: number): number => noise(k * 7.31 + .5, k * 3.17 + 40.5, 11.5);

/** Lumps melted together. `near` keeps only the lumps that matter within `r` of a point, for speed, until it is asked for a point outside. */
function melt(lumps: readonly Lump[]) {
  let active = lumps, cx = 0, cy = 0, cz = 0, held = -1;
  const near = (x: number, y: number, z: number, r: number): void => {
    if (r === Infinity) { active = lumps; held = -1; return; }
    if (hypot(x - cx, y - cy, z - cz) + r <= held) return;
    held = r * 1.6; cx = x; cy = y; cz = z;
    active = lumps.filter((l) => l.away(x, y, z) < held * 1.4 + l.soft + 3);
  };
  const field: Field = (x, y, z) => {
    let d = 1e3;
    for (const { soft, away } of active) {
      const e = away(x, y, z), h = max(soft - abs(d - e), 0);
      d = min(d, e) - h * h * .25 / soft;
    }
    return d;
  };
  return { field, near, lumps: () => active };
}

/** `a` with `b` carved out of it, the edge rounded by `soft`. */
const carve = (a: number, b: number, soft: number): number => { const h = max(soft - abs(a + b), 0); return max(a, -b) + h * h * .25 / soft; };

function slope(field: Field, x: number, y: number, z: number, e = .4): THREE.Vector3 {
  return new THREE.Vector3(field(x + e, y, z) - field(x - e, y, z), field(x, y + e, z) - field(x, y - e, z), field(x, y, z + e) - field(x, y, z - e));
}

/** One skin over a field (naive surface nets): a point in every cell the surface crosses, joined to its neighbours' points. */
function drape(field: Field, near: (x: number, y: number, z: number, r: number) => void, low: Point, high: Point, cell: number) {
  const n = low.map((l, k) => Math.ceil((high[k]! - l) / cell) + 1) as [number, number, number];
  const [nx, ny, nz] = n, sx = 1, sy = nx, sz = nx * ny, B = 6, half = (B - 1) / 2 * cell, r = half * 1.74;
  const values = new Float32Array(nx * ny * nz).fill(1);
  for (let bz = 0; bz < nz; bz += B) for (let by = 0; by < ny; by += B) for (let bx = 0; bx < nx; bx += B) {
    const cx = low[0] + bx * cell + half, cy = low[1] + by * cell + half, cz = low[2] + bz * cell + half;
    near(cx, cy, cz, r);
    const middle = field(cx, cy, cz), skip = abs(middle) > r * 1.7 + 3;
    for (let k = bz; k < min(nz, bz + B); k++) for (let j = by; j < min(ny, by + B); j++) for (let i = bx; i < min(nx, bx + B); i++)
      values[i + j * sy + k * sz] = skip ? middle : field(low[0] + i * cell, low[1] + j * cell, low[2] + k * cell);
  }
  near(0, 0, 0, Infinity);
  const at = new Int32Array(nx * ny * nz).fill(-1), points: number[] = [], faces: number[] = [];
  const corner = [0, sx, sy, sx + sy, sz, sx + sz, sy + sz, sx + sy + sz];
  const edges = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]] as const;
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const o = i + j * sy + k * sz;
    let count = 0, x = 0, y = 0, z = 0, inside = 0;
    for (const c of corner) if (values[o + c]! < 0) inside++;
    if (inside === 0 || inside === 8) continue;
    for (const [p, q] of edges) {
      const a = values[o + corner[p]!]!, b = values[o + corner[q]!]!;
      if ((a < 0) === (b < 0)) continue;
      const t = a / (a - b);
      x += (p & 1) + t * ((q & 1) - (p & 1)); y += (p >> 1 & 1) + t * ((q >> 1 & 1) - (p >> 1 & 1)); z += (p >> 2) + t * ((q >> 2) - (p >> 2));
      count++;
    }
    at[o] = points.length / 3;
    points.push(low[0] + (i + x / count) * cell, low[1] + (j + y / count) * cell, low[2] + (k + z / count) * cell);
  }
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const o = i + j * sy + k * sz, here = values[o]! < 0;
    for (const [d, u, v] of [[sx, sy, sz], [sy, sz, sx], [sz, sx, sy]] as const) {
      if (values[o + d]! < 0 === here) continue;
      const a = at[o]!, b = at[o - u]!, c = at[o - u - v]!, e = at[o - v]!;
      if (here) faces.push(a, b, c, a, c, e); else faces.push(a, c, b, a, e, c);
    }
  }
  return { points, faces };
}

/** A skin's points while it is put together: where each is, how it is coloured, and what it follows. */
class Skin {
  readonly position: number[] = [];
  readonly normal: number[] = [];
  readonly color: number[] = [];
  readonly coat: number[] = [];
  /** How far inside the bare bone, the first wound and the second a point lies, and how deep its scales are cut. */
  readonly hide: number[] = [];
  readonly shade: number[] = [];
  /** Where each point lay before anything tore the hide: its scales are cut by this, so a healed wound shows none of its seams. */
  readonly rest: number[] = [];
  count = 0;
  readonly bones: number[] = [];
  readonly weights: number[] = [];
  /** Where each point moves, and how its normal turns, as each of the two wounds closes. */
  readonly heal: readonly [number[], number[]] = [[], []];
  readonly healNormal: readonly [number[], number[]] = [[], []];
  readonly index: number[] = [];

  /**
   * A point: its colour and gloss, its wounds and scales (`hide`), how open the air is over it (`shade`), and, where it lies
   * in a wound, where it stands once that wound has healed.
   */
  add(p: THREE.Vector3, n: THREE.Vector3, color: THREE.Color, metal: number, glow: number, hide: readonly [number, number, number, number], shade: number, follow: Follow, healed?: { readonly wound: 0 | 1; readonly p: THREE.Vector3; readonly n: THREE.Vector3; readonly shade: number }): number {
    this.position.push(p.x, p.y, p.z);
    this.normal.push(n.x, n.y, n.z);
    this.color.push(color.r, color.g, color.b);
    this.coat.push(metal, glow);
    this.hide.push(...hide);
    this.shade.push(shade, healed?.shade ?? shade);
    this.rest.push((healed?.p ?? p).x, (healed?.p ?? p).y, (healed?.p ?? p).z);
    for (let k = 0; k < 4; k++) { this.bones.push(follow[k]?.[0] ?? 0); this.weights.push(follow[k]?.[1] ?? 0); }
    for (const k of [0, 1] as const) {
      const to = healed?.wound === k ? healed : undefined;
      this.heal[k].push(to ? to.p.x - p.x : 0, to ? to.p.y - p.y : 0, to ? to.p.z - p.z : 0);
      this.healNormal[k].push(to ? to.n.x - n.x : 0, to ? to.n.y - n.y : 0, to ? to.n.z - n.z : 0);
    }
    return this.count++;
  }

  /**
   * A tapered tube along a curve: a tooth, a claw, a spine, a rib, a sinew. `wide` is the way its broad side lies and
   * `flat` how thin it is the other way.
   */
  horn(path: readonly Point[], thick: (t: number) => number, look: (t: number) => readonly [color: THREE.Color, metal?: number, glow?: number], follow: Follow | ((t: number) => Follow),
    { rings = 6, sides = 7, wide = [.31, .2, .93] as Point, flat = 1 } = {}): void {
    const curve = new THREE.CatmullRomCurve3(path.map(vec)), first = this.count, long = curve.getLength(), across = vec(wide);
    for (let i = 0; i <= rings; i++) {
      const t = i / rings, c = curve.getPoint(t), along = curve.getTangent(t), r = thick(t), lean = -(thick(min(1, t + .02)) - thick(max(0, t - .02))) / (.04 * long);
      const a = across.clone().addScaledVector(along, -across.dot(along)).normalize(), b = along.clone().cross(a);
      const [color, metal = .04, glow = .06] = look(t), f = typeof follow === 'function' ? follow(t) : follow;
      for (let j = 0; j < sides; j++) {
        const angle = j / sides * 2 * PI, ca = cos(angle), sa = sin(angle);
        const p = c.clone().addScaledVector(a, ca * r).addScaledVector(b, sa * r * flat);
        const n = a.clone().multiplyScalar(ca * flat).addScaledVector(b, sa).normalize().addScaledVector(along, clamp(lean, -2, 2)).normalize();
        this.add(p, n, color, metal, glow, [-9, -99, -99, 0], 1, f);
        if (i === rings) continue;
        const o = first + i * sides, e = o + j, g = o + (j + 1) % sides;
        this.index.push(e, g, e + sides, g, g + sides, e + sides);
      }
    }
  }

  /** Any other solid, already standing where it belongs. */
  solid(geometry: THREE.BufferGeometry, look: (p: THREE.Vector3) => readonly [color: THREE.Color, metal?: number, glow?: number], follow: Follow, kind = -9): void {
    const at = geometry.getAttribute('position'), normal = geometry.getAttribute('normal'), first = this.count;
    for (let k = 0; k < at.count; k++) {
      const p = new THREE.Vector3().fromBufferAttribute(at, k), [color, metal = .04, glow = .06] = look(p);
      this.add(p, new THREE.Vector3().fromBufferAttribute(normal, k), color, metal, glow, [kind, -99, -99, 0], 1, follow);
    }
    for (const k of geometry.index!.array) this.index.push(first + k);
    geometry.dispose();
  }
}

/** The bones a point follows, and by how much, at most four. */
type Follow = readonly (readonly [bone: number, weight: number])[];

/** What a point of the skin follows: the bones of the lumps nearest it, the nearest most. */
function followOf(lumps: readonly Lump[], [x, y, z]: Point, soft: number): Follow {
  const best = new Map<number, number>();
  for (const { bone, away } of lumps) { const d = away(x, y, z); if (d < (best.get(bone) ?? 1e3)) best.set(bone, d); }
  const top = [...best].sort((a, b) => a[1] - b[1]).slice(0, 4), least = top[0]![1];
  const pull = top.map(([bone, d]) => [bone, exp(-(d - least) / soft)] as const), sum = pull.reduce((a, [, w]) => a + w, 0);
  return pull.map(([bone, w]) => [bone, w / sum] as const);
}

// ---- SCP-682 ----------------------------------------------------------------------------------------------------------

/** A turn about y, then z, then x: which way a part faces, how far its nose dips, how far its crown leans to the camera. */
const facing = (yaw: number, dip: number, lean: number): THREE.Quaternion => new THREE.Quaternion().setFromEuler(new THREE.Euler(lean, yaw, dip, 'YZX'));
const WORLD: Frame = { at: new THREE.Vector3(), turn: new THREE.Quaternion() };
const HEAD: Frame = { at: new THREE.Vector3(-30, 42, 25), turn: facing(.42, .17, .12) };
const HINGE: Point = [4, -5, 0];
const JAW: Frame = { at: vec(put(HEAD, HINGE)), turn: HEAD.turn.clone().multiply(facing(0, .38, 0)) };
const EYE: Point = [-10.6, 6, 9.6];

/** Its bones: whose each is, and where it turns. The figure is sculpted as the player sees it: x right, y up from the floor, z toward him. */
const BONES = {
  floor: [null, [0, 0, 0]],
  hips: ['floor', [44, 42, -18]], belly: ['hips', [28, 46, -10]], chest: ['belly', [10, 52, -3]], lungs: ['chest', [12, 46, 0]],
  neck: ['chest', [-6, 58, 8]], nape: ['neck', [-20, 50, 16]], head: ['nape', [-30, 42, 25]], jaw: ['head', put(HEAD, HINGE)], tongue: ['jaw', put(JAW, [-12, 2, 0])], eye: ['head', put(HEAD, EYE)],
  nearArm: ['chest', [-1, 48, 20]], nearFore: ['nearArm', [10, 27, 30]], nearHand: ['nearFore', [-7, 11, 37]],
  farArm: ['chest', [-14, 46, -14]], farFore: ['farArm', [-25, 28, -20]], farHand: ['farFore', [-42, 11, -10]],
  thigh: ['hips', [44, 38, -4]], shin: ['thigh', [27, 21, 10]], foot: ['shin', [40, 9, 9]],
  tail1: ['hips', [54, 38, -22]], tail2: ['tail1', [64, 24, -16]], tail3: ['tail2', [69, 12, -2]], tail4: ['tail3', [64, 8, 14]], tail5: ['tail4', [54, 7, 27]], tail6: ['tail5', [38, 9, 37]],
  chunk: ['chest', [-5, 64, 14]],
} as const satisfies Readonly<Record<string, readonly [string | null, Point]>>;
type BoneName = keyof typeof BONES;
const NAMES = Object.keys(BONES) as BoneName[];
const B = Object.fromEntries(NAMES.map((name, k) => [name, k])) as Readonly<Record<BoneName, number>>;

const paint = (hex: number): THREE.Color => new THREE.Color(hex);
const BACK = paint(0x3a5a3a), FLANK = paint(0x86a04c), BELLY = paint(0xdccf98), IVORY = paint(0xfff3cd), ROOT = paint(0x9c7a42);
const RAW = paint(0xb8283f), STEEL = paint(0xb7d4df), RUST = paint(0x7a5a4a);

/** The two wounds, each an oval on the side the player sees: its middle, its half-widths, its tilt, and how deep it goes. */
const WOUNDS = [
  { at: [25, 55], size: [16, 13], tilt: -.55, deep: 6.4 },
  { at: [-5, 66], size: [13, 10], tilt: .5, deep: 6 },
] as const;
/** How far inside a wound's torn edge a point of the near side lies, in the figure's units; below zero outside it. */
function tear(which: 0 | 1, x: number, y: number, z: number): number {
  const { at, size, tilt } = WOUNDS[which], px = x - at[0], py = y - at[1], c = cos(tilt), s = sin(tilt);
  if (z < -4 || px * px + py * py > 900) return -20;
  const u = (px * c + py * s) / size[0], v = (py * c - px * s) / size[1];
  return 9 * (1 - hypot(u, v)) + 5 * (noise(x * .27 + 3, y * .27, z * .1) - .5) + 2.4 * (noise(x * .7, y * .7, z * .2 + 9) - .5);
}

let sculpted: Skin | undefined;

/** The whole skin, sculpted once. */
function sculpture(): Skin {
  if (sculpted) return sculpted;
  const skin = new Skin();
  const both = (make: (side: number) => Lump[]): Lump[] => [...make(1), ...make(-1)];
  const h = (p: Point) => put(HEAD, p), j = (p: Point) => put(JAW, p);

  // The body: a hump over the shoulders twice as high as the head, a neck like a landslide, and a tail that comes round.
  const trunk: Lump[] = [
    egg(B.chest, 12, WORLD, [4, 63, -3], [27, 26, 24], [0, 0, .25]),
    egg(B.lungs, 12, WORLD, [13, 46, -2], [30, 27, 23], [0, .2, -.1]),
    egg(B.belly, 12, WORLD, [30, 42, -10], [24, 22, 20]),
    egg(B.hips, 12, WORLD, [44, 43, -18], [19, 21, 17]),
    ...run([B.neck, B.nape, B.head], 12, [[-4, 58, 6, 23], [-19, 50, 17, 18.5], [-30, 43, 25, 14], [-27, 42, 24, 13]]),
    egg(B.neck, 10, WORLD, [-15, 38, 20], [15, 14, 12], [0, .4, .5]),
    ...run([B.tail1, B.tail2, B.tail3, B.tail4, B.tail5, B.tail6], 7, [[50, 40, -20, 15], [63, 25, -17, 12], [68, 12, -3, 10], [64, 8, 14, 8.4], [54, 7, 27, 6.6], [44, 7, 34, 5], [36.5, 11, 38, 3.8], [34, 19, 39, 2.8], [38, 27, 38, 1.9], [46, 31, 37, .6]]),
  ];
  const legs: Lump[] = [
    egg(B.nearArm, 9, WORLD, [0, 47, 19], [15, 19, 12], [0, 0, -.35]),
    ...run([B.nearArm, B.nearFore], 5, [[1, 42, 22, 12.5], [10, 27, 30, 10], [-7, 11, 37, 8]]),
    egg(B.nearHand, 5, WORLD, [-12, 6.6, 40], [11.5, 6, 10]),
    egg(B.farArm, 9, WORLD, [-14, 46, -12], [13, 17, 10]),
    ...run([B.farArm, B.farFore], 5, [[-14, 44, -14, 12], [-25, 28, -20, 9.4], [-42, 11, -10, 7.6]]),
    egg(B.farHand, 5, WORLD, [-48, 6.4, -7], [11, 5.8, 9.4]),
    egg(B.thigh, 9, WORLD, [41, 33, 0], [17, 20, 13], [0, 0, .3]),
    ...run([B.thigh, B.shin], 5, [[40, 32, 3, 13], [27, 21, 10, 9], [40, 9, 9, 6.6]]),
    egg(B.foot, 5, WORLD, [31, 5.4, 14], [11.5, 5.2, 8.6]),
  ];
  /** Toes fan from a paw; each ends in a claw. */
  const claws: (readonly [bone: number, from: Point, to: Point, size: number])[] = [];
  const paw = (bone: number, [x, y, z]: Point, fan: readonly number[], size: number) => fan.forEach((angle) => {
    const c = -cos(angle), s = sin(angle), knuckle: Point = [x + c * 7 * size, y + 2.2, z + s * 7 * size], tip: Point = [x + c * 15 * size, 4, z + s * 15 * size];
    legs.push(limb(bone, 2.2, knuckle, tip, 4.3 * size, 3.5 * size));
    claws.push([bone, tip, [x + c * 27 * size, .3, z + s * 27 * size], 3.3 * size]);
  });
  paw(B.nearHand, [-12, 5, 40], [-.55, .02, .6, 1.2], 1.05);
  paw(B.farHand, [-48, 5, -7], [-.6, -.05, .5, 1.05], 1);
  paw(B.foot, [31, 4.6, 14], [-.3, .25, .8, 1.35], .9);

  // The skull: a crocodile's, long and flat, with a frown over the eyes, and the jaw's muscle bulging behind the cheek.
  const skull: Lump[] = [
    egg(B.head, 7, HEAD, [3, 6, 0], [16, 11.5, 14]),
    egg(B.head, 6, HEAD, [-22, 2.4, 0], [25, 6.4, 9.2]),
    limb(B.head, 5, h([-9, 7, 0]), h([-41, 3.2, 0]), 7, 4.2),
    egg(B.head, 3, HEAD, [-48, 4, 0], [6.4, 4.8, 6.6]),
    limb(B.head, 2.4, h([-51.5, 2.4, 0]), h([-54, -2.6, 0]), 3.6, 2),
    ...both((s) => [
      limb(B.head, 3, h([-2, .4, 10.6 * s]), h([-42, -.6, 5.6 * s]), 4.2, 2.9),
      egg(B.head, 3, HEAD, [-38, .4, 6.4 * s], [5.4, 4.4, 2.8]),
      limb(B.head, 1.4, h([-14, 13, 3.8 * s]), h([-43, 7.6, 2.6 * s]), 1.5, 1.2),
      limb(B.head, 1.8, h([-17, .8, 11.2 * s]), h([7, -1.6, 13.6 * s]), 2.2, 4.2),
      egg(B.head, 6, HEAD, [10, -3, 9.6 * s], [10, 12, 6.4]),
    ]),
  ];
  const sockets: Lump[] = both((s) => [
    egg(B.head, 1.4, HEAD, [-10, 5.6, 12.4 * s], [5.6, 4.2, 5.4], [0, 0, -.3]),
    egg(B.head, 1, HEAD, [-26, 5.6, 9.4 * s], [6.4, 2.2, 3.4], [0, 0, -.06]),
    egg(B.head, 1, HEAD, [-51, 7.6, 3.8 * s], [3, 2, 2.6]),
  ]);
  // The frown stands out over the eyes, so it is laid on after the sockets are dug.
  const frown = melt(both((s) => [limb(B.head, 2, h([12, 17, 10.4 * s]), h([-6, 10.6, 12 * s]), 4.6, 3.2), limb(B.head, 2, h([-6, 10.6, 12 * s]), h([-21, 5.4, 10.4 * s]), 3.2, 1.6)]));
  // The throat, a hollow behind the tongue that shows when it opens its mouth.
  const throat = egg(B.head, 3, HEAD, [-6, -6.4, 0], [15, 4.6, 7]);
  const jaw: Lump[] = [
    ...both((s) => [limb(B.jaw, 4, j([2, 0, 10 * s]), j([-42, -.6, 4.4 * s]), 5.2, 3.3), egg(B.jaw, 5, JAW, [4, -1, 10.2 * s], [8, 7, 4.6])]),
    egg(B.jaw, 4, JAW, [-45, -.6, 0], [6, 4.2, 6.2]),
    egg(B.jaw, 4, JAW, [-19, -2.6, 0], [24, 3.2, 8]),
  ];

  const flesh = [...trunk, ...legs, ...skull];
  const bulk = melt(flesh), holes = melt([...sockets, throat]), chin = melt(jaw);
  /** The hide before anything tore it. */
  const whole: Field = (x, y, z) => {
    let d = bulk.field(x, y, z);
    if (abs(d) > 4) return d;
    d -= 1.1 * (noise(x * .13, y * .13, z * .13) - .5) + .5 * (noise(x * .31, y * .31, z * .31) - .5);
    if (x > -12 || z < 4) return d;
    d = carve(d, holes.field(x, y, z), 1.2);
    const e = frown.field(x, y, z), k = max(1.6 - abs(d - e), 0);
    return min(d, e) - k * k * .25 / 1.6;
  };
  const torn: Field = (x, y, z) => {
    const d = whole(x, y, z);
    if (abs(d) > 14) return d;
    return d + WOUNDS[0].deep * ease(-.6, 3.2, tear(0, x, y, z)) + WOUNDS[1].deep * ease(-.6, 3.2, tear(1, x, y, z));
  };

  const back = HEAD.turn.clone().invert(), jawBack = JAW.turn.clone().invert(), local = new THREE.Vector3();
  const rag = (x: number, y: number, z: number) => 6 * (noise(x * .22, y * .22 + 30, z * .22) - .5) + 3 * (noise(x * .6, y * .6 + 9, z * .6) - .5);
  /** How far onto bare bone a point of the head lies, and whether it is in the mouth. */
  const baldHead = (x: number, y: number, z: number): readonly [bare: number, grain: number] => {
    const { x: lx, y: ly, z: lz } = local.set(x, y, z).sub(HEAD.at).applyQuaternion(back);
    if (ly < -2 && lx < 10 && lx > -47 && abs(lz) < 9.5 + .1 * lx) return [-9, -1];
    if (holes.field(x, y, z) < 1) return [6, 1];
    return [min(3 - lx - .5 * ly, 9.6 + .05 * (-lx - 10) - ly) + rag(x, y, z), 1];
  };
  const baldJaw = (x: number, y: number, z: number): readonly [bare: number, grain: number] => {
    const { x: lx, y: ly, z: lz } = local.set(x, y, z).sub(JAW.at).applyQuaternion(jawBack);
    if (ly > -.5 && lx > -43 && abs(lz) < 7.4 + .1 * lx) return [-9, -1];
    return [min(-lx - 10, ly + 4) + rag(x, y, z), 1];
  };

  /** How open the air is over a point: dark in a crease, light on a ridge. */
  const open = (field: Field, p: THREE.Vector3, n: THREE.Vector3) => {
    let shut = 0;
    for (const [far, w] of [[2, .3], [5, .35], [11, .35]] as const) shut += w * clamp((far - field(p.x + n.x * far, p.y + n.y * far, p.z + n.z * far)) / far);
    return 1 - .85 * shut;
  };
  const tint = new THREE.Color();
  type Part = { readonly field: Field; readonly sound: Field; readonly clay: ReturnType<typeof melt>; readonly low: Point; readonly high: Point; readonly cell: number; keep(x: number, y: number, z: number): boolean; bald(x: number, y: number, z: number): readonly [number, number] };
  /** Brings a point onto a surface, and says which way that surface faces there. */
  const settle = (field: Field, p: THREE.Vector3, steps: number): THREE.Vector3 => {
    for (let step = 0; step < steps; step++) { const g = slope(field, p.x, p.y, p.z); p.addScaledVector(g, -field(p.x, p.y, p.z) * .8 / max(.3, g.lengthSq())); }
    return slope(field, p.x, p.y, p.z).normalize();
  };
  const cover = ({ field, sound, clay, low, high, cell, keep, bald }: Part) => {
    const { points, faces } = drape(field, clay.near, low, high, cell), at: number[] = [];
    for (let k = 0; k < points.length; k += 3) {
      const p = new THREE.Vector3(points[k]!, points[k + 1]!, points[k + 2]!);
      if (!keep(p.x, p.y, p.z)) { at.push(-1); continue; }
      clay.near(p.x, p.y, p.z, 12);
      const n = settle(field, p, 1), follow = followOf(clay.lumps(), [p.x, p.y, p.z], 4), first = follow[0]![0];
      // The far side of the trunk is never seen: it turns to the player and back, and no further.
      if (n.z < -.75 && first <= B.head) { at.push(-1); continue; }
      const tears = [tear(0, p.x, p.y, p.z), tear(1, p.x, p.y, p.z)] as const, wound = tears[0] > tears[1] ? 0 : 1;
      const [bare, grain] = first === B.head || first === B.jaw ? bald(p.x, p.y, p.z) : [-9, 1], shade = open(clay.field, p, n);
      let m = n, healed: Parameters<Skin['add']>[8];
      if (field !== sound && tears[wound] > -.6) {
        const q = p.clone();
        m = settle(sound, q, 4);
        healed = { wound, p: q, n: m, shade: open(clay.field, q, m) };
      }
      const patch = noise(p.x * .09 + 7, p.y * .09, p.z * .09) - .5;
      tint.copy(BELLY).lerp(FLANK, ease(-.6, .05, m.y + patch * .5)).lerp(BACK, ease(.25, .95, m.y + patch * .7));
      const cut = grain < 0 ? grain : .3 + .7 * ease(-.35, .5, m.y + 1.4 * (noise(p.x * .06, p.y * .06 + 50, p.z * .06) - .45)) * (first >= B.nearArm && first <= B.foot ? .7 : 1);
      at.push(skin.add(p, n, tint, .04, .06, [bare, ...tears, cut], shade, follow, healed));
    }
    clay.near(0, 0, 0, Infinity);
    for (let k = 0; k < faces.length; k += 3) {
      const a = at[faces[k]!]!, b = at[faces[k + 1]!]!, c = at[faces[k + 2]!]!;
      if (a >= 0 && b >= 0 && c >= 0) skin.index.push(a, b, c);
    }
  };
  /** How far a point lies inside the head's own finer skin: past the cheeks, round the skull. */
  const inHead = (x: number, y: number, z: number) => { const p = local.set(x, y, z).sub(HEAD.at).applyQuaternion(back); return min(4 - p.x, 26 - abs(p.y - 4), 24 - abs(p.z)); };
  cover({ field: torn, sound: whole, clay: bulk, low: [-68, -2, -46], high: [84, 100, 62], cell: 1.9, keep: (x, y, z) => inHead(x, y, z) < 3.6, bald: baldHead });
  cover({ field: whole, sound: whole, clay: bulk, low: [-86, 12, 4], high: [-20, 72, 66], cell: 1.05, keep: (x, y, z) => inHead(x, y, z) > -2.4, bald: baldHead });
  cover({ field: chin.field, sound: chin.field, clay: chin, low: [-84, 0, 6], high: [-8, 50, 66], cell: 1.1, keep: () => true, bald: baldJaw });
  bulk.near(0, 0, 0, Infinity);

  /** Where a line from outside meets the unhurt hide, `under` units below it. */
  const onto = (from: THREE.Vector3, way: THREE.Vector3, under = 0): THREE.Vector3 => {
    const p = from.clone();
    for (let step = 0; step < 70; step++) { const d = whole(p.x, p.y, p.z); if (d < .08) break; p.addScaledVector(way, max(.12, d * .7)); }
    return under === 0 ? p : p.addScaledVector(slope(whole, p.x, p.y, p.z).normalize(), -under);
  };
  const flat = (v: THREE.Vector3): Point => [v.x, v.y, v.z];
  const followAt = (p: THREE.Vector3) => followOf(flesh, flat(p), 4);

  // Far too many teeth.
  const bite = (frame: Frame, bone: number, sign: number, lip: readonly Point[], count: number) => {
    const line = new THREE.CatmullRomCurve3(lip.map(vec));
    for (let k = 0; k < count; k++) {
      const p = line.getPoint(k / (count - 1)), big = 3 + 3.6 * chance(k * 3 + sign) + (k % 5 === 2 ? 3.4 : 0), out = clamp(p.z / 8, -1, 1);
      const lean = (chance(k + 90) - .5) * 2.6;
      skin.horn([put(frame, [p.x, p.y + sign * 1.4, p.z]), put(frame, [p.x + lean * .6, p.y - sign * big * .5, p.z + out * 1.2]), put(frame, [p.x + 1.2 + lean, p.y - sign * big, p.z + out * .7])],
        (t) => (1.4 + big * .08) * (1 - t) ** .7 + .06, (t) => [tint.copy(ROOT).lerp(IVORY, ease(0, .42, t)), .04, .2], [[bone, 1]], { rings: 4, sides: 6 });
    }
  };
  const arch = (z: number, y: number): Point[] => [[-3, y + .8, 11.4 * z], [-14, y, 10.4 * z], [-28, y - .5, 8.2 * z], [-41, y, 6.6 * z], [-50, y + 1, 5.4 * z], [-53.6, y + 1.8, 0]];
  const loop = (y: number, z: number): Point[] => [...arch(z, y), ...arch(-z, y).reverse().slice(1)];
  bite(HEAD, B.head, 1, loop(-1.8, 1), 40);
  bite(JAW, B.jaw, -1, loop(2.2, .86).map(([x, y, z]): Point => [x + 3.4, y, z]), 36);
  skin.horn([j([2, 1, 0]), j([-12, 3.4, 0]), j([-26, 3.6, 0]), j([-35, 5.4, 1])], (t) => 6 * (1 - .6 * t * t) * sqrt(max(0, 1 - t ** 8)), (t) => [tint.copy(RAW).multiplyScalar(.45 + .5 * t), .04, .12], (t) => [[B.jaw, 1 - ease(.3, .7, t)], [B.tongue, ease(.3, .7, t)]], { rings: 10, sides: 10, wide: [.4, 0, .9], flat: .42 });
  // The sinews of its cheeks, that stretch as the jaw drops.
  for (let k = 0; k < 5; k++) {
    const x = -3.4 - k * 2.9, from = h([x, .2, 13.2 - k * .5]), to = j([x + 1.2 * chance(k) - .4, 1.6, 12 - k * .55]);
    skin.horn([from, [(from[0] + to[0]) / 2 + .5, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2 + .2], to], (t) => (1.9 - k * .2) * (.42 + 2.3 * (t - .5) ** 2), (t) => [tint.copy(RAW).multiplyScalar(.7 + .7 * abs(t - .5)), .04, .2], (t) => [[B.head, 1 - t], [B.jaw, t]], { rings: 8, sides: 6 });
  }
  // The eye: small, and burning.
  skin.solid(new THREE.SphereGeometry(2.7, 16, 12).applyQuaternion(HEAD.turn).translate(...h(EYE)), () => [paint(0xff7a14), .04, 1.2], [[B.eye, 1]], -99);

  for (const [bone, from, to, size] of claws) skin.horn([from, [(from[0] + to[0]) / 2, 5.4, (from[2] + to[2]) / 2], to], (t) => size * (1 - t) ** .6 + .08, (t) => [tint.copy(ROOT).lerp(IVORY, ease(.1, .6, t)), .04, .1], [[bone, 1]], { rings: 6, sides: 8 });

  // Its ribs, in the wound that never quite closes.
  for (let k = 0; k < 5; k++) {
    const path: Point[] = [], x = 11 + k * 6.6;
    for (let s = 0; s <= 6; s++) path.push(flat(onto(new THREE.Vector3(x + 7 * sin(s / 6 * PI * .8) - s * .4, 73 - k * 2.6 - s * 5.6, 60), new THREE.Vector3(0, 0, -1), 2.9)));
    skin.horn(path, (t) => 1.9 + .5 * abs(t - .5), (t) => [tint.copy(IVORY).lerp(ROOT, .5 * abs(2 * t - 1)), .04, .14], (t) => followAt(vec(path[Math.round(t * 6)]!)), { rings: 14, sides: 8, wide: [1, 0, 0], flat: .8 });
  }

  // Its spines: two rows of broken plates from the nape over the hump and down the tail.
  const ridge = new THREE.CatmullRomCurve3(([[-22, 50, 19], [-8, 60, 8], [6, 64, -2], [24, 52, -8], [42, 46, -17], [55, 36, -20], [64, 24, -16], [68, 12, -3], [64, 8, 14], [54, 7, 27], [44, 7, 34], [36, 11, 38]] as Point[]).map(vec));
  const count = 19;
  for (let k = 0; k < count; k++) for (const side of [-1, 1]) {
    const t = clamp((k + (side > 0 ? .5 : 0)) / count), c = ridge.getPoint(t), along = ridge.getTangent(t);
    const up = new THREE.Vector3(0, 1, 0).addScaledVector(along, -along.y).normalize(), cross = along.clone().cross(up);
    const size = (15 * exp(-(((t - .24) / .17) ** 2)) + 7 * exp(-(((t - .5) / .25) ** 2)) + 3 * (1 - t)) * (.55 + .8 * chance(k * 2 + side + 5));
    const out = up.clone().addScaledVector(cross, side * .42).normalize(), p = onto(c.clone().addScaledVector(out, 44), out.clone().negate());
    const at = (far: number, lag: number) => flat(p.clone().addScaledVector(out, size * far).addScaledVector(along, size * lag));
    const broken = chance(k * 5 + side * 2 + 3) > .76 ? .6 : 1;
    skin.horn([flat(p.clone().addScaledVector(out, -2.6)), at(.55, .1), at(1, .5)], (s) => s > .99 ? .1 : (1.6 + size * .3) * (1 - s * broken) ** .75 + .1, (s) => [tint.copy(BACK).lerp(IVORY, ease(.3, 1, s) * .9), .04, .08], followAt(p), { rings: 5, sides: 8, wide: flat(along), flat: .42 });
  }

  // What they tried: harpoons, still in it, and the shackle it walked off with.
  const stuck = (x: number, z: number, way: Point, long: number, thick: number) => {
    const w = vec(way).normalize(), p = onto(new THREE.Vector3(x, 0, z).addScaledVector(w, 110).setY(110 * w.y + 20), w.clone().negate()), end = p.clone().addScaledVector(w, long);
    skin.horn([flat(p.clone().addScaledVector(w, -4)), flat(p.clone().addScaledVector(w, long * .5)), flat(end)], () => thick, (t) => [tint.copy(RUST).lerp(STEEL, ease(.08, .3, t)), .5, .08], followAt(p), { rings: 4, sides: 8 });
    skin.solid(new THREE.TorusGeometry(thick * 2.1, thick * .62, 7, 14).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), w)).translate(end.x + w.x * thick * 2, end.y + w.y * thick * 2, end.z), () => [STEEL, .5, .08], followAt(p));
    skin.horn([flat(p.clone().addScaledVector(w, -1)), flat(p.clone().addScaledVector(w, 2.6))], (t) => thick * 2.5 * (1 - t * .7), (t) => [tint.copy(RAW).multiplyScalar(.5).lerp(FLANK, .75 * t), .04, .08], followAt(p), { rings: 4, sides: 10 });
    // Its cable, cut.
    const ring = end.clone().addScaledVector(w, thick * 3.4);
    skin.horn([flat(ring), [ring.x + 3.4, ring.y - 4, ring.z + 1], [ring.x + 2.4, ring.y - 10, ring.z + 2], [ring.x + 4.4, ring.y - long * .5, ring.z + 1]], () => .62, () => [tint.copy(STEEL).multiplyScalar(.45), .4, .05], followAt(p), { rings: 9, sides: 5 });
  };
  stuck(26, -6, [.74, .66, .05], 34, 1.15);
  stuck(40, 0, [.72, .42, .55], 22, 1.15);

  const wrist = vec(BONES.nearHand[1] as Point).lerp(vec(BONES.nearFore[1] as Point), .3), arm = vec(BONES.nearFore[1] as Point).sub(vec(BONES.nearHand[1] as Point)).normalize();
  const cuff = new THREE.LatheGeometry(([[9.2, -3], [10.7, -2.9], [11.1, -2], [10.7, -1.2], [10.7, 1.2], [11.1, 2], [10.7, 2.9], [9.2, 3]] as const).map(([r, y]) => new THREE.Vector2(r, y)), 24);
  const about = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), arm);
  skin.solid(cuff.applyQuaternion(about).translate(wrist.x, wrist.y, wrist.z), (p) => [tint.copy(STEEL).lerp(RUST, .55 * noise(p.x * .3, p.y * .3, p.z * .3)), .5, .06], [[B.nearFore, 1]]);
  for (let k = 0; k < 3; k++) skin.solid(new THREE.TorusGeometry(2.1, .7, 6, 12).scale(1.35, 1, 1).rotateX(k % 2 ? 1.35 : .1).rotateZ(-1.2 + .12 * k).translate(wrist.x + 6 + k * .9, wrist.y - 5 - k * 3.9, wrist.z + 9), () => [STEEL, .5, .06], [[B.nearFore, 1]]);

  // What the blow tears off: a lump of hide, kept inside the shoulder until then.
  const [lx, ly, lz] = BONES.chunk[1] as Point, lump = new THREE.SphereGeometry(1, 14, 9).scale(7.5, 5, 4.4), knob = lump.getAttribute('position');
  for (let k = 0; k < knob.count; k++) { const f = .75 + .55 * noise(knob.getX(k) * .5 + 3, knob.getY(k) * .5 + 5, knob.getZ(k) * .5); knob.setXYZ(k, knob.getX(k) * f, knob.getY(k) * f, knob.getZ(k) * f); }
  lump.computeVertexNormals();
  skin.solid(lump.translate(lx, ly, lz), (p) => p.z > lz ? [tint.copy(FLANK).lerp(BACK, .4)] : [RAW, .04, .5], [[B.chunk, 1]]);
  sculpted = skin;
  return skin;
}

/** A skinned mesh that measures right wherever it is hung (the cast and the page measure a figure before it is ever drawn). */
class Hide extends THREE.SkinnedMesh {
  override updateWorldMatrix(parents: boolean, children: boolean): void {
    super.updateWorldMatrix(parents, children);
    this.bindMatrixInverse.copy(this.matrixWorld).invert();
  }
}

/**
 * The kit's gloss with what this hide wears over it: scales cut into it, bare bone where it has rotted away with a raw
 * torn edge, wounds whose flesh glows and draws in as they knit (`knit`, how far each has), and the light in its eye.
 */
function hideGloss() {
  const kit = gloss(), { material } = kit, before = material.onBeforeCompile;
  const knit = { value: new THREE.Vector2() }, heat = { value: 0 }, eye = { value: vec(put(HEAD, [EYE[0] - .7, EYE[1], EYE[2] + 2])) };
  const sight = { value: [vec([1, 0, 0]).applyQuaternion(HEAD.turn), vec([0, 1, 0]).applyQuaternion(HEAD.turn)] };
  material.onBeforeCompile = (shader, renderer) => {
    before.call(material, shader, renderer);
    Object.assign(shader.uniforms, { knit, heat, eye, sight });
    shader.vertexShader = `attribute vec4 hide; attribute vec2 shade; attribute vec3 rest; uniform vec2 knit; varying vec4 vHide; varying float vShade; varying vec3 vRest;\n${shader.vertexShader}`
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n vHide = hide; vShade = mix(shade.x, shade.y, clamp((hide.y > hide.z ? knit.x : knit.y) / 12., 0., 1.)); vRest = rest;');
    shader.fragmentShader = `varying vec4 vHide; varying float vShade; varying vec3 vRest; uniform vec2 knit; uniform float heat; uniform vec3 eye, sight[2];
      float dice(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
      float grit(vec3 p) {
        vec3 i = floor(p), f = fract(p); f *= f * (3. - 2. * f);
        return mix(mix(mix(dice(i), dice(i + vec3(1,0,0)), f.x), mix(dice(i + vec3(0,1,0)), dice(i + vec3(1,1,0)), f.x), f.y),
          mix(mix(dice(i + vec3(0,0,1)), dice(i + vec3(1,0,1)), f.x), mix(dice(i + vec3(0,1,1)), dice(i + vec3(1,1,1)), f.x), f.y), f.z);
      }
      // How far a point lies from the crack between two scales, and which scale it is on.
      vec2 scales(vec3 p) {
        vec3 base = floor(p - .5); float first = 9., second = 9., own = 0.;
        for (int k = 0; k < 8; k++) {
          vec3 cell = base + vec3(k & 1, (k >> 1) & 1, k >> 2);
          vec3 d = cell + .5 + .62 * (vec3(dice(cell), dice(cell + 17.), dice(cell + 41.)) - .5) - p;
          float far = dot(d, d);
          if (far < first) { second = first; first = far; own = dice(cell + 5.); } else second = min(second, far);
        }
        return vec2(sqrt(second) - sqrt(first), own);
      }
      float frayed(vec3 p) { return grit(p * 1.1) * .9 + grit(p * 2.7) * .5 - .7; }
      // How high the hide stands: cut into scales, a step above bone and above a wound.
      float height(vec3 p, vec4 h, float skinned) {
        float f = frayed(p), cut = max(h.y - knit.x, h.z - knit.y) + f;
        return skinned * .62 * smoothstep(0., .42, scales(p * .17).x) + 1.2 * (1. - smoothstep(-1.3, .4, h.x + f)) + 1. * (1. - smoothstep(-1.1, .5, cut));
      }
      ${shader.fragmentShader}`
      .replace('#include <color_fragment>', `#include <color_fragment>
        float fray = frayed(vRest);
        float bald = vHide.x + fray, wound = max(vHide.y - knit.x, vHide.z - knit.y) + fray;
        float bone = smoothstep(-.12, .12, bald), maw = 1. - smoothstep(-.35, -.2, vHide.w);
        float edge2 = (1. - bone) * smoothstep(-2.1, -1.7, bald), raw = max(max(smoothstep(-.12, .12, wound), maw), edge2);
        float rot = step(.02, vHide.w) * smoothstep(.6, .68, grit(vRest * .085 + 6.) + .1 * (fray + .2));
        float sore = step(.02, vHide.w) * (1. - bone) * smoothstep(.83, .85, grit(vRest * .085 + 6.) + .16 * fray); raw = max(raw, sore);
        float skinned = (1. - bone) * (1. - raw) * max(0., vHide.w) * (1. - .75 * rot);
        vec2 scale = scales(vRest * .17);
        float crack = 1. - smoothstep(.0, .16, scale.x);
        diffuseColor.rgb *= mix(1., (1. - .42 * crack) * (.88 + .26 * scale.y), skinned);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.10, .07, .075), .62 * rot * (1. - bone));
        float old = grit(vRest * .35), seam = smoothstep(.06, .0, abs(grit(vRest * vec3(.3, .55, .3) + 20.) - .5));
        diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(1., .93, .72), vec3(.5, .33, .14), clamp(.5 * old * old + .55 * seam + .5 * (1. - vShade), 0., 1.)), bone);
        float sinew = grit(vec3(vRest.x * .5 + vRest.y * .5, (vRest.y - vRest.x) * 1.6, vRest.z * .5));
        diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.2, .006, .02), vec3(.86, .1, .13), vShade * vShade * (.45 + .75 * sinew)), raw);
        diffuseColor.rgb *= mix(vec3(.1, .07, .12), vec3(1.), vShade);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        {
          vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition), qx = cross(py, normal), qy = cross(normal, px);
          vec3 rx = dFdx(vRest), ry = dFdy(vRest);
          float size = length(px) / max(1e-5, length(rx)), turn = dot(px, qx), here = height(vRest, vHide, skinned);
          vec3 lean = sign(turn) * size * ((height(vRest + rx, vHide + dFdx(vHide), skinned) - here) * qx + (height(vRest + ry, vHide + dFdy(vHide), skinned) - here) * qy);
          normal = normalize(abs(turn) * normal - lean);
        }`)
      .replace('#include <opaque_fragment>', `
        // No light, and no lit edge, in the hollows of the skull.
        vec3 dug = outgoingLight * mix(.18, 1., smoothstep(.12, .62, vShade));
        float live = diffuse.r, tornIn = smoothstep(-.12, .12, wound);
        vec3 off = vRest - eye;
        dug += live * tornIn * (vec3(1., .05, .12) * (.16 + .5 * heat) * (.4 + .8 * sinew) + vec3(1.6, .34, .2) * (.5 + .9 * heat) * exp(-abs(wound - .5) * 1.5));
        dug += live * bone * vec3(.15, .125, .08) * vShade;
        dug += live * maw * vec3(1., .16, .05) * (.05 + .9 * charge) * vShade;
        dug += live * vec3(1., .26, .03) * (.55 + .9 * charge) * exp(-dot(off, off) / 16.);
        if (vHide.x < -50.) {
          float slit = 1. - smoothstep(.12, .3, abs(dot(off, sight[0])) / max(.05, 1.6 - .28 * pow(dot(off, sight[1]), 2.)));
          dug = mix(live * mix(vec3(1.5, .32, .03), vec3(1.7, .95, .25), exp(-dot(off.xy, off.xy) * .5)), vec3(.05, 0., .01), slit);
        }
        outgoingLight = mix(dug, outgoingLight, flinch);
        #include <opaque_fragment>`);
  };
  return { ...kit, knit, heat };
}

// SCP-682, the Hard-to-Destroy Reptile: a vast, low, rotting crocodile of a thing that hates all life, its long skull half
// bare and full of teeth, its shoulders higher than its head, harpoons still in its back and a shackle on its wrist. The
// owner (2026-12-21): "Why am I fighting some rando when I could be fighting SCP-173 or 682!" At rest it breathes like a
// furnace, works its jaw and watches him, while the wound on its ribs knits itself shut and tears again. It attacks by
// rearing off its forelegs with its jaws a third of its length apart. Struck, a piece of its shoulder flies off, and it
// has grown back before the blow is over.
const reptile: Build = kit => {
  const skin = sculpture(), look = hideGloss(), { body } = kit;
  const den = kit.joint(body);
  const bones = NAMES.map(() => new THREE.Bone()), bone = (name: BoneName) => bones[B[name]]!, at = (name: BoneName) => vec(BONES[name][1] as Point);
  for (const name of NAMES) {
    const [parent] = BONES[name];
    (parent === null ? den : bone(parent as BoneName)).add(bone(name));
    bone(name).position.copy(at(name)).sub(parent === null ? new THREE.Vector3() : at(parent as BoneName));
  }
  const geometry = new THREE.BufferGeometry();
  const floats = (from: readonly number[], size: number) => new THREE.Float32BufferAttribute(from as number[], size);
  for (const [name, from, size] of [['position', skin.position, 3], ['normal', skin.normal, 3], ['color', skin.color, 3], ['coat', skin.coat, 2], ['hide', skin.hide, 4], ['shade', skin.shade, 2], ['rest', skin.rest, 3], ['skinWeight', skin.weights, 4]] as const) geometry.setAttribute(name, floats(from, size));
  geometry.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(skin.bones, 4));
  geometry.setIndex(skin.index);
  geometry.morphTargetsRelative = true;
  geometry.morphAttributes.position = skin.heal.map((from) => floats(from, 3));
  geometry.morphAttributes.normal = skin.healNormal.map((from) => floats(from, 3));
  const mesh = new Hide(geometry, look.material);
  mesh.frustumCulled = false;
  den.add(mesh);
  den.updateMatrixWorld(true);
  const skeleton = new THREE.Skeleton(bones);
  mesh.bind(skeleton);
  geometry.addEventListener('dispose', () => { skeleton.dispose(); });

  const pin = (name: BoneName, x: number, y: number, z: number) => { bone(name).rotation.set(x, y, z); };
  const shift = (name: BoneName, x: number, y: number, z: number) => {
    const parent = BONES[name][0];
    bone(name).position.copy(at(name)).sub(parent === null ? new THREE.Vector3() : at(parent as BoneName)).add(new THREE.Vector3(x, y, z));
  };
  const inverse = new THREE.Matrix4(), space = new THREE.Matrix4(), q = new THREE.Quaternion();
  /** Bends a leg so its paw stands at `to`, turned by `paw`, its elbow toward `pole` (null: as it was sculpted). */
  const reach = (upper: BoneName, lower: BoneName, end: BoneName, to: THREE.Vector3, paw: THREE.Euler, pole: THREE.Vector3 | null) => {
    const top = bone(upper).parent!;
    space.copy(inverse).multiply(top.matrixWorld);
    const from = bone(upper).position.clone().applyMatrix4(space), turn = new THREE.Quaternion().setFromRotationMatrix(space);
    const thigh = at(lower).sub(at(upper)), calf = at(end).sub(at(lower)), a = thigh.length(), b = calf.length();
    const way = to.clone().sub(from), long = clamp(way.length(), abs(a - b) + .1, a + b - .1);
    way.normalize();
    const bend = (pole ?? thigh).clone(); bend.addScaledVector(way, -bend.dot(way)).normalize();
    const along = (a * a + long * long - b * b) / (2 * long), knee = from.clone().addScaledVector(way, along).addScaledVector(bend, sqrt(max(0, a * a - along * along)));
    const foot = from.clone().addScaledVector(way, long);
    const first = new THREE.Quaternion().setFromUnitVectors(thigh.normalize(), knee.clone().sub(from).normalize());
    const second = new THREE.Quaternion().setFromUnitVectors(calf.normalize(), foot.sub(knee).normalize());
    bone(upper).quaternion.copy(turn.invert()).multiply(first);
    bone(lower).quaternion.copy(first.invert()).multiply(second);
    bone(end).quaternion.copy(second.invert()).multiply(q.setFromEuler(paw));
  };
  const mix = (name: BoneName, to: Point, t: number, lift = 0) => { const p = at(name).lerp(vec(to), t); p.y += lift * sin(PI * t); return p; };

  kit.move((time, attack, hit) => {
    look.charge.value = attack; look.flinch.value = hit * .79;
    // The kit turns, tips and sways every figure about its middle. This one is too wide to be tipped: it stands on its own feet.
    den.quaternion.copy(body.quaternion).invert().multiply(q.setFromEuler(new THREE.Euler(0, .025 * sin(time * .8) + .1 * attack, 0)));
    den.position.set(5 * hit - 4 * attack, 0, 0);

    const breath = .5 - .5 * cos(time * 2.1), heave = breath * (1 - attack), rear = ease(0, 1, attack);
    const cycle = (time / 8.5) % 1, knitting = (.86 * ease(.02, .62, cycle) - .86 * ease(.9, .96, cycle)) * (1 - attack);
    mesh.morphTargetInfluences = [knitting, 1 - ease(.05, .5, hit)];
    look.knit.value.set(knitting * 12.5, 13 * (1 - ease(.02, .5, hit)));
    look.heat.value = .35 + .35 * sin(time * 4.2) * (1 - attack) + .6 * attack + .5 * hit;

    pin('hips', 0, 0, -.36 * rear + .04 * hit); shift('hips', 2 * rear, -3 * rear, 0);
    pin('belly', 0, 0, -.3 * rear);
    pin('chest', .02 * heave, -.1 * rear, -.32 * rear + .012 * heave - .1 * hit);
    bone('lungs').scale.set(1 + .035 * heave + .05 * rear, 1 + .05 * heave + .06 * rear, 1 + .07 * heave + .08 * rear);
    pin('neck', 0, 0, .03 * sin(time * 2.1 - .6) * (1 - attack) - .16 * rear - .2 * hit);
    pin('nape', 0, .05 * sin(time * .9), .02 * sin(time * 2.1 - 1) - .04 * rear - .12 * hit);
    pin('head', .1 * sin(time * .7) * (1 - attack) - .1 * rear + .25 * hit, .07 * sin(time * .9 + .5) + .12 * hit, .035 * sin(time * 1.3) + .8 * rear - .22 * hit);
    const gnash = max(0, sin(time * 1.7)) ** 6 * sin(time * 11);
    bone('jaw').quaternion.setFromAxisAngle(new THREE.Vector3(0, 0, 1).applyQuaternion(HEAD.turn), -.05 + .06 * breath + .07 * gnash + .82 * rear + .3 * hit);
    pin('tongue', 0, .1 * sin(time * 2.3), -.12 * sin(time * 1.9) - .35 * rear);
    bone('eye').scale.setScalar(1 + .3 * rear + .2 * hit);

    [1, 2, 3, 4, 5, 6].forEach((k) => {
      const lag = sin(time * 1.4 - k * .6);
      pin(`tail${k}` as BoneName, 0, .02 * k * lag * (1 - rear) - .12 * rear, (k === 1 ? .36 * rear : 0) + (k > 4 ? .09 * lag - .2 * rear : 0));
    });
    // The lump the blow tears off goes up and back, and is gone.
    const flown = 1 - hit;
    shift('chunk', -26 * flown * ease(0, .1, hit), 34 * flown - 40 * flown * flown, 26 * ease(0, .1, hit));
    bone('chunk').rotation.set(3 * flown, 0, 5 * flown);
    bone('chunk').scale.setScalar(max(.001, ease(.02, .35, hit)));

    den.updateMatrixWorld(true);
    inverse.copy(den.matrixWorld).invert();
    const low = new THREE.Vector3(.5, -1, .5);
    const flat = new THREE.Euler();
    reach('nearArm', 'nearFore', 'nearHand', mix('nearHand', [-46, 52, 46], rear, 6), new THREE.Euler(-.2 * rear, .2 * rear, -.5 * rear), rear > .02 ? at('nearFore').sub(at('nearArm')).lerp(low.multiplyScalar(20), rear) : null);
    reach('farArm', 'farFore', 'farHand', mix('farHand', [-62, 72, -20], rear, 8), new THREE.Euler(0, 0, -.7 * rear), rear > .02 ? at('farFore').sub(at('farArm')).lerp(new THREE.Vector3(4, -20, -8), rear) : null);
    reach('thigh', 'shin', 'foot', at('foot'), flat, null);
    den.updateMatrixWorld(true);
  });
};

/** By kind, the key behind `enemy/` and `beast_`. */
export const ACT_THREE_ELITES: Readonly<Record<string, Build>> = { a3_scp_682: reptile };
