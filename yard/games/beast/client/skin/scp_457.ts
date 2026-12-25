import * as THREE from 'three';
import { Piece, coat, gloss, sides } from './kit.ts';
import { ARCH, HAND, type Fire457, fireNow, holdsFire } from './fire-now.ts';
import { GONE, type Giant } from './scp_2317.ts';
import { FURNACE_COMES, FURNACE_OPENS, FURNACE_SHUTS } from '../unlocks.ts';

// SCP-457 in the Doorman's furnace (2026-12-24, after the painter's six pictures of him): a man for whom down is up. His
// hair, his tie and the tails of his coat fall upwards, brighter the further they go, and what he has burned is what he is
// made of: with nothing he is thin and brown, and with a fire in him he is red and gold, and fills the arch. The page's
// card stands on the tips of his two fingers (../furnace.tsx), so those are in one place however big he is.
//
// He is drawn in the arch's own measure, across from its middle and up from its foot. All that is soft of him is drawn
// anew for each picture (`soft`), between the four ways he can be: `THIN`, `PLAIN`, `FULL` and `OUT`.

const { sin, cos, PI, min, max, abs, sign, hypot, sqrt, exp } = Math;
type V3 = readonly [x: number, y: number, z: number];
type Tint = readonly [r: number, g: number, b: number];

const step = (from: number, to: number, x: number): number => { const k = min(1, max(0, (x - from) / (to - from))); return k * k * (3 - 2 * k); };
const tint = (hex: number): Tint => { const c = new THREE.Color(hex); return [c.r, c.g, c.b]; };

/** Between two of the same shape: numbers, and lists of them. */
type Mixed = number | readonly Mixed[] | { readonly [k: string]: Mixed };
function mix<T extends Mixed>(a: T, b: T, k: number): T {
  if (k <= 0) return a;
  if (k === 1) return b;
  if (typeof a === 'number') return (a + ((b as number) - a) * k) as T;
  if (Array.isArray(a)) return a.map((x, i) => mix(x as Mixed, (b as readonly Mixed[])[i]!, k)) as unknown as T;
  return Object.fromEntries(Object.entries(a).map(([key, x]) => [key, mix(x as Mixed, (b as Record<string, Mixed>)[key]!, k)])) as T;
}

/** A smooth way through numbers, `t` from 0 to 1 along them. */
function through(xs: readonly number[], t: number): number {
  const n = xs.length - 1;
  if (n === 0) return xs[0]!;
  const at = min(n - 1e-6, max(0, t * n)), i = Math.floor(at), u = at - i;
  const b = xs[i]!, c = xs[i + 1]!, a = xs[i - 1] ?? 2 * b - c, d = xs[i + 2] ?? 2 * c - b;
  return b + .5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a)));
}

type Line = { readonly at: readonly V3[]; /** Half as wide, and half as deep, along it. */ readonly wide: readonly number[]; readonly deep?: readonly number[]; readonly tint: readonly Tint[]; readonly glow?: number };
type Soft = { readonly mesh: THREE.Mesh; readonly set: (line: Line) => void; /** A point of its front, `side` -1 to 1 across it and `up` along it, `off` over it. */ readonly front: (side: number, up: number, off?: number) => V3 };
/** Something soft along a line: a limb, a flame, a coat. `ends`: whether it is round where it begins and where it ends; `square`: 2 is round, more is flatter. */
function soft(parent: THREE.Object3D, material: THREE.Material, rings: number, around: number, ends: readonly [boolean, boolean] = [true, true], square = 2): Soft {
  const g = new THREE.BufferGeometry(), many = (rings + 1) * (around + 1), at = new Float32Array(many * 3), out = new Float32Array(many * 3), colour = new Float32Array(many * 3), polish = new Float32Array(many * 2), index: number[] = [];
  for (let i = 0; i < rings; i++) for (let j = 0; j < around; j++) { const a = i * (around + 1) + j, c = a + around + 1; index.push(a, c, a + 1, a + 1, c, c + 1); }
  g.setIndex(index);
  for (const [name, list, size] of [['position', at, 3], ['normal', out, 3], ['color', colour, 3], ['coat', polish, 2]] as const) g.setAttribute(name, new THREE.BufferAttribute(list, size));
  const mesh = new THREE.Mesh(g, material);
  mesh.frustumCulled = false;
  parent.add(mesh);
  const C = Array.from({ length: rings + 1 }, () => [0, 0, 0, 0, 0] as [number, number, number, number, number]);
  let now: Line | null = null;
  const point = (line: Line, t: number): [number, number, number, number, number] => {
    const wide = through(line.wide, t);
    return [through(line.at.map((p) => p[0]), t), through(line.at.map((p) => p[1]), t), through(line.at.map((p) => p[2]), t), wide, line.deep === undefined ? wide : through(line.deep, t)];
  };
  const set = (line: Line): void => {
    now = line;
    const [xs, ys, zs] = [0, 1, 2].map((k) => line.at.map((p) => p[k]!)) as [number[], number[], number[]], ts = Array.from({ length: rings + 1 }, (_, i) => .5 - .5 * cos(PI * i / rings));
    let long = 0;
    const far: number[] = [];
    ts.forEach((t, i) => {
      const c = C[i]!, wide = through(line.wide, t);
      c[0] = through(xs, t); c[1] = through(ys, t); c[2] = through(zs, t); c[3] = wide; c[4] = line.deep === undefined ? wide : through(line.deep, t);
      if (i > 0) { const b = C[i - 1]!; long += hypot(c[0] - b[0], c[1] - b[1], c[2] - b[2]); }
      far.push(long);
    });
    const [first, last] = [C[0]!, C[rings]!].map((c) => max(.01, min(c[3], c[4], long / 2))) as [number, number];
    for (let i = 0; i <= rings; i++) {
      const c = C[i]!, from = min(1, far[i]! / first), to = min(1, (long - far[i]!) / last);
      const round = (ends[0] ? sqrt(max(0, 1 - (1 - from) ** 2)) : 1) * (ends[1] ? sqrt(max(0, 1 - (1 - to) ** 2)) : 1);
      c[3] *= round; c[4] *= round;
    }
    let [sx, sy] = [1, 0];
    const power = 2 / square, n = line.tint.length - 1;
    for (let i = 0; i <= rings; i++) {
      const c = C[i]!, a = C[max(0, i - 1)]!, b = C[min(rings, i + 1)]!, l = hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) || 1, tx = (b[0] - a[0]) / l, ty = (b[1] - a[1]) / l, tz = (b[2] - a[2]) / l;
      const across = hypot(tx, ty);
      if (across > .05) { sx = ty / across; sy = -tx / across; }
      // Out to the front, from its way and its side.
      const nx = sy * tz, ny = -sx * tz, nz = sx * ty - sy * tx, slope = (b[3] + b[4] - a[3] - a[4]) / 2 / l;
      const u = ts[i]! * n, k = min(n - 1, Math.floor(u)), f = n === 0 ? 0 : u - k, low = line.tint[n === 0 ? 0 : k]!, high = line.tint[n === 0 ? 0 : k + 1]!;
      for (let j = 0; j <= around; j++) {
        const angle = 2 * PI * j / around, ca = cos(angle), sa = sin(angle), x = sign(ca) * abs(ca) ** power, z = sign(sa) * abs(sa) ** power, o = (i * (around + 1) + j) * 3;
        at[o] = c[0] + sx * c[3] * x + nx * c[4] * z;
        at[o + 1] = c[1] + sy * c[3] * x + ny * c[4] * z;
        at[o + 2] = c[2] + nz * c[4] * z;
        const ex = sign(x) * abs(x) ** (square - 1) / max(.01, c[3]), ez = sign(z) * abs(z) ** (square - 1) / max(.01, c[4]), e = hypot(ex, ez) || 1;
        const vx = (sx * ex + nx * ez) / e - tx * slope, vy = (sy * ex + ny * ez) / e - ty * slope, vz = nz * ez / e - tz * slope, v = hypot(vx, vy, vz) || 1;
        out[o] = vx / v; out[o + 1] = vy / v; out[o + 2] = vz / v;
        for (let h = 0; h < 3; h++) colour[o + h] = low[h]! + (high[h]! - low[h]!) * f;
        polish[(o / 3) * 2 + 1] = line.glow ?? .06;
      }
    }
    for (const name of ['position', 'normal', 'color', 'coat']) g.getAttribute(name).needsUpdate = true;
  };
  const front = (side: number, up: number, off = 0): V3 => {
    const t = min(1, max(0, up)), a = point(now!, max(0, t - .02)), b = point(now!, min(1, t + .02)), c = point(now!, t), l = hypot(b[0] - a[0], b[1] - a[1]) || 1, x = (b[1] - a[1]) / l, y = -(b[0] - a[0]) / l;
    return [c[0] + x * c[3] * side, c[1] + y * c[3] * side, c[2] + (c[4] + off) * max(0, 1 - abs(side) ** square) ** (1 / square) + off * .2];
  };
  return { mesh, set, front };
}

const skin = coat(0xffdcae, 0, .34), hollow = coat(0xc89a70, 0, .12), ink = coat(0x2a2320, 0, 0), gold = coat(0xffc22e, .12, .24), shoe = coat(0x3b3a40, .1, .02), iron = coat(0x646a71, .1, .03), rivet = coat(0x434c56, .34, .02), slot = coat(0xff8a24, 0, .8);
/** One way he can be. All of it in the arch's measure; x of `tails`, `tie` and `legs` from his own middle. */
type Way = {
  /** His middle, and his coat from its hem up to his collar: its line, and half as wide along it. */
  readonly x: number; readonly hem: V3; readonly collar: V3; readonly coat: readonly number[]; readonly deep: number;
  readonly head: V3; readonly skull: readonly [wide: number, high: number]; readonly hair: number; readonly smiles: number; readonly hollow: number;
  readonly hips: readonly [out: number, y: number]; readonly knees: readonly [V3, V3]; readonly feet: readonly [V3, V3]; readonly legs: readonly [top: number, foot: number]; readonly shoes: number;
  /** Shoulder and elbow of the arm he holds the card with, and shoulder, elbow and wrist of the other. */
  readonly holds: readonly [V3, V3]; readonly rests: readonly [V3, V3, V3]; readonly sleeve: readonly [number, number, number]; readonly hand: number; readonly reach: number;
  readonly tails: readonly (readonly [V3, V3, V3, V3])[]; readonly broad: readonly [root: number, end: number];
  readonly tie: readonly [V3, V3, V3, V3]; readonly blade: number;
  readonly tints: { readonly low: Tint; readonly high: Tint; readonly cuff: Tint; readonly edge: Tint; readonly root: Tint; readonly middle: Tint; readonly end: Tint; readonly hairRoot: Tint; readonly hairEnd: Tint; readonly tie: Tint; readonly trousers: Tint }; readonly glow: number;
};
const TROUSERS = tint(0x35343b);
/** The flames of his hair: x, y, z, how big, how far it lags. */
const LOCKS: readonly (readonly [number, number, number, number, number])[] = [[-7.4, 9, 3, .72, .1], [-4.2, 13.2, 1, .95, .02], [0, 14.6, 3, 1.12, .1], [3.6, 13.6, 0, 1.25, .16], [7, 10.6, 1, .98, .26], [8.6, 5.4, -2, .72, .34], [-1.6, 13, -5, 1.3, .06], [4.8, 11, -6, 1.1, .2]];
const THIN: Way = {
  x: -16, hem: [0, 78, 0], collar: [0, 122, 0], coat: [9, 6.8, 7.4, 9, 8.6, 4.4], deep: .74,
  head: [0, 137, 1], skull: [9.6, 15.6], hair: .55, smiles: -.4, hollow: 1,
  hips: [4.6, 84], knees: [[-5, 46, 0], [5, 46, 0]], feet: [[-6.5, 14, 0], [6.5, 14, 0]], legs: [4.5, 3.2], shoes: .72,
  holds: [[-7, 116, 2], [-25, 134, 6]], rests: [[7.4, 115.5, 0], [16.5, 98, 2], [8.6, 83, 6]], sleeve: [3.9, 3, 3], hand: .72, reach: 26,
  tails: [[[-3, 112, -6], [-9, 118, -7], [-13.5, 124, -7], [-15, 131, -6]], [[-2, 113, -7], [-6, 121, -8], [-9, 128, -8], [-10, 137, -7]], [[2, 113, -7], [6, 121, -8], [9, 128, -8], [10, 137, -7]], [[3, 112, -6], [9, 118, -7], [13.5, 124, -7], [15, 131, -6]]], broad: [2, 3],
  tie: [[0, 119, 8], [3, 121, 9], [6, 126, 9], [7.4, 134, 8]], blade: 1.7,
  tints: { low: tint(0x6a3423), high: tint(0x9c5630), cuff: tint(0x5a241c), edge: tint(0xa8703c), root: tint(0x5a221c), middle: tint(0x74302a), end: tint(0x8f4436), hairRoot: tint(0x8a5430), hairEnd: tint(0xb87f45), tie: tint(0x5e1822), trousers: TROUSERS }, glow: .02,
};
const PLAIN: Way = {
  x: -1.6, hem: [0, 90, 0], collar: [0, 151, 0], coat: [14.5, 12, 14.6, 17.4, 15, 6.6], deep: .74,
  head: [0, 169, 1], skull: [10.4, 17], hair: 1, smiles: 0, hollow: 0,
  hips: [8, 99], knees: [[-9, 54, 0], [9.5, 54, 0]], feet: [[-11, 14, 0], [11.5, 14, 0]], legs: [7.6, 4.6], shoes: 1,
  holds: [[-15, 142, 3], [-41, 121, 12]], rests: [[15.5, 142, 0], [30, 117, 4], [16.5, 99, 11]], sleeve: [7.4, 6, 5.4], hand: 1, reach: 33,
  tails: [[[-8, 108, -10], [-25, 136, -14], [-30, 172, -14], [-32, 200, -12]], [[-4, 112, -12], [-10, 150, -16], [-13, 186, -16], [-14, 214, -14]], [[5, 112, -12], [21, 154, -16], [32, 188, -16], [36, 218, -14]], [[8, 104, -10], [34, 132, -14], [48, 168, -14], [52, 206, -12]]], broad: [6.2, 7.6],
  tie: [[1, 147, 13], [8, 150, 15], [17, 162, 13], [20, 187, 8]], blade: 3.2,
  tints: { low: tint(0xb01e24), high: tint(0xf68d29), cuff: tint(0xa8171f), edge: tint(0xffa52c), root: tint(0xa81a22), middle: tint(0xf0721f), end: tint(0xffd23c), hairRoot: tint(0xffab2c), hairEnd: tint(0xffe36c), tie: tint(0xa81230), trousers: TROUSERS }, glow: .16,
};
const FULL: Way = {
  x: 16, hem: [0, 70, 0], collar: [0, 180, 0], coat: [12, 40, 56, 60, 47, 11], deep: .72,
  head: [0, 199, 4], skull: [13, 20.5], hair: 1.25, smiles: 1, hollow: 0,
  hips: [8.6, 84], knees: [[-9.6, 48, 0], [9.6, 48, 0]], feet: [[-13, 14, 0], [13, 14, 0]], legs: [8.4, 5.4], shoes: 1.12,
  holds: [[-43, 157, 6], [-78, 116, 30]], rests: [[43, 157, 4], [61, 121, 22], [37, 98, 40]], sleeve: [12, 9.4, 7.4], hand: 1.14, reach: 40,
  tails: [[[-20, 118, -18], [-52, 160, -24], [-58, 204, -24], [-52, 238, -20]], [[-8, 130, -22], [-19, 182, -28], [-23, 220, -28], [-22, 254, -24]], [[10, 130, -22], [28, 182, -28], [36, 220, -28], [36, 254, -24]], [[24, 110, -18], [66, 152, -24], [76, 196, -24], [66, 234, -20]]], broad: [11, 14],
  tie: [[2, 175, 16], [13, 179, 21], [26, 192, 20], [31, 219, 12]], blade: 4.6,
  tints: { low: tint(0xb81a20), high: tint(0xfa8f22), cuff: tint(0xb0171f), edge: tint(0xffb02e), root: tint(0xc0201f), middle: tint(0xf9801c), end: tint(0xffdf4a), hairRoot: tint(0xffb52e), hairEnd: tint(0xfff08a), tie: tint(0xb01232), trousers: TROUSERS }, glow: .3,
};
/** Gone out: on the floor, his arms round his knees, all that flew hanging down again. He is what the player has just done, so he is seen at once in the dark of it (asked for so, 2026-12-24): large, his coat and his hair light, its edge yellow. */
const OUT: Way = {
  x: 4, hem: [17, 12, -16], collar: [2, 68, 2], coat: [25, 20, 16.5, 16, 14.5, 7.6], deep: .8,
  head: [-3, 88, 6], skull: [10.4, 17], hair: .12, smiles: -.5, hollow: 0,
  hips: [6, 17], knees: [[-25, 52, 18], [-9, 55, 14]], feet: [[-30, 13, 22], [-12, 12, 20]], legs: [7.8, 5], shoes: 1,
  holds: [[-14, 56, -5], [-41, 40, 4]], rests: [[20, 56, -3], [23, 37, 20], [-9, 34, 36]], sleeve: [7.4, 6.4, 5.6], hand: .9, reach: 30,
  tails: [[[4, 40, -10], [6, 28, -10], [8, 20, -10], [9, 15, -8]], [[8, 40, -10], [16, 26, -8], [21, 18, -4], [25, 15, 0]], [[12, 40, -10], [26, 27, -8], [34, 19, -4], [41, 15, 0]], [[14, 40, -10], [31, 27, -12], [43, 19, -10], [51, 15, -8]]], broad: [11, 10],
  tie: [[1, 64, 15], [1, 54, 19], [3, 36, 20], [4, 18, 19]], blade: 3.6,
  tints: { low: tint(0x7b7880), high: tint(0x9a979e), cuff: tint(0x8b888f), edge: tint(0xffc531), root: tint(0x85828a), middle: tint(0x7d7a82), end: tint(0x747179), hairRoot: tint(0xffbb34), hairEnd: tint(0xffdc62), tie: tint(0xc0203a), trousers: tint(0x45434c) }, glow: .24,
};
/** How big he is once he has burned anything at all. */
const FIRST = .42;
const sized = (fed: number): number => (fed <= 0 ? 0 : FIRST + (1 - FIRST) * min(1, fed));
const wayOf = (big: number): Way => (big < FIRST ? mix<Way & Mixed>(THIN as Way & Mixed, PLAIN as Way & Mixed, max(-.12, big / FIRST)) : mix<Way & Mixed>(PLAIN as Way & Mixed, FULL as Way & Mixed, (big - FIRST) / (1 - FIRST)));

/** The tips of his fingers, and where they lay hold of the arch as he leans out. */
const TIPS: V3 = [(HAND.x - .5) * ARCH.w, (1 - HAND.y) * ARCH.h, -20], EDGE: V3 = [89, 152, 34];
/** How deep in the arch he stands, how far he comes out of it to strike, and how far he leans. */
const STANDS_AT = -34, COMES = 120, LEANS = .46;

type Arch = readonly [half: number, high: number, shoulder: number];
const MOUTH: Arch = [87, 268, 184];
/** The outline of an arch, or of what is round the one `inside` it. */
function outline([half, high, shoulder]: Arch, inside?: Arch): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(half, 0); s.lineTo(half, shoulder); s.quadraticCurveTo(half, high, 0, high); s.quadraticCurveTo(-half, high, -half, shoulder); s.lineTo(-half, 0);
  if (inside !== undefined) { const [h, up, y] = inside; s.lineTo(-h, 0); s.lineTo(-h, y); s.quadraticCurveTo(-h, up, 0, up); s.quadraticCurveTo(h, up, h, y); s.lineTo(h, 0); }
  s.closePath();
  return s;
}
/** An outline as thick iron. */
function cast(shape: THREE.Shape, thick: number, bevel: number): THREE.BufferGeometry {
  const g = new THREE.ExtrudeGeometry(shape, { depth: thick - 2 * bevel, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 3, curveSegments: 28 }).translate(0, 0, bevel);
  g.setIndex(Array.from({ length: g.getAttribute('position').count }, (_, i) => i));
  return g;
}

/** The furnace's back, lit from its middle: how bright, 0 to 1. */
function lightOf(): { readonly mesh: THREE.Mesh; readonly set: (k: number) => void } {
  const points = outline([MOUTH[0] + 4, MOUTH[1] + 4, MOUTH[2]]).getSpacedPoints(72), RINGS = 14, g = new THREE.BufferGeometry(), at: number[] = [], index: number[] = [], n = points.length;
  for (let r = 0; r <= RINGS; r++) for (const p of points) at.push(p.x * r / RINGS, 96 + (p.y - 96) * r / RINGS, 0);
  for (let r = 0; r < RINGS; r++) for (let i = 0; i + 1 < n; i++) { const a = r * n + i, b = a + n; index.push(a, b, a + 1, a + 1, b, b + 1); }
  const colours = new THREE.BufferAttribute(new Float32Array(at.length), 3);
  g.setIndex(index);
  g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
  g.setAttribute('color', colours);
  const cold = [tint(0x84361a), tint(0x42180f), tint(0x170909)], hot = [tint(0xffef95), tint(0xffd23f), tint(0xf59a1b)], c = [0, 0, 0];
  let was = -1;
  const set = (k: number): void => {
    if (abs(k - was) < .004) return;
    was = k;
    for (let o = 0; o < colours.count; o++) {
      const t = 2 * min(1, hypot(at[o * 3]! / 118, (at[o * 3 + 1]! - 100) / 176)), i = min(1, Math.floor(t)), u = t - i;
      for (let h = 0; h < 3; h++) { const a = cold[i]![h]! + (cold[i + 1]![h]! - cold[i]![h]!) * u, b = hot[i]![h]! + (hot[i + 1]![h]! - hot[i]![h]!) * u; c[h] = a + (b - a) * k; }
      colours.setXYZ(o, c[0]!, c[1]!, c[2]!);
    }
    colours.needsUpdate = true;
  };
  return { mesh: new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })), set };
}

/** His light on the floor before him, gone at its edge. */
function pool(): THREE.BufferGeometry {
  const g = new THREE.RingGeometry(0, 1, 48, 8), at = g.getAttribute('position'), [r, green, b] = tint(0xffb53a), colours: number[] = [];
  for (let i = 0; i < at.count; i++) { const k = max(0, 1 - hypot(at.getX(i), at.getY(i))) ** 1.4; colours.push(r * k, green * k, b * k); }
  return g.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3));
}

/** When it comes up and its door swings open, how soon he goes out once it is over and when the door falls shut on him, how long he takes to swell, and his blow, in seconds. */
const inSeconds = (x: { readonly after: number; readonly ms: number }) => ({ after: x.after / 1000, takes: x.ms / 1000 }), RISES = inSeconds(FURNACE_COMES), OPENS = inSeconds(FURNACE_OPENS), SHUTS = inSeconds(FURNACE_SHUTS), GOES_OUT = FURNACE_SHUTS.out / 1000, SWELLS = .6, STRIKES = 1.0;

/** He and his furnace, as `now` says he is there. */
export function makeFire(key: string, now: () => Fire457 | null = fireNow): Giant {
  const root = new THREE.Group(), all = new THREE.Group(), man = new THREE.Group(), { material } = gloss();
  root.name = key;
  root.add(all);
  all.scale.setScalar(1 / (ARCH.h * .92));
  all.position.y = -.53 / .92;
  const solid: Piece[] = [], piece = (parent: THREE.Object3D): Piece => { const p = new Piece(); parent.add(p); solid.push(p); return p; };

  // The arch, its back and its door.
  const house = new THREE.Group(), back = lightOf(), door = new THREE.Group(), floor = new THREE.Mesh(pool(), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  all.add(house, man);
  // What shows through the slots of its door while there is fire behind it.
  const slots = piece(door), lever = piece(door);
  {
    const arch = piece(house);
    arch.shape(iron, cast(outline([ARCH.w / 2 - 3, ARCH.h - 3, 188], MOUTH), 24, 3), 0, 0, 0);
    arch.box(iron, 0, 4, 12, 2 * MOUTH[0] + 4, 9, 24);
    for (const [x, y] of [[102, 20], [102, 80], [102, 140], [100, 198], [79, 247], [40, 275]] as const) for (const s of sides) arch.ball(rivet, s * x, y, 24, 4.4, 4.4, 2.6);
    arch.ball(rivet, 0, 283, 24, 4.4, 4.4, 2.6);
    back.mesh.position.z = -84;
    house.add(back.mesh, door, floor);
    floor.scale.set(190, 20, 1);
    floor.position.set(0, 2, -86);
    // Its door has the Doorman's side for its hinges.
    door.position.set(MOUTH[0] + 2, 0, 26);
    const leaf = piece(door), x = -MOUTH[0] - 2;
    leaf.shape(iron, cast(outline([MOUTH[0] + 3, MOUTH[1] + 3, MOUTH[2]]), 9, 2), x, 0, 0);
    for (const y of [168, 186, 204]) { leaf.box(rivet, x, y, 9, 104, 12, 3); slots.box(slot, x, y, 10.4, 94, 5, 1.6); }
    for (const [dx, y] of [[74, 20], [74, 90], [74, 160], [-74, 20], [-74, 90], [-74, 160], [48, 232], [-48, 232]] as const) leaf.ball(rivet, x + dx, y, 9, 3.6, 3.6, 2.2);
    leaf.box(rivet, x - 52, 96, 13, 14, 34, 9);
    lever.cord(gold, 3.4, [x - 52, 106, 17], [x - 46, 106, 25], [x - 24, 96, 25], [x - 18, 90, 24]);
    for (const y of [52, 150, 226]) leaf.box(rivet, x, y, -2, 2 * MOUTH[0] - 24, 9, 5);
    for (const y of [44, 206]) leaf.box(rivet, -3, y, 2, 12, 26, 13);
  }

  // He turns over his feet as he leans, so he hangs from there.
  const body = new THREE.Group();
  man.add(body);
  const torso = soft(body, material, 34, 34, [true, true], 2.3), neck = soft(body, material, 6, 14), collar = soft(body, material, 7, 26, [false, false]);
  const legs = sides.map(() => soft(body, material, 14, 14)), shoes = sides.map((s) => { const p = piece(body); p.ball(shoe, -4.5, 0, 3, 11.4, 5.2, 7.6); p.ball(shoe, 1.5, 2.4, 0, 6.6, 5.6, 6.2, s * .05); return p; });
  const tails = [0, 1, 2, 3].map(() => soft(body, material, 20, 16, [true, true], 3.4));
  const holds = soft(body, material, 22, 14), rests = soft(body, material, 22, 14), cuffs = sides.map(() => soft(body, material, 7, 18, [true, true], 3)), studs = sides.map(() => { const p = piece(body); p.ball(gold, 0, 0, 0, 2.3, 2.3, 1.5); return p; });
  const tie = soft(body, material, 12, 10, [true, true], 2.6), knot = soft(body, material, 6, 12), lapels = sides.map(() => soft(body, material, 14, 10, [true, true], 3)), pipes = sides.map(() => soft(body, material, 26, 6)), buttons = [0, 1].map(() => { const p = piece(body); p.ball(gold, 0, 0, 0, 3, 3, 1.8); return p; });

  // His head: a long egg, two half-shut eyes under level brows, one short line for a mouth.
  const head = new THREE.Group(), face = piece(head), eyes = piece(head), cheeks = piece(head), sweat = piece(head);
  body.add(head);
  const skull = new THREE.SphereGeometry(1, 32, 24), sk = skull.getAttribute('position');
  for (let i = 0; i < sk.count; i++) { const y = sk.getY(i), k = y < 0 ? 1 - .2 * -y : 1 + .03 * y; sk.setX(i, sk.getX(i) * k); sk.setZ(i, sk.getZ(i) * k); }
  skull.scale(10, 16, 9.4);
  skull.computeVertexNormals();
  face.shape(skin, skull, 0, 0, 0);
  for (const s of sides) {
    face.ball(skin, s * 9.6, -1, -.5, 1.7, 3, 2);
    cheeks.ball(hollow, s * 6.6, -4.4, 5.3, 2.5, 3.4, 1.6, s * .3);
    eyes.ball(ink, s * 4.1, 0, 8.35, 1.9, 2, .9);
  }
  const brows = sides.map((s) => { const p = piece(head); p.cord(ink, .75, [s * 2.2, .4, -1.6], [0, 0, 0], [s * -2.5, -.8, .4]); p.position.set(s * 4.4, 4.8, 8.7); return p; });
  eyes.position.y = 2.3;
  sweat.ball(coat(0xe8f6ff, .1, .3), 7.4, 0, 6.2, 1.3, 2.1, 1);
  const mouth = soft(head, material, 10, 6), cap = soft(head, material, 10, 24), locks = LOCKS.map((at) => ({ at, it: soft(head, material, 11, 9) }));

  // His hands: two fingers up under the card, the flat of it as he strikes, a fist on the arch, and one in his pocket.
  const up = piece(body), flat = piece(body), grip = piece(body), rest = piece(body), other = piece(body);
  up.name = 'up';
  up.ball(skin, 0, -14, 0, 6, 6.8, 4.6); up.cord(skin, 2.5, [-2.6, -10, .6], [-3, -5, .8], [-3.1, -2.6, .8]); up.ball(skin, -3.1, -2.5, .8, 2.5); up.cord(skin, 2.5, [2.5, -10, .6], [2.8, -5, .8], [2.9, -2.6, .8]); up.ball(skin, 2.9, -2.5, .8, 2.5);
  up.ball(skin, 5.6, -13.4, 3.2, 2.7, 3.4, 2.6); up.ball(skin, 1, -12.4, 5, 5, 2.8, 2.2, -.5); up.ball(skin, -4.6, -14.6, 3.4, 2.5, 3.2, 2.4);
  flat.ball(skin, -6, 0, 0, 7, 6.4, 3.6); for (const [k, [x, y]] of [[-16, 11.5], [-20.5, 5], [-20.5, -2.2]].entries()) { flat.cord(skin, 2.4, [-9, 3.6 - k * 3.4, 0], [(-9 + x!) / 2 - 1, (3.6 - k * 3.4 + y!) / 2 + .6, .5], [x!, y!, 0]); flat.ball(skin, x!, y!, 0, 2.4); } flat.cord(skin, 2.5, [-4, -4, 1], [-7, -9.5, 2], [-10.5, -12, 2]); flat.ball(skin, -10.5, -12, 2, 2.5);
  for (let k = 0; k < 4; k++) grip.ball(skin, 1.6, 7.2 - k * 4.8, 4 - abs(k - 1.5) * .5, 6.4, 2.7, 3.4); grip.ball(skin, -3, 0, 0, 5, 8.4, 4); grip.ball(skin, -1, 10, 3, 3, 4, 3, .4);
  rest.ball(skin, 0, 0, 0, 5.4, 6.2, 4.4); other.ball(skin, 0, 0, 0, 6, 5, 4.6);
  for (const p of [rest, other]) for (let k = 0; k < 3; k++) p.ball(skin, -3.4 + k * 3.2, -3.6, 2.4, 1.9, 3, 2);

  // One thread of smoke, once he is out.
  const smoke = soft(man, material, 26, 7);
  for (const p of solid) p.finish(material);

  const seen = motionOf(), palm = new THREE.Vector3();
  const animate = (time: number): void | readonly [number, number] => {
    const is = now();
    all.visible = is !== null;
    holdsFire(null);
    if (is === null) return GONE;
    const { big, out, leans, comes, opens, glows } = seen(time, is);
    all.visible = comes > 0;
    all.scale.y = all.scale.x * max(.01, comes);
    const it = out <= 0 ? wayOf(big) : mix<Way & Mixed>(wayOf(big) as Way & Mixed, OUT as Way & Mixed, out), x = it.x, flies = 1 - out;
    const put = (p: V3): V3 => [p[0] + x, p[1], p[2]];
    back.set(glows);
    floor.material.opacity = .8 * glows;
    floor.visible = glows > .01;
    slots.visible = glows > .1;
    door.rotation.y = opens * 1.83;
    // Swung open, it is on the far side of the leaf.
    lever.visible = opens < .5;
    man.visible = opens > .02;
    // Out of the arch and over to the left, over his feet.
    const turn = LEANS * leans, foot: V3 = [x, 12, 0];
    man.position.z = STANDS_AT + COMES * leans;
    body.position.set(foot[0], foot[1], 0);
    body.rotation.z = turn;
    const large = 1 + .38 * out;
    body.scale.setScalar(large);
    const inBody = (p: V3): V3 => { const [dx, dy] = [p[0] - foot[0], p[1] - foot[1]]; return [dx * cos(-turn) - dy * sin(-turn), dx * sin(-turn) + dy * cos(-turn), p[2] - man.position.z]; };
    const here = (p: V3): V3 => [p[0] + x - foot[0], p[1] - foot[1], p[2]];
    const breath = sin(time * 1.7) * .5 * flies, { tints, glow } = it;

    // His coat, open at the neck.
    const [hem, top] = [here(it.hem), here(it.collar)], hangs = (k: number): V3 => [hem[0] + (top[0] - hem[0]) * k, hem[1] + (top[1] - hem[1]) * k, hem[2] + (top[2] - hem[2]) * k + (out > 0 ? -6 * out * sin(k * PI) : 0)];
    torso.set({ at: [0, .2, .4, .6, .8, 1].map(hangs), wide: it.coat.map((w, i) => w * (1 + .012 * breath * Number(i > 1 && i < 5))), deep: it.coat.map((w) => w * it.deep), tint: [tints.low, tints.low, mix(tints.low, tints.high, .55), tints.high, tints.high], glow });
    const at = here(it.head), [wide, high] = it.skull, throat: V3 = [(top[0] + at[0]) / 2, at[1] - high * .72, (top[2] + at[2]) / 2];
    neck.set({ at: [[top[0], top[1] - 6, top[2]], throat, [at[0], at[1] - high * .5, at[2]]], wide: [it.coat[5]! * .66, it.coat[5]! * .62, it.coat[5]! * .66], tint: [SKIN], glow: .3 });
    const c = it.coat[5]!;
    collar.set({ at: [[top[0], top[1] - c * .8, top[2] + c * .3], [top[0], top[1] + c * .2, top[2] - c * .1], [top[0], top[1] + c * 1.1, top[2] - c * .7]], wide: [c * 1.35, c * 1.2, c * 1.45], deep: [c * 1.1, c, c * 1.15], tint: [tints.high, tints.high, mix(tints.edge, tints.high, out)], glow });
    for (const [k, s] of sides.entries()) {
      // Its edge is piped, down the front and along the hem.
      const leaf = [[.5, .95, .42], [.62, .83, .68], [.3, .68, .42], [.03, .5, .1]] as const, edge = leaf.map(([a, up, w]): readonly [number, number] => [a + w * c / (torso.front(1, up)[0] - torso.front(0, up)[0]), up]);
      lapels[k]!.set({ at: leaf.map(([a, up]) => torso.front(s * a, up, 1.4)), wide: leaf.map(([, , w]) => c * w), deep: [1.2, 1.4, 1.4, 1], tint: [tints.high, tints.high, mix(tints.low, tints.high, .7)], glow: glow + .05 });
      const flown = [...edge.map(([a, up]) => [s * a, up]), [.05, .34], [.04 + s * .05, .2], [s * .34, .07], [s * .7, .02]].map(([a, b]) => torso.front(max(-.97, min(.97, a!)), b!, 1.6));
      // Hanging down again, it goes round his collar, down the lapel and along the open coat to the floor.
      const hung = (): readonly V3[] => [[top[0] + s * c * .95, top[1] + c * 1.2, top[2] - c * 1.4], [top[0] + s * c * 1.45, top[1] + c * .95, top[2] - c * .3], [top[0] + s * c * 1.3, top[1] + c * .1, top[2] + c * .8], torso.front(s * .62, .8, 3), torso.front(.12 + s * .3, .62, 2.4), torso.front(.16 + s * .34, .4, 2.4), torso.front(.16 + s * .42, .2, 2.2), torso.front(.1 + s * .7, .03, 2)];
      pipes[k]!.set({ at: out > 0 ? mix(flown as unknown as Mixed, hung() as unknown as Mixed, out) as unknown as readonly V3[] : flown, wide: [c * .1 + .25 + .7 * out], tint: [tints.edge], glow: glow + .1 + .25 * out });
    }
    for (const [k, p] of buttons.entries()) { p.position.set(...torso.front(.05 + .3 * c / it.coat[3]!, .42 - .13 * k, .4)); p.scale.setScalar(.5 + .085 * c); }
    knot.set({ at: [[top[0], top[1] - c * .1, top[2] + c * 1.0], [top[0], top[1] - c * .55, top[2] + c * 1.25], [top[0], top[1] - c * 1.9, top[2] + c * 1.25]], wide: [c * .42, c * .36, c * .26], tint: [tints.tie], glow: .06 });
    const sways = (k: number, far: number): number => flies * far * sin(time * (2.6 + .3 * k) + k * 1.9);
    tie.set({ at: it.tie.map(here).map((p, i): V3 => [p[0] + sways(1, .5 * i), p[1], p[2]]), wide: [it.blade * .5, it.blade * .8, it.blade, it.blade * .12], deep: [1.2, 1.2, 1.1, .3], tint: [tints.tie], glow: .08 });

    // What flies up behind him.
    for (const [k, t] of tails.entries()) t.set({ at: it.tails[k]!.map(here).map((p, i): V3 => [p[0] + sways(k + 2, .75 * i * i * it.broad[1] / 14), p[1] + flies * .3 * i * sin(time * 3.1 + k * 1.3), p[2]]), wide: [it.broad[0], it.broad[0] * 1.05, it.broad[1], it.broad[1]], deep: [it.broad[0] * .5, it.broad[0] * .5, it.broad[1] * .42, it.broad[1] * .34], tint: [tints.root, tints.root, tints.middle, tints.end], glow: glow * 1.5 });

    // His legs, and what he stands on.
    for (const [k, s] of sides.entries()) {
      const hip = here([s * it.hips[0] + it.hem[0], it.hips[1], it.hem[2]]), knee = here(it.knees[k]!), end = here(it.feet[k]!);
      legs[k]!.set({ at: [hip, [(hip[0] + knee[0]) / 2, (hip[1] + knee[1]) / 2 + 3 * out, (hip[2] + knee[2]) / 2], knee, [(end[0] + knee[0]) / 2, (end[1] + knee[1]) / 2, (end[2] + knee[2]) / 2], end], wide: [it.legs[0], it.legs[0] * .93, (it.legs[0] + it.legs[1]) / 2, it.legs[1] * 1.1, it.legs[1]], tint: [tints.trousers], glow: .02 });
      shoes[k]!.position.set(end[0] - .6 * s, end[1] - 3.4, end[2] + 2);
      shoes[k]!.scale.setScalar(it.shoes);
      shoes[k]!.rotation.y = s < 0 ? 0 : -.5 * flies;
    }

    // The arm with the card, or stretched out to him; and the other one, in his pocket, or holding on.
    const big1 = 1.22 * it.hand, sh = here(it.holds[0]), held = inBody([TIPS[0], TIPS[1], TIPS[2]]);
    // The hand hangs under the tips of its fingers.
    const wrist: V3 = [held[0] + 1.5, held[1] - 18.5 * big1, held[2]], far = it.reach + 22 * it.hand + 6;
    const strikes: V3 = [sh[0] - far * cos(turn + .02), sh[1] + far * sin(turn + .02) + 4, 26], fold = here(it.rests[2]);
    const w1: V3 = out > .5 ? [fold[0] - 9, fold[1] + 1, fold[2] + 2] : mix(wrist, strikes, leans), e0 = here(it.holds[1]), e1: V3 = mix(e0, [(sh[0] + strikes[0]) / 2, (sh[1] + strikes[1]) / 2 - 3, 18] as V3, leans);
    const sleeve = (arm: Soft, a: V3, b: V3, d: V3): void => arm.set({ at: [a, mix(a, b, .55), b, mix(b, d, .5), d], wide: [it.sleeve[0], it.sleeve[0] * .96, it.sleeve[1], (it.sleeve[1] + it.sleeve[2]) / 2, it.sleeve[2]], tint: [tints.high, mix(tints.low, tints.high, .75), mix(tints.low, tints.high, .25), tints.low], glow });
    sleeve(holds, sh, e1, w1);
    const s2 = here(it.rests[0]), w0 = here(it.rests[2]), hold = inBody([EDGE[0] - 7, EDGE[1], EDGE[2]]), w2 = mix(w0, hold, leans), e2 = mix(here(it.rests[1]), [(s2[0] + hold[0]) / 2 + 1, (s2[1] + hold[1]) / 2 - 5, 16] as V3, leans);
    sleeve(rests, s2, e2, w2);
    for (const [k, [e, w]] of ([[e1, w1], [e2, w2]] as const).entries()) {
      const l = hypot(w[0] - e[0], w[1] - e[1], w[2] - e[2]) || 1, on = (d: number): V3 => [w[0] + (w[0] - e[0]) / l * d, w[1] + (w[1] - e[1]) / l * d, w[2] + (w[2] - e[2]) / l * d], r = it.sleeve[2];
      cuffs[k]!.set({ at: [on(-1.5 * r), on(-.4 * r), on(.75 * r)], wide: [r * 1.32, r * 1.38, r * 1.36], tint: [tints.cuff], glow: glow * .8 });
      const s = on(-.4 * r);
      studs[k]!.position.set(s[0], s[1], s[2] + r * 1.3);
      studs[k]!.scale.setScalar(r / 5.4);
    }
    up.visible = out < .5 && leans < .3; flat.visible = out < .5 && !up.visible; other.visible = out >= .5;
    up.position.set(w1[0] - 1.5, w1[1] + 18.5 * big1, w1[2] + 1); up.scale.setScalar(big1); 
    flat.position.set(w1[0], w1[1], w1[2]); flat.scale.setScalar(big1); flat.rotation.z = -turn;
    // The fire of his blow stands in it till he throws it (fire-throw.ts).
    if (is.strikes !== null && time > 0) { flat.updateWorldMatrix(true, false); const at = palm.set(-14, 3, 0).applyMatrix4(flat.matrixWorld); holdsFire({ x: at.x, y: at.y, lit: step(.1, .8, leans), n: is.strikes, time }); }
    other.position.set(w1[0] - 1, w1[1] - 1, w1[2] + 3); other.scale.setScalar(it.hand); other.rotation.z = 1.35;
    grip.visible = leans > .3; rest.visible = !grip.visible;
    grip.position.set(w2[0] + 6 * cos(turn), w2[1] - 6 * sin(turn), w2[2] + 2); grip.scale.setScalar(it.hand); grip.rotation.z = -turn;
    rest.position.set(w2[0] - 4.5 * it.hand, w2[1] - 5.5 * it.hand * flies, w2[2] - 3 * flies + 3 * out); rest.scale.setScalar(it.hand); rest.rotation.z = -1.35 * out;

    // His head, turned to him, and what burns on it.
    head.position.set(at[0] - .6 * leans, at[1] + .5 * breath, at[2]);
    head.scale.set(wide / 10, high / 16, wide / 10);
    head.rotation.set(.22 * out, -.34 + .1 * sin(time * .6) * flies, -turn * .5 + .03 * sin(time * 1.1) * flies + .1 * out);
    eyes.scale.y = max(.12, (1 - max(0, sin(time * .9 + 1)) ** 220) * (1 - .35 * out));
    for (const [k, s] of sides.entries()) brows[k]!.rotation.z = -.24 * s * out;
    cheeks.visible = it.hollow > .3;
    sweat.visible = out > .9;
    sweat.position.y = 5 - 3 * ((time * .35) % 1);
    const m = it.smiles;
    mouth.set({ at: [[-3.7, -8.2 + 1.3 * max(0, m) - .5 * max(0, -m), 7.5], [-1.6, -8.5 - .55 * m, 8.35], [1.6, -8.5 - .55 * m, 8.35], [3.7, -8.2 + 1.3 * max(0, m) - .5 * max(0, -m), 7.5]], wide: [.62], tint: [INK], glow: 0 });
    cap.set({ at: [[.8, 3.6 - 5 * out, -4.2], [.7, 9.5, -2.4], [.5, 17, .2 + 1.4 * out]], wide: [10.2, 10.3 + .5 * out, 7.4 + 1.2 * out], deep: [6.2, 8.8 + 1.6 * out, 7.2 + 1.4 * out], tint: [tints.hairRoot], glow: glow + .06 });
    for (const [k, { at: [lx, ly, lz, long, side], it: lock }] of locks.entries()) {
      lock.mesh.visible = out < .8;
      const l = 20 * long * it.hair, a = side + .1 * flies * sin(time * 3.4 + k * 1.7), b = side * 1.6 - .16 * flies * sin(time * 3.4 + k * 1.7 - 1), r = 3.1 + .5 * it.hair;
      lock.set({ at: [[lx, ly, lz], [lx + sin(a) * l * .4, ly + cos(a) * l * .4, lz], [lx + sin(a) * l * .55 + sin(b) * l * .25, ly + cos(a) * l * .55 + cos(b) * l * .25, lz], [lx + sin(a) * l * .5 + sin(b * .3) * l * .5, ly + l, lz]], wide: [r * 1.2, r * 1.06, r * .62, r * .16], tint: [tints.hairRoot, mix(tints.hairRoot, tints.hairEnd, .6), tints.hairEnd], glow: glow * 1.5 + .06 });
    }
    smoke.mesh.visible = out > .6;
    if (smoke.mesh.visible) {
      const k = step(.6, 1, out), from: V3 = [foot[0] + (it.head[0] + x + 2 - foot[0]) * large, foot[1] + (it.head[1] + 20 - foot[1]) * large, 4];
      smoke.set({ at: Array.from({ length: 9 }, (_, i): V3 => [from[0] + 5 * sin(i * 1.25 - time * 1.6) * min(1, i / 3), from[1] + i * 9.5 * k, from[2]]), wide: [1, 1.5, 1.6, 1.3, .2], tint: [tint(0xd9dee6)], glow: .3 });
    }
  };
  animate(0);
  return { root, animate };
}
const SKIN = tint(skin), INK = tint(ink);

/** Before the fight has said how he is. */

/** What he does from moment to moment, out of what the fight says of him. */
type Moves = { /** How big he is, 0 to 1 and a little over it as he swells. */ readonly big: number; /** How far he has gone out. */ readonly out: number; readonly leans: number; /** How far the arch has come up. */ readonly comes: number; /** How far the door is open. */ readonly opens: number; /** How bright the furnace is behind him. */ readonly glows: number };
function motionOf(): (time: number, it: Fire457) => Moves {
  let last: number | null = null, from = 0, to = 0, since = -10, struck: number | null = null, shut: number | null = null, came: number | null = null;
  const shown = { big: 0 };
  return (time, it) => {
    const still = time === 0, first = last === null || still;
    if (first) {
      from = to = sized(it.fed);
      since = -10;
      came = still || !it.opens ? null : time;
      struck = it.strikes !== null ? (still ? -.4 * STRIKES : time) : null;
      shut = it.shut ? -10 : null;
    }
    last = still ? null : time;
    if (sized(it.fed) !== to) [from, to, since] = [shown.big, sized(it.fed), time];
    if (it.strikes !== null && struck === null) struck = time;
    if (it.strikes === null && struck !== null && time - struck > STRIKES) struck = null;
    if (it.shut && shut === null) shut = time;
    if (!it.shut) shut = null;
    // He takes it in, and it is more than he can hold for a moment.
    const k = min(1, (time - since) / SWELLS), u = k - 1, swells = 1 + 2.4 * u * u * u + 1.4 * u * u;
    const big = from + (to - from) * (k >= 1 ? 1 : swells);
    shown.big = big;
    const t = shut === null ? 0 : time - shut, h = struck === null ? 9 : time - struck, leans = h >= STRIKES ? 0 : step(.02, .24, h) * (1 - step(.62, STRIKES, h));
    const out = shut === null ? 0 : step(0, GOES_OUT, t), closes = shut === null ? 0 : step(SHUTS.after, SHUTS.after + SHUTS.takes, t) ** 1.6;
    const opens = came === null ? 1 : step(OPENS.after, OPENS.after + OPENS.takes, time - came);
    const comes = came === null ? 1 : step(RISES.after, RISES.after + RISES.takes, time - came);
    const fire = to <= 0 && from <= 0 ? .0 : .55 + .45 * min(1, max(0, big)), flare = .25 * exp(-max(0, time - since) * 5) * Number(since > -5);
    return { big, out, leans, comes, opens: min(opens, 1 - closes), glows: min(1, max(.02, (fire + flare) * min(1, big / FIRST) * (1 + .03 * sin(time * 7) + .02 * sin(time * 11.3))) * (1 - out)) };
  };
}
