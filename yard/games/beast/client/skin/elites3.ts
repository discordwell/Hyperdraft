import * as THREE from 'three';
import type { Build, Point } from './kit.ts';
import { gloss } from './kit.ts';

// Act 3's Hard rooms' famous SCPs (BRIEF 5.69; LN703, LN709): SCP-079, SCP-035, SCP-682, in the 3D cast (the figure pass, 2026-12-21).

const { abs, cos, exp, max, min, sin, sqrt, PI } = Math;
const length = (x: number, y: number, z = 0): number => sqrt(x * x + y * y + z * z);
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

/** A number 0 to 1 for a point of a whole-number grid, the same every time. */
function roll(x: number, y: number, z: number): number {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177);
  n = Math.imul(n ^ (n >>> 13), 1103515245);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}
/** Smooth noise, 0 to 1, the same every time. */
function noise(x: number, y: number, z: number): number {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), xf = x - i, yf = y - j, zf = z - k;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf), u1 = 1 - u, v1 = 1 - v;
  const low = (roll(i, j, k) * u1 + roll(i + 1, j, k) * u) * v1 + (roll(i, j + 1, k) * u1 + roll(i + 1, j + 1, k) * u) * v;
  const high = (roll(i, j, k + 1) * u1 + roll(i + 1, j, k + 1) * u) * v1 + (roll(i, j + 1, k + 1) * u1 + roll(i + 1, j + 1, k + 1) * u) * v;
  return low * (1 - w) + high * w;
}
/** A number 0 to 1 for a whole number, the same every time. */
const chance = (k: number): number => noise(k * 7.31 + .5, k * 3.17 + 40.5, 11.5);

/** Lumps melted together. `near` keeps only the lumps that matter within `r` of a point, for speed, until it is asked for a point outside. */
function melt(lumps: readonly Lump[]) {
  let active = lumps, cx = 0, cy = 0, cz = 0, held = -1, region = lumps, wx = 0, wy = 0, wz = 0, wide = -1;
  const within = (from: readonly Lump[], x: number, y: number, z: number, r: number) => from.filter((l) => l.away(x, y, z) < r * 1.4 + l.soft + 3);
  const near = (x: number, y: number, z: number, r: number): void => {
    if (r === Infinity) { active = lumps; held = -1; return; }
    if (length(x - cx, y - cy, z - cz) + r <= held) return;
    held = r * 1.5 + 1; cx = x; cy = y; cz = z;
    if (length(x - wx, y - wy, z - wz) + held > wide) { wide = held + 14; wx = x; wy = y; wz = z; region = within(lumps, x, y, z, wide); }
    active = within(region, x, y, z, held);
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

/** Which way a field rises at a point, and how fast. */
function slope(field: Field, x: number, y: number, z: number, e = .4): THREE.Vector3 {
  const a = field(x + e, y - e, z - e), b = field(x - e, y - e, z + e), c = field(x - e, y + e, z - e), d = field(x + e, y + e, z + e);
  return new THREE.Vector3(a - b - c + d, c + d - a - b, b + d - a - c).multiplyScalar(.25 / e);
}

/**
 * One skin over a field (naive surface nets): a point in every cell the surface crosses, joined to its neighbours' points.
 * Only where `part` says it is this skin's own (above zero, about as far inside as it says).
 */
function drape(field: Field, near: (x: number, y: number, z: number, r: number) => void, part: Field, low: Point, high: Point, cell: number) {
  const n = low.map((l, k) => Math.ceil((high[k]! - l) / cell) + 1) as [number, number, number];
  const [nx, ny, nz] = n, sy = nx, sz = nx * ny, block = 4, half = (block - 1) / 2 * cell, r = half * 1.74;
  const values = new Float32Array(nx * ny * nz).fill(1), busy = new Uint8Array(nx * ny * nz);
  for (let bz = 0; bz < nz; bz += block) for (let by = 0; by < ny; by += block) for (let bx = 0; bx < nx; bx += block) {
    const cx = low[0] + bx * cell + half, cy = low[1] + by * cell + half, cz = low[2] + bz * cell + half;
    if (part(cx, cy, cz) < -r - cell) continue;
    near(cx, cy, cz, r);
    // A block the surface cannot reach is all air or all flesh.
    const middle = field(cx, cy, cz), skip = abs(middle) > r * 1.35 + 1.5;
    for (let k = bz; k < min(nz, bz + block); k++) for (let j = by; j < min(ny, by + block); j++) for (let i = bx; i < min(nx, bx + block); i++) {
      const o = i + j * sy + k * sz;
      values[o] = skip ? middle : field(low[0] + i * cell, low[1] + j * cell, low[2] + k * cell);
      busy[o] = skip ? 0 : 1;
    }
  }
  near(0, 0, 0, Infinity);
  const at = new Int32Array(nx * ny * nz).fill(-1), points: number[] = [], faces: number[] = [];
  const corner = [0, 1, sy, 1 + sy, sz, 1 + sz, sy + sz, 1 + sy + sz], first = [0, 2, 4, 6, 0, 1, 4, 5, 0, 1, 2, 3], last = [1, 3, 5, 7, 2, 3, 6, 7, 4, 5, 6, 7], v = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const o = i + j * sy + k * sz;
    if (busy[o] === 0 && busy[o + corner[7]!] === 0) continue;
    let count = 0, x = 0, y = 0, z = 0, inside = 0;
    for (let c = 0; c < 8; c++) if ((v[c] = values[o + corner[c]!]!) < 0) inside++;
    if (inside === 0 || inside === 8) continue;
    for (let e = 0; e < 12; e++) {
      const p = first[e]!, q = last[e]!, a = v[p]!, b = v[q]!;
      if ((a < 0) === (b < 0)) continue;
      const t = a / (a - b);
      x += (p & 1) + t * ((q & 1) - (p & 1)); y += (p >> 1 & 1) + t * ((q >> 1 & 1) - (p >> 1 & 1)); z += (p >> 2) + t * ((q >> 2) - (p >> 2));
      count++;
    }
    at[o] = points.length / 3;
    points.push(low[0] + (i + x / count) * cell, low[1] + (j + y / count) * cell, low[2] + (k + z / count) * cell);
  }
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const o = i + j * sy + k * sz;
    if (at[o]! < 0) continue;
    const here = values[o]! < 0;
    for (let axis = 0; axis < 3; axis++) {
      const d = axis === 0 ? 1 : axis === 1 ? sy : sz, u = axis === 0 ? sy : axis === 1 ? sz : 1, w = axis === 0 ? sz : axis === 1 ? 1 : sy;
      if (values[o + d]! < 0 === here) continue;
      const a = at[o]!, b = at[o - u]!, c = at[o - u - w]!, e = at[o - w]!;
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
  /** Where each point lay, and which way it faced, before anything tore the hide: a wound heals toward this, and the scales are cut by it. */
  readonly rest: number[] = [];
  readonly restNormal: number[] = [];
  count = 0;
  readonly bones: number[] = [];
  readonly weights: number[] = [];
  readonly index: number[] = [];

  /**
   * A point: its colour and gloss, its wounds and scales (`hide`), how open the air is over it (`shade`), how rotten it is,
   * and, where it lies in a wound, where it stands once that wound has healed.
   */
  add(p: THREE.Vector3, n: THREE.Vector3, color: THREE.Color, metal: number, glow: number, hide: readonly [number, number, number, number], shade: number, follow: Follow, rot = 0, healed?: { readonly p: THREE.Vector3; readonly n: THREE.Vector3; readonly shade: number }): number {
    this.position.push(p.x, p.y, p.z);
    this.normal.push(n.x, n.y, n.z);
    this.color.push(color.r, color.g, color.b);
    this.coat.push(metal, glow);
    this.hide.push(...hide);
    this.shade.push(shade, healed?.shade ?? shade, rot);
    const { p: at, n: up } = healed ?? { p, n };
    this.rest.push(at.x, at.y, at.z);
    this.restNormal.push(up.x, up.y, up.z);
    for (let k = 0; k < 4; k++) { this.bones.push(follow[k]?.[0] ?? 0); this.weights.push(follow[k]?.[1] ?? 0); }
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
  nearest.fill(1e3);
  for (const { bone, away } of lumps) { const d = away(x, y, z); if (d < nearest[bone]!) nearest[bone] = d; }
  const top: [number, number][] = [];
  let least = 0, sum = 0;
  for (let k = 0; k < 4; k++) {
    let best = 0;
    for (let bone = 1; bone < nearest.length; bone++) if (nearest[bone]! < nearest[best]!) best = bone;
    const d = nearest[best]!;
    if (k === 0) least = d;
    if (d - least > soft * 5) break;
    const w = exp(-(d - least) / soft);
    top.push([best, w]); sum += w; nearest[best] = 1e3;
  }
  for (const pull of top) pull[1] /= sum;
  return top;
}
/** How far each bone's nearest lump lies, for `followOf`. */
const nearest = new Float64Array(48);

// ---- SCP-682 ----------------------------------------------------------------------------------------------------------

/** A turn about y, then z, then x: which way a part faces, how far its nose dips, how far its crown leans to the camera. */
const facing = (yaw: number, dip: number, lean: number): THREE.Quaternion => new THREE.Quaternion().setFromEuler(new THREE.Euler(lean, yaw, dip, 'YZX'));
const WORLD: Frame = { at: new THREE.Vector3(), turn: new THREE.Quaternion() };
const HEAD: Frame = { at: new THREE.Vector3(-28, 40, 27), turn: facing(.48, .15, .12) };
const HINGE: Point = [4, -5, 0];
const JAW: Frame = { at: vec(put(HEAD, HINGE)), turn: HEAD.turn.clone().multiply(facing(0, .38, 0)) };
const EYE: Point = [-10.6, 6, 9.6];

/** Its bones: whose each is, and where it turns. The figure is sculpted as the player sees it: x right, y up from the floor, z toward him. */
const BONES = {
  floor: [null, [0, 0, 0]],
  hips: ['floor', [41, 45, -22]], belly: ['hips', [26, 48, -12]], chest: ['belly', [9, 56, -4]], lungs: ['chest', [13, 49, 0]],
  neck: ['chest', [-5, 60, 8]], nape: ['neck', [-19, 50, 18]], head: ['nape', [-29, 40, 27]], jaw: ['head', put(HEAD, HINGE)], tongue: ['jaw', put(JAW, [-12, 2, 0])], eye: ['head', put(HEAD, EYE)],
  nearArm: ['chest', [-2, 49, 20]], nearFore: ['nearArm', [8, 27, 31]], nearHand: ['nearFore', [-9, 11, 38]],
  farArm: ['chest', [-15, 48, -14]], farFore: ['farArm', [-26, 29, -20]], farHand: ['farFore', [-42, 11, -10]],
  thigh: ['hips', [41, 39, -6]], shin: ['thigh', [25, 21, 10]], foot: ['shin', [38, 9, 9]],
  tail1: ['hips', [47, 41, -25]], tail2: ['tail1', [55, 27, -21]], tail3: ['tail2', [58, 12, -5]], tail4: ['tail3', [55, 8, 12]], tail5: ['tail4', [47.5, 7, 25]], tail6: ['tail5', [36, 9, 35]],
  chunk: ['chest', [-7, 71, 16]],
} as const satisfies Readonly<Record<string, readonly [string | null, Point]>>;
type BoneName = keyof typeof BONES;
const NAMES = Object.keys(BONES) as BoneName[];
const B = Object.fromEntries(NAMES.map((name, k) => [name, k])) as Readonly<Record<BoneName, number>>;

const paint = (hex: number): THREE.Color => new THREE.Color(hex);
const BACK = paint(0x3a5a3a), FLANK = paint(0x86a04c), BELLY = paint(0xdccf98), IVORY = paint(0xfff3cd), ROOT = paint(0x9c7a42);
const RAW = paint(0xb8283f), STEEL = paint(0xb7d4df), RUST = paint(0x7a5a4a);

/** The two wounds, each an oval on the side the player sees: its middle, its half-widths, its tilt, and how deep it goes. */
const WOUNDS = [
  { at: [24, 58], size: [16.5, 14], tilt: -.55, deep: 6.4 },
  { at: [-7, 73], size: [13, 10], tilt: .55, deep: 6 },
] as const;
/** How far inside a wound's torn edge a point of the near side lies, in the figure's units; below zero outside it. */
function tear(which: 0 | 1, x: number, y: number, z: number): number {
  const { at, size, tilt } = WOUNDS[which], px = x - at[0], py = y - at[1];
  if (z < -24 || px * px + py * py > 900) return -20;
  const c = cos(tilt), s = sin(tilt);
  const u = (px * c + py * s) / size[0], v = (py * c - px * s) / size[1];
  return 9 * (1 - length(u, v)) - max(0, -5 - z) + 5 * (noise(x * .27 + 3, y * .27, z * .1) - .5) + 2.4 * (noise(x * .7, y * .7, z * .2 + 9) - .5);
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
    egg(B.chest, 12, WORLD, [2, 71, -4], [28, 28, 25], [0, 0, .22]),
    egg(B.lungs, 12, WORLD, [13, 48, -2], [30, 28, 23], [0, .2, -.1]),
    egg(B.belly, 12, WORLD, [28, 45, -12], [24, 23, 20]),
    egg(B.hips, 12, WORLD, [39, 47, -23], [19, 21, 18]),
    ...run([B.neck, B.nape, B.head], 12, [[-3, 60, 6, 24], [-18, 50, 18, 19], [-29, 41, 27, 14.4], [-26, 40, 26, 13]]),
    egg(B.neck, 10, WORLD, [-15, 38, 22], [15, 14, 12], [0, .4, .5]),
    ...run([B.tail1, B.tail2, B.tail3, B.tail4, B.tail5, B.tail6], 7, [[44, 43, -25, 16], [54.5, 27, -22, 13], [57.5, 12, -6, 10.6], [55, 8.6, 12, 8.8], [47.5, 7.2, 25, 7], [39, 7, 33, 5.4], [32.4, 11, 37, 4.2], [30, 18, 38, 3], [31.6, 22, 38, 2.4]]),
  ];
  const legs: Lump[] = [
    egg(B.chest, 9, WORLD, [-2, 49, 19], [15, 20, 12], [0, 0, -.35]),
    ...run([B.nearArm, B.nearFore], 5, [[0, 44, 22, 12.5], [8, 27, 31, 9.4], [-9, 11, 38, 8.4]]),
    egg(B.nearHand, 5, WORLD, [-14, 6.8, 41], [12, 6.2, 10.4]),
    egg(B.chest, 9, WORLD, [-14, 48, -12], [13, 17, 10]),
    ...run([B.farArm, B.farFore], 5, [[-14, 46, -14, 12], [-26, 29, -20, 9.6], [-42, 11, -10, 7.8]]),
    egg(B.farHand, 5, WORLD, [-47, 6.6, -7], [11, 6, 9.4]),
    egg(B.thigh, 9, WORLD, [38, 34, -1], [17, 20, 13], [0, 0, .3]),
    ...run([B.thigh, B.shin], 5, [[38, 33, 2, 13], [25, 21, 10, 9.2], [38, 9, 9, 6.8]]),
    egg(B.foot, 5, WORLD, [29, 5.6, 14], [11.5, 5.4, 8.6]),
  ];
  /** Toes fan from a paw; each ends in a claw. */
  const claws: (readonly [bone: number, from: Point, to: Point, size: number])[] = [];
  const paw = (bone: number, [x, y, z]: Point, fan: readonly number[], size: number) => fan.forEach((angle) => {
    const c = -cos(angle), s = sin(angle), knuckle: Point = [x + c * 7 * size, y + 2.2, z + s * 7 * size], tip: Point = [x + c * 15 * size, 4, z + s * 15 * size];
    legs.push(limb(bone, 2.2, knuckle, tip, 4.3 * size, 3.5 * size));
    claws.push([bone, tip, [x + c * 27 * size, .3, z + s * 27 * size], 3.3 * size]);
  });
  paw(B.nearHand, [-14, 5, 41], [-.55, .02, .6, 1.2], 1.05);
  paw(B.farHand, [-46, 5, -7], [-.6, -.05, .5, 1.05], 1);
  paw(B.foot, [29, 4.8, 14], [-.3, .25, .8, 1.35], .9);

  // The skull: a crocodile's, long and flat, with a frown over the eyes, and the jaw's muscle bulging behind the cheek.
  const skull: Lump[] = [
    egg(B.head, 7, HEAD, [3, 6, 0], [16, 11.5, 14]),
    egg(B.head, 6, HEAD, [-22, 2.4, 0], [25, 6.4, 9.2]),
    limb(B.head, 5, h([-9, 7, 0]), h([-41, 3.2, 0]), 7, 4.2),
    egg(B.head, 3, HEAD, [-48, 4, 0], [6.4, 4.8, 6.6]),
    limb(B.head, 2.4, h([-51.5, 2.4, 0]), h([-53.6, -2, 0]), 3.2, 1.5),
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
  const bulk = melt(flesh), air = melt(flesh), holes = melt([...sockets, throat]), chin = melt(jaw);
  /** The hide before anything tore it. */
  const whole: Field = (x, y, z) => {
    let d = bulk.field(x, y, z);
    if (abs(d) > 4) return d;
    d -= 1.1 * (noise(x * .13, y * .13, z * .13) - .5) + .5 * (noise(x * .31, y * .31, z * .31) - .5);
    if (x > -8 || z < 4) return d;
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
  /** How far onto bare bone a point of the head lies, whether it is inside the mouth, and how raw its muscle shows. */
  type Rot = readonly [bare: number, grain: number, rot: number];
  const sound: Rot = [-9, 1, 0];
  const baldHead = (x: number, y: number, z: number): Rot => {
    const { x: lx, y: ly, z: lz } = local.set(x, y, z).sub(HEAD.at).applyQuaternion(back);
    if (lx > 24 || abs(lz) > 24 || ly < -22) return sound;
    const ragged = rag(x, y, z), muscle = min(lx + 9, -3.4 - ly - .25 * lx, 24 - lx) + .4 * ragged;
    const bare = max(min(3 - lx - .5 * ly, 9.6 + .05 * (-lx - 10) - ly) + ragged, ly > -1 ? 3 - 1.4 * holes.field(x, y, z) : -9);
    return [clamp(min(bare, -muscle, 21 - abs(lz)), -9, 9), ly < -2 && lx < 10 && lx > -47 && abs(lz) < 9.5 + .1 * lx ? -1 : 1, muscle > -2 && 9 - lx - .5 * ly + ragged > 0 ? 1 : 0];
  };
  const baldJaw = (x: number, y: number, z: number): Rot => {
    const { x: lx, y: ly, z: lz } = local.set(x, y, z).sub(JAW.at).applyQuaternion(jawBack);
    return [max(min(-lx - 10, ly + 4) + rag(x, y, z), min(ly + 1.5, -lx - 4)), ly > -.5 && lx > -43 && abs(lz) < 7.4 + .1 * lx ? -1 : 1, lx > -9 ? 1 : 0];
  };

  /** How open the air is over a point: dark in a crease, light on a ridge. */
  const open = (clay: ReturnType<typeof melt>, p: THREE.Vector3, n: THREE.Vector3) => {
    clay.near(p.x + n.x * 6, p.y + n.y * 6, p.z + n.z * 6, 6);
    let shut = 0;
    for (const [far, w] of [[2, .3], [5, .35], [11, .35]] as const) shut += w * clamp((far - clay.field(p.x + n.x * far, p.y + n.y * far, p.z + n.z * far)) / far);
    return 1 - .85 * shut;
  };
  const tint = new THREE.Color();
  type Part = { readonly field: Field; readonly whole: Field; readonly clay: ReturnType<typeof melt>; readonly air: ReturnType<typeof melt>; readonly low: Point; readonly high: Point; readonly cell: number; readonly part: Field; bald(x: number, y: number, z: number): Rot };
  /** Brings a point onto a surface, and says which way that surface faces there. */
  const settle = (field: Field, p: THREE.Vector3, steps: number): THREE.Vector3 => {
    const g = new THREE.Vector3();
    for (let step = 0; step < steps; step++) { g.copy(slope(field, p.x, p.y, p.z)); p.addScaledVector(g, -field(p.x, p.y, p.z) / max(.4, g.lengthSq())); }
    return g.normalize();
  };
  const cover = ({ field, whole: unhurt, clay, air, low, high, cell, part, bald }: Part) => {
    const { points, faces } = drape(field, clay.near, part, low, high, cell), at: number[] = [];
    for (let k = 0; k < points.length; k += 3) {
      const p = new THREE.Vector3(points[k]!, points[k + 1]!, points[k + 2]!);
      if (part(p.x, p.y, p.z) < 0) { at.push(-1); continue; }
      clay.near(p.x, p.y, p.z, 3);
      const n = settle(field, p, 1), follow = followOf(clay.lumps(), [p.x, p.y, p.z], 2.8), first = follow[0]![0];
      const tears = [tear(0, p.x, p.y, p.z), tear(1, p.x, p.y, p.z)] as const, wound = tears[0] > tears[1] ? 0 : 1;
      // The far side of the trunk is never seen: it turns to the player and back, and no further. (Part of a wound's floor faces that way too, but lies deeper.)
      if (n.z < -.75 && first <= B.head && unhurt(p.x, p.y, p.z) > -.5) { at.push(-1); continue; }
      const [bare, grain, rot] = bald(p.x, p.y, p.z), shade = open(air, p, n);
      let m = n, healed: Parameters<Skin['add']>[9];
      if (field !== unhurt && tears[wound] > -.6) {
        const q = p.clone();
        clay.near(p.x, p.y, p.z, 9);
        m = settle(unhurt, q, 4);
        healed = { p: q, n: m, shade: open(air, q, m) };
      }
      const patch = noise(p.x * .09 + 7, p.y * .09, p.z * .09) - .5;
      const limbs = first >= B.nearArm && first <= B.foot;
      tint.copy(BELLY).lerp(FLANK, max(limbs ? .72 : 0, ease(-.6, .05, m.y + patch * .5))).lerp(BACK, ease(.25, .95, m.y + patch * .7));
      const cut = grain < 0 ? grain : .3 + .7 * ease(-.35, .5, m.y + 1.4 * (noise(p.x * .06, p.y * .06 + 50, p.z * .06) - .45)) * (limbs ? .7 : 1);
      at.push(skin.add(p, n, tint, .04, .06, [bare, ...tears, cut], shade, follow, max(rot, noise(m.x * .3 + p.x * .085 + 6, p.y * .085, p.z * .085)), healed));
    }
    clay.near(0, 0, 0, Infinity);
    for (let k = 0; k < faces.length; k += 3) {
      const a = at[faces[k]!]!, b = at[faces[k + 1]!]!, c = at[faces[k + 2]!]!;
      if (a >= 0 && b >= 0 && c >= 0) skin.index.push(a, b, c);
    }
  };
  /** How far a point lies inside the head's own finer skin: past the cheeks, round the skull. */
  const inHead = (x: number, y: number, z: number) => { const p = local.set(x, y, z).sub(HEAD.at).applyQuaternion(back); return min(4 - p.x, 26 - abs(p.y - 4), 24 - abs(p.z)); };
  cover({ field: torn, whole, clay: bulk, air, low: [-64, -2, -48], high: [74, 106, 64], cell: 2.05, part: (x, y, z) => 3.6 - inHead(x, y, z), bald: baldHead });
  cover({ field: whole, whole, clay: bulk, air, low: [-82, 12, 4], high: [-10, 74, 74], cell: 1.1, part: (x, y, z) => inHead(x, y, z) + 2.4, bald: baldHead });
  cover({ field: chin.field, whole: chin.field, clay: chin, air: melt(jaw), low: [-80, 0, 6], high: [-2, 50, 72], cell: 1.1, part: () => 99, bald: baldJaw });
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
      skin.horn([put(frame, [p.x + (p.x < -44 ? 1.6 : 0), p.y + sign * 2.8, p.z * .86]), put(frame, [p.x + lean * .6, p.y - sign * big * .5, p.z + out * 1.2]), put(frame, [p.x + 1.2 + lean, p.y - sign * big, p.z + out * .7])],
        (t) => (1.4 + big * .08) * (1 - t) ** .7 + .06, (t) => [tint.copy(ROOT).lerp(IVORY, ease(0, .42, t)), .04, .2], [[bone, 1]], { rings: 4, sides: 6 });
    }
  };
  const arch = (z: number, y: number): Point[] => [[-3, y + .8, 11.4 * z], [-14, y, 10.4 * z], [-28, y - .5, 8 * z], [-41, y, 6.2 * z], [-49.4, y + .4, 4.6 * z], [-52.4, y + .8, 0]];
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
    const path: Point[] = [], x = WOUNDS[0].at[0] - 14 + k * 6.6;
    for (let s = 0; s <= 6; s++) path.push(flat(onto(new THREE.Vector3(x + 7 * sin(s / 6 * PI * .8) - s * .4, WOUNDS[0].at[1] + 21 - k * 3.4 - s * 6.2, 60), new THREE.Vector3(0, 0, -1), 2.9 + 2.6 * (abs(s - 3) / 3) ** 4)));
    skin.horn(path, (t) => 1.9 + .5 * abs(t - .5), (t) => [tint.copy(IVORY).lerp(ROOT, .5 * abs(2 * t - 1)), .04, .14], (t) => followAt(vec(path[Math.round(t * 6)]!)), { rings: 14, sides: 8, wide: [1, 0, 0], flat: .8 });
  }

  // Its spines: two rows of broken plates from the nape over the hump and down the tail.
  const ridge = new THREE.CatmullRomCurve3(([[-20, 50, 20], [-8, 62, 8], [4, 71, -4], [20, 61, -10], [35, 51, -20], [46, 41, -25], [55.5, 26, -22], [57.5, 12, -6], [55, 8.6, 12], [47.5, 7.2, 25], [39, 7, 33], [32, 11, 37]] as Point[]).map(vec));
  const count = 19;
  for (let k = 0; k < count; k++) for (const side of [-1, 1]) {
    const t = clamp((k + (side > 0 ? .5 : 0)) / count), c = ridge.getPoint(t), along = ridge.getTangent(t);
    const up = new THREE.Vector3(0, 1, 0).addScaledVector(along, -along.y).normalize(), cross = along.clone().cross(up);
    const size = (17.5 * exp(-(((t - .22) / .17) ** 2)) + 7 * exp(-(((t - .5) / .25) ** 2)) + 3 * (1 - t)) * (.55 + .8 * chance(k * 2 + side + 5));
    const out = up.clone().addScaledVector(cross, side * .42).normalize(), p = onto(c.clone().addScaledVector(out, 44), out.clone().negate());
    if (tear(0, p.x, p.y, p.z) > -2.5) continue;
    // Where the blow lays its root bare, it stands in the flesh below.
    const root = p.clone().addScaledVector(out, -2.6);
    if (torn(root.x, root.y, root.z) > 0) root.addScaledVector(out, -6);
    const at = (far: number, lag: number) => flat(p.clone().addScaledVector(out, size * far).addScaledVector(along, size * lag));
    const broken = chance(k * 5 + side * 2 + 3) > .76 ? .6 : 1;
    skin.horn([flat(root), at(.55, .1), at(1, .5)], (s) => s > .99 ? .1 : (1.6 + size * .3) * (1 - s * broken) ** .75 + .1, (s) => [tint.copy(BACK).lerp(IVORY, ease(.3, 1, s) * .9), .04, .08], followAt(p), { rings: 5, sides: 8, wide: flat(along), flat: .42 });
  }

  // What they tried: harpoons, still in it, and the shackle it walked off with.
  const stuck = (x: number, z: number, way: Point, long: number, thick: number) => {
    const w = vec(way).normalize(), p = onto(new THREE.Vector3(x, 0, z).addScaledVector(w, 110).setY(110 * w.y + 20), w.clone().negate()), end = p.clone().addScaledVector(w, long);
    skin.horn([flat(p.clone().addScaledVector(w, -4)), flat(p.clone().addScaledVector(w, long * .5)), flat(end)], () => thick, (t) => [tint.copy(RUST).lerp(STEEL, ease(.08, .3, t)), .5, .08], followAt(p), { rings: 4, sides: 8 });
    skin.solid(new THREE.TorusGeometry(thick * 2.1, thick * .62, 7, 14).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), w)).translate(end.x + w.x * thick * 2, end.y + w.y * thick * 2, end.z), () => [STEEL, .5, .08], followAt(p));
    skin.horn([flat(p.clone().addScaledVector(w, -1)), flat(p.clone().addScaledVector(w, 2.6))], (t) => thick * 2.5 * (1 - t * .7), (t) => [tint.copy(RAW).multiplyScalar(.5).lerp(FLANK, .75 * t), .04, .08], followAt(p), { rings: 4, sides: 10 });
    // Its cable, cut.
    const ring = end.clone().addScaledVector(w, thick * 3.4);
    skin.horn([flat(ring), [ring.x + 3, ring.y - 4, ring.z + 1], [ring.x + 1.6, ring.y - 10, ring.z + 2], [ring.x + 3, ring.y - long * .5, ring.z + 1]], () => .62, () => [tint.copy(STEEL).multiplyScalar(.45), .4, .05], followAt(p), { rings: 9, sides: 5 });
  };
  stuck(25, -8, [.54, .82, .06], 33, 1.15);
  stuck(36, 0, [.56, .55, .55], 20, 1.15);
  // Its tail ends in a spike of bone.
  skin.horn([[30.6, 19, 38], [33.4, 28.5, 38], [39, 38.5, 37.4]], (t) => 4.1 * (1 - t) ** .8 + .08, (t) => [tint.copy(ROOT).lerp(IVORY, ease(0, .4, t)), .04, .1], [[B.tail6, 1]], { rings: 6, sides: 8 });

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

/** The grain's size: points a side, scales a side, and how much of the figure one tile of it covers. */
const GRAIN = { side: 36, cells: 5, tile: 31 };
let ground: Uint8Array<ArrayBuffer> | undefined;

/**
 * The hide's grain, a small solid block that repeats: fine noise, how far each point lies from the crack between two
 * scales, which scale it is on, and coarse noise. Read from a block and not reckoned at every pixel, which a phone cannot do.
 */
function grain(): Uint8Array<ArrayBuffer> {
  if (ground) return ground;
  const { side, cells } = GRAIN, data = new Uint8Array(side ** 3 * 4), wrap = (k: number, n: number) => ((k % n) + n) % n;
  const pip = (k: number) => roll(k, 7 * k + 3, 11);
  const seeds = Array.from({ length: cells ** 3 }, (_, k) => [.5 + .5 * (pip(k) - .5), .5 + .5 * (pip(k + 500) - .5), .5 + .5 * (pip(k + 1000) - .5), pip(k + 1500)] as const);
  const lattice = (n: number, seed: number) => {
    const at = Float32Array.from({ length: n ** 3 }, (_, k) => pip(k + seed));
    return (x: number, y: number, z: number) => {
      const xi = Math.floor(x * n), yi = Math.floor(y * n), zi = Math.floor(z * n), xf = x * n - xi, yf = y * n - yi, zf = z * n - zi;
      let sum = 0;
      for (let c = 0; c < 8; c++) {
        const i = c & 1, j = c >> 1 & 1, k = c >> 2;
        sum += at[wrap(xi + i, n) + wrap(yi + j, n) * n + wrap(zi + k, n) * n * n]! * (i ? xf : 1 - xf) * (j ? yf : 1 - yf) * (k ? zf : 1 - zf);
      }
      return sum;
    };
  };
  const fine = lattice(10, 3000), coarse = lattice(6, 5000);
  for (let k = 0, o = 0; k < side; k++) for (let j = 0; j < side; j++) for (let i = 0; i < side; i++, o += 4) {
    const x = i / side * cells, y = j / side * cells, z = k / side * cells, bx = Math.floor(x), by = Math.floor(y), bz = Math.floor(z);
    let first = 9, second = 9, own = 0;
    for (let c = -1; c < 2; c++) for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) {
      const seed = seeds[wrap(bx + a, cells) + wrap(by + b, cells) * cells + wrap(bz + c, cells) * cells * cells]!;
      const dx = bx + a + seed[0] - x, dy = by + b + seed[1] - y, dz = bz + c + seed[2] - z, far = dx * dx + dy * dy + dz * dz;
      if (far < first) { second = first; first = far; own = seed[3]; } else if (far < second) second = far;
    }
    data.set([255 * fine(i / side, j / side, k / side), 255 * min(1, 1.6 * (sqrt(second) - sqrt(first))), 255 * own, 255 * coarse(i / side, j / side, k / side)], o);
  }
  ground = data;
  return data;
}

/**
 * The kit's gloss with what this hide wears over it: scales cut into it, bare bone where it has rotted away with a raw
 * torn edge, wounds whose flesh glows and draws in as they knit (`knit`, how far each has; `fresh`, how new the skin over each
 * is, and how hot their edges burn), and the light in its eye.
 */
function hideGloss() {
  const kit = gloss(), { material } = kit, before = material.onBeforeCompile;
  const block = new THREE.Data3DTexture(grain(), GRAIN.side, GRAIN.side, GRAIN.side);
  block.wrapS = block.wrapT = block.wrapR = THREE.RepeatWrapping;
  block.minFilter = block.magFilter = THREE.LinearFilter;
  block.needsUpdate = true;
  const knit = { value: new THREE.Vector2() }, fresh = { value: new THREE.Vector3() }, heat = { value: 0 }, eye = { value: vec(put(HEAD, [EYE[0] - .7, EYE[1], EYE[2] + 2])) };
  const sight = { value: [vec([1, 0, 0]).applyQuaternion(HEAD.turn), vec([0, 1, 0]).applyQuaternion(HEAD.turn)] };
  material.onBeforeCompile = (shader, renderer) => {
    before.call(material, shader, renderer);
    Object.assign(shader.uniforms, { knit, fresh, heat, eye, sight, grain: { value: block } });
    shader.vertexShader = `attribute vec4 hide; attribute vec3 shade, rest, restNormal; uniform vec2 knit;
      varying vec4 vHide; varying vec2 vShade; varying vec3 vRest;
      float healing() { return clamp((hide.y > hide.z ? knit.x : knit.y) / 12., 0., 1.); }
      ${shader.vertexShader}`
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n objectNormal = normalize(mix(normal, restNormal, healing()));')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        transformed = mix(position, rest, healing());
        vHide = hide; vShade = vec2(mix(shade.x, shade.y, healing()), shade.z); vRest = rest;`);
    shader.fragmentShader = `varying vec4 vHide; varying vec2 vShade; varying vec3 vRest; uniform vec2 knit; uniform float heat; uniform vec3 eye, sight[2], fresh;
      uniform lowp sampler3D grain;
      // The block lies askew in the body, so that its repeats never line up with it.
      vec4 grit(vec3 p) { return texture(grain, mat3(.80, .36, -.48, -.60, .48, -.64, 0., .80, .60) * p); }
      ${shader.fragmentShader}`
      .replace('#include <color_fragment>', `#include <color_fragment>
        const float TILE = 1. / ${GRAIN.tile}.;
        float fray = grit(vRest * .1).r * 1.1 + grit(vRest * .23).r * .6 - .85;
        float bald = vHide.x + fray, wound = max(vHide.y - knit.x, vHide.z - knit.y) + fray;
        float bone = smoothstep(-.12, .12, bald), maw = 1. - smoothstep(-.35, -.2, vHide.w), living = step(.02, vHide.w);
        float torn = smoothstep(-.12, .12, wound), lip = (1. - bone) * smoothstep(-2.1, -1.7, bald);
        float rot = living * smoothstep(.6, .68, vShade.y + .1 * fray), sore = living * (1. - bone) * smoothstep(.83, .85, vShade.y + .2 * fray);
        float raw = max(max(torn, sore), max(maw, lip));
        float skinned = (1. - bone) * (1. - raw) * max(0., vHide.w) * (1. - .75 * rot);
        vec4 scale = grit(vRest * TILE);
        diffuseColor.rgb *= mix(1., (.58 + .42 * smoothstep(0., .26, scale.g)) * (.86 + .3 * scale.b), skinned);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.10, .07, .075), .62 * rot * (1. - bone));
        // New skin over a wound that has just shut: pink, and smooth yet.
        float young = max(smoothstep(-.5, 1.5, vHide.y) * fresh.x, smoothstep(-.5, 1.5, vHide.z) * fresh.y) * (1. - bone);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.62, .27, .22), .55 * young); skinned *= 1. - .6 * young;
        float sinew = 0.;
        if (bone > 0.) {
          float old = scale.a, seam = 1. - smoothstep(.0, .05, abs(grit(vRest * .03 + .3).a - .5));
          diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(1., .93, .72), vec3(.5, .33, .14), clamp(.5 * old * old + .55 * seam + .5 * (1. - vShade.x), 0., 1.)), bone);
        }
        if (raw > 0.) {
          sinew = grit(vec3(vRest.x * .5 + vRest.y * .5, (vRest.y - vRest.x) * 1.6, vRest.z * .5) * .1).r;
          diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.2, .006, .02), vec3(.9, .1, .13), vShade.x * (.4 + .75 * sinew)), raw);
        }
        diffuseColor.rgb *= mix(vec3(.1, .07, .12), vec3(1.), vShade.x);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        {
          // The scales stand up from their cracks, and the hide from the bone and the wounds it is torn round.
          vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition), qx = cross(py, normal), qy = cross(normal, px), rx = dFdx(vRest), ry = dFdy(vRest);
          float size = length(px) / max(1e-5, length(rx)), turn = dot(px, qx), edge = 1.2 * smoothstep(-1.3, .4, bald) + smoothstep(-1.1, .5, wound);
          vec2 lean = -vec2(dFdx(edge), dFdy(edge));
          if (skinned > .02) lean += skinned * .62 * (smoothstep(0., .67, vec2(grit((vRest + rx) * TILE).g, grit((vRest + ry) * TILE).g)) - smoothstep(0., .67, scale.g));
          normal = normalize(abs(turn) * normal - sign(turn) * size * (lean.x * qx + lean.y * qy));
        }`)
      .replace('#include <opaque_fragment>', `
        // No light, and no lit edge, in the hollows of the skull.
        vec3 dug = outgoingLight * mix(.18, 1., smoothstep(.12, .62, vShade.x));
        float live = diffuse.r;
        vec3 off = vRest - eye;
        dug += live * torn * (vec3(1., .05, .12) * (.16 + .5 * heat) * (.4 + .8 * sinew) + vec3(1.35, .18, .15) * (.4 + .7 * heat) * exp(-abs(wound - .5) * 1.5));
        dug += live * vec3(1.7, .28, .2) * fresh.z * exp(-wound * wound * .9);
        dug += live * bone * vec3(.15, .125, .08) * vShade.x;
        dug += live * maw * vec3(1., .12, .04) * (.04 + .62 * charge) * (.25 + 1.1 * sinew * sinew);
        dug += live * vec3(1., .26, .03) * (.55 + .9 * charge) * exp(-dot(off, off) / 16.);
        if (vHide.x < -50.) {
          float slit = 1. - smoothstep(.12, .3, abs(dot(off, sight[0])) / max(.05, 1.6 - .28 * pow(dot(off, sight[1]), 2.)));
          dug = mix(live * mix(vec3(1.5, .32, .03), vec3(1.7, .95, .25), exp(-dot(off.xy, off.xy) * .5)), vec3(.05, 0., .01), slit);
        }
        outgoingLight = mix(dug, outgoingLight, flinch);
        #include <opaque_fragment>`);
  };
  return { ...kit, knit, fresh, heat, block };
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
  for (const [name, from, size] of [['position', skin.position, 3], ['normal', skin.normal, 3], ['color', skin.color, 3], ['coat', skin.coat, 2], ['hide', skin.hide, 4], ['shade', skin.shade, 3], ['rest', skin.rest, 3], ['restNormal', skin.restNormal, 3], ['skinWeight', skin.weights, 4]] as const) geometry.setAttribute(name, floats(from, size));
  geometry.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(skin.bones, 4));
  geometry.setIndex(skin.index);
  const mesh = new Hide(geometry, look.material);
  mesh.frustumCulled = false;
  den.add(mesh);
  den.updateMatrixWorld(true);
  const skeleton = new THREE.Skeleton(bones);
  mesh.bind(skeleton);
  geometry.addEventListener('dispose', () => { skeleton.dispose(); look.block.dispose(); });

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
    den.position.set(7 * hit - 4 * attack, 0, 0);

    const breath = .5 - .5 * cos(time * 2.1), heave = breath * (1 - attack), rear = ease(0, 1, attack);
    const cycle = (time / 8.5) % 1, knitting = (.86 * ease(.02, .62, cycle) - .86 * ease(.9, .96, cycle)) * (1 - attack);
    look.knit.value.set(knitting * 12.5, 14 * (1 - ease(.02, .5, hit)));
    look.fresh.value.set(1, ease(0, .2, hit), .15 + 2.6 * knitting * (.9 - knitting) + hit);
    look.heat.value = .35 + .35 * sin(time * 4.2) * (1 - attack) + .6 * attack + .5 * hit;

    pin('hips', 0, 0, -.44 * rear + .04 * hit); shift('hips', 2 * rear, -3 * rear, 0);
    pin('belly', 0, 0, -.34 * rear);
    pin('chest', .02 * heave, -.1 * rear, -.38 * rear + .012 * heave - .13 * hit);
    bone('lungs').scale.set(1 + .035 * heave + .05 * rear, 1 + .05 * heave + .06 * rear, 1 + .07 * heave + .08 * rear);
    pin('neck', 0, 0, .03 * sin(time * 2.1 - .6) * (1 - attack) - .2 * rear - .26 * hit);
    pin('nape', 0, .05 * sin(time * .9), .02 * sin(time * 2.1 - 1) - .04 * rear - .2 * hit);
    pin('head', .1 * sin(time * .7) * (1 - attack) - .1 * rear + .34 * hit, .07 * sin(time * .9 + .5) + .2 * hit, .035 * sin(time * 1.3) + 1.02 * rear - .22 * hit);
    const gnash = max(0, sin(time * 1.7)) ** 6 * sin(time * 11);
    bone('jaw').quaternion.setFromAxisAngle(new THREE.Vector3(0, 0, 1).applyQuaternion(HEAD.turn), -.05 + .06 * breath + .07 * gnash + .92 * rear + .5 * hit);
    pin('tongue', 0, .1 * sin(time * 2.3), -.12 * sin(time * 1.9) - .35 * rear);
    bone('eye').scale.setScalar(1 + .3 * rear + .2 * hit);

    [1, 2, 3, 4, 5, 6].forEach((k) => {
      const lag = sin(time * 1.4 - k * .6);
      pin(`tail${k}` as BoneName, 0, .02 * k * lag * (1 - rear) - .12 * rear, (k === 1 ? .44 * rear : 0) + (k > 4 ? .09 * lag - .2 * rear : 0));
    });
    // The lump the blow tears off goes up and back, and is gone.
    const flown = 1 - hit;
    shift('chunk', -26 * flown * ease(0, .1, hit), 34 * flown - 40 * flown * flown, 26 * ease(0, .1, hit));
    bone('chunk').rotation.set(3 * flown, 0, 5 * flown);
    bone('chunk').scale.setScalar(max(.001, ease(.02, .35, hit)));

    den.updateMatrixWorld(true);
    inverse.copy(den.matrixWorld).invert();
    // It cannot keep still: now and then the near claws lift and come down again.
    const drum = max(0, sin(time * .9 + 1)) ** 8 * abs(sin(time * 9)) * (1 - rear) * (1 - hit), stand = mix('nearHand', [-60, 40, 50], rear, 6);
    stand.y += 2.4 * drum;
    const low = new THREE.Vector3(.5, -1, .5);
    const flat = new THREE.Euler();
    reach('nearArm', 'nearFore', 'nearHand', stand, new THREE.Euler(-.3 * rear, .25 * rear, .35 * rear - .2 * drum), rear > .02 ? at('nearFore').sub(at('nearArm')).lerp(low.multiplyScalar(20), rear) : null);
    reach('farArm', 'farFore', 'farHand', mix('farHand', [-70, 76, -20], rear, 8), new THREE.Euler(0, 0, -.95 * rear), rear > .02 ? at('farFore').sub(at('farArm')).lerp(new THREE.Vector3(4, -20, -8), rear) : null);
    reach('thigh', 'shin', 'foot', at('foot'), flat, null);
    den.updateMatrixWorld(true);
  });
};

/** By kind, the key behind `enemy/` and `beast_`. */
export const ACT_THREE_ELITES: Readonly<Record<string, Build>> = { a3_scp_682: reptile };
