import * as THREE from 'three';
import type { Kit, Piece, Point } from './kit.ts';
import { coat } from './kit.ts';

// A grown person (2026-12-24, as asked for: the men "should be more like MTF task force"), a hundred units tall on bare
// feet and seven and a half heads high. He has bones: his feet stand where a pose puts them, his hands hold what he holds,
// and his knees and elbows follow from that, so he can kneel, aim, stagger or run without one part of him being bent like
// rubber. Cloth lies in folds and has no shine; what is hard about him has edges. mtf.ts dresses him as a soldier, staff.ts
// as whoever else works at the Site.
const { sin, cos, abs, min, max, exp, PI, sign, hypot } = Math;

/** A cloth in a colour: dull, however the light falls on it. */
export const cloth = (color: number, glow = .05): number => coat(color, -.75, glow);
/** What is hard on him: a dull plastic or painted steel, a little shine on its edges. */
export const hard = (color: number, shine = .12, glow = .04): number => coat(color, shine, glow);
/** What is lit. */
export const lit = (color: number, glow = .9): number => coat(color, 0, glow);

// ---- shapes ------------------------------------------------------------------------------------------------------------

/** One ring of a body that runs up or down: how high, half how wide and how thick, how far ahead of the line, how square (2 round, 8 a box) and how far left or right. */
export type Ring = readonly [up: number, wide: number, thick: number, ahead?: number, square?: number, across?: number];
/** How far the skin stands out at an angle round it (0 at +x, a quarter turn at its front) and a share of the way along, 0 to 1. */
export type Fold = (angle: number, along: number, up: number) => number;

const between = (a: number, b: number, c: number, d: number, u: number): number => b + .5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a)));

/** A closed body through its rings. `shade`: its colour's share at a place; without one it is darker where a fold goes in. */
export function loft(rings: readonly Ring[], { round = 20, steps = 3, fold, shade }: { round?: number; steps?: number; fold?: Fold; shade?: (angle: number, along: number, fold: number) => number } = {}): THREE.BufferGeometry {
  const last = rings.length - 1, rows = last * steps + 1, rises = rings[last]![0] > rings[0]![0];
  const points: number[] = [], tints: number[] = [], index: number[] = [];
  const of = (i: number, u: number, k: number, none: number): number => between(rings[max(0, i - 1)]![k] ?? none, rings[i]![k] ?? none, rings[min(last, i + 1)]![k] ?? none, rings[min(last, i + 2)]![k] ?? none, u);
  const row = (r: number): void => {
    const i = min(last - 1, Math.floor(r / steps)), u = r / steps - i, along = r / (rows - 1);
    const up = of(i, u, 0, 0), wide = max(.02, of(i, u, 1, 0)), thick = max(.02, of(i, u, 2, 0)), ahead = of(i, u, 3, 0), power = 2 / max(1.2, of(i, u, 4, 2)), across = of(i, u, 5, 0);
    for (let k = 0; k < round; k++) {
      const a = k / round * 2 * PI, c = cos(a), s = sin(a), out = fold?.(a, along, up) ?? 0;
      points.push(across + sign(c) * abs(c) ** power * wide + c * out, up, ahead + sign(s) * abs(s) ** power * thick + s * out);
      const tint = shade?.(a, along, out) ?? min(1.18, max(.42, 1 + .8 * out));
      tints.push(tint, tint, tint);
    }
  };
  for (let r = 0; r < rows; r++) row(r);
  for (let r = 0; r < rows - 1; r++) for (let k = 0; k < round; k++) {
    const a = r * round + k, b = r * round + (k + 1) % round, c = a + round, d = b + round;
    if (rises) index.push(a, c, b, b, c, d); else index.push(a, b, c, b, d, c);
  }
  for (const end of [0, rows - 1]) {
    const from = points.length / 3, top = (end !== 0) === rises, i = end === 0 ? 0 : last;
    points.push(rings[i]![5] ?? 0, rings[i]![0], rings[i]![3] ?? 0); tints.push(.8, .8, .8);
    for (let k = 0; k < round * 3; k++) { points.push(points[(end * round) * 3 + k]!); tints.push(.8); }
    for (let k = 0; k < round; k++) { const a = from + 1 + k, b = from + 1 + (k + 1) % round; if (top) index.push(from, b, a); else index.push(from, a, b); }
  }
  const g = new THREE.BufferGeometry();
  g.setIndex(index);
  g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(tints, 3));
  g.computeVertexNormals();
  return g;
}

/** Folds of a cloth: ridges that cross one another and are deepest where it bends or bunches, near `at` along it, `wide` of it. */
export function folds(seed: number, deep: number, ...at: readonly (readonly [at: number, wide: number, much: number])[]): Fold {
  const ridge = (x: number): number => (1 - abs(sin(x))) ** 1.5 - .34;
  return (a, t) => {
    let much = .3;
    for (const [where, wide, how] of at) much += how * exp(-(((t - where) / wide) ** 2));
    const wave = .7 * sin(a * 2 + seed * 3.1) + .4 * sin(t * 9 + seed) + .3 * sin(a * 3 - t * 5 + seed);
    return deep * much * (ridge(t * 9 + a + seed + wave) + .8 * ridge(t * 7 - a * 1 + seed * 2.3 - wave) + .35 * ridge(t * 17 + a * 2 + seed * 1.7));
  };
}

/** Cloth that hangs open: a part of a loft from one angle round it to another (0 at +x, a quarter turn at its front), seen from both sides, `thick` through. */
export function hanging(rings: readonly Ring[], [start, stop]: readonly [number, number], { round = 16, steps = 4, fold, thick = .5 }: { round?: number; steps?: number; fold?: Fold; thick?: number } = {}): THREE.BufferGeometry {
  const last = rings.length - 1, rows = last * steps + 1, points: number[] = [], tints: number[] = [], index: number[] = [];
  const of = (i: number, u: number, k: number, none: number): number => between(rings[max(0, i - 1)]![k] ?? none, rings[i]![k] ?? none, rings[min(last, i + 1)]![k] ?? none, rings[min(last, i + 2)]![k] ?? none, u);
  for (const side of [0, 1]) for (let r = 0; r < rows; r++) {
    const i = min(last - 1, Math.floor(r / steps)), u = r / steps - i, along = r / (rows - 1), power = 2 / max(1.2, of(i, u, 4, 2));
    for (let k = 0; k <= round; k++) {
      const a = start + (stop - start) * k / round, c = cos(a), s = sin(a), out = (fold?.(a, along, of(i, u, 0, 0)) ?? 0) - side * thick * min(1, .3 + sin(k / round * PI) * 3);
      points.push(of(i, u, 5, 0) + sign(c) * abs(c) ** power * of(i, u, 1, 0) + c * out, of(i, u, 0, 0), of(i, u, 3, 0) + sign(s) * abs(s) ** power * of(i, u, 2, 0) + s * out);
      const tint = side === 1 ? .55 : min(1.18, max(.42, 1 + .8 * out)); tints.push(tint, tint, tint);
    }
  }
  const n = round + 1, falls = rings[last]![0] < rings[0]![0];
  for (const side of [0, 1]) for (let r = 0; r < rows - 1; r++) for (let k = 0; k < round; k++) {
    const a = side * rows * n + r * n + k, b = a + 1, c = a + n, d = c + 1;
    if (falls === (side === 0)) index.push(a, b, c, b, d, c); else index.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setIndex(index);
  g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(tints, 3));
  g.computeVertexNormals();
  return g;
}

/** Every face of it flat, with a hard edge between: what is made of steel or plate. */
export function flat(geometry: THREE.BufferGeometry): THREE.BufferGeometry {
  const g = geometry.index === null ? geometry : geometry.toNonIndexed();
  g.deleteAttribute('normal');
  g.computeVertexNormals();
  g.setIndex(Array.from({ length: g.getAttribute('position').count }, (_, k) => k));
  if (g !== geometry) geometry.dispose();
  return g;
}

/** A plate cut to an outline, `thick` through, its front at `thick / 2`, with an edge cut off at `edge`. */
export function plate(outline: readonly (readonly [number, number])[], thick: number, edge = thick * .25): THREE.BufferGeometry {
  const shape = new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y)));
  const g = new THREE.ExtrudeGeometry(shape, { depth: thick - 2 * edge, bevelEnabled: edge > 0, bevelThickness: edge, bevelSize: edge, bevelOffset: -edge, bevelSegments: 1, curveSegments: 12 });
  g.translate(0, 0, -(thick - 2 * edge) / 2);
  return flat(g);
}

/** A box with its edges cut off at `edge`, bent round a body of the radius `round` behind it (0 for none), its top `narrow` as wide as its foot. */
export function block(wide: number, high: number, thick: number, edge = min(wide, high, thick) * .16, round = 0, narrow = 1): THREE.BufferGeometry {
  const X = wide / 2, Y = high / 2, Z = thick / 2, x = X - edge, y = Y - edge, z = Z - edge, points: number[] = [], normals: number[] = [];
  const many = round === 0 ? 1 : 8;
  const put = (px: number, py: number, pz: number, nx: number, ny: number, nz: number): void => {
    const taper = 1 + (narrow - 1) * (py / high + .5);
    let qx = px * taper, qz = pz, mx = nx, mz = nz;
    if (round !== 0) { const t = qx / round, far = round + pz; qx = far * sin(t); qz = far * cos(t) - round; mx = nx * cos(t) + nz * sin(t); mz = nz * cos(t) - nx * sin(t); }
    points.push(qx, py, qz); normals.push(mx, ny, mz);
  };
  const face = (a: Point, b: Point, c: Point, d: Point): void => {
    const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]] as const, f = [d[0] - a[0], d[1] - a[1], d[2] - a[2]] as const;
    let n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]] as [number, number, number];
    const l = hypot(...n) || 1, out = n[0] * (a[0] + c[0]) + n[1] * (a[1] + c[1]) + n[2] * (a[2] + c[2]) < 0;
    n = [n[0] / l * (out ? -1 : 1), n[1] / l * (out ? -1 : 1), n[2] / l * (out ? -1 : 1)];
    const cuts = abs(a[0] - b[0]) > edge * 1.5 ? many : 1;
    for (let k = 0; k < cuts; k++) {
      const at = (p: Point, q: Point, u: number): Point => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, p[2] + (q[2] - p[2]) * u];
      const [A, B, C, D] = [at(a, b, k / cuts), at(a, b, (k + 1) / cuts), at(d, c, (k + 1) / cuts), at(d, c, k / cuts)] as const;
      for (const p of out ? [A, C, B, A, D, C] : [A, B, C, A, C, D]) put(...p, ...n);
    }
  };
  for (const s of [-1, 1]) {
    face([-x, -y, s * Z], [x, -y, s * Z], [x, y, s * Z], [-x, y, s * Z]);
    face([-x, s * Y, -z], [x, s * Y, -z], [x, s * Y, z], [-x, s * Y, z]);
    face([s * X, -y, -z], [s * X, y, -z], [s * X, y, z], [s * X, -y, z]);
    for (const r of [-1, 1]) {
      face([-x, r * y, s * Z], [x, r * y, s * Z], [x, r * Y, s * z], [-x, r * Y, s * z]);
      face([r * x, -y, s * Z], [r * x, y, s * Z], [r * X, y, s * z], [r * X, -y, s * z]);
      face([r * X, s * y, -z], [r * X, s * y, z], [r * x, s * Y, z], [r * x, s * Y, -z]);
      for (const q of [-1, 1]) face([r * x, q * y, s * Z], [r * X, q * y, s * z], [r * x, q * Y, s * z], [r * x, q * y, s * Z]);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  g.setIndex(Array.from({ length: points.length / 3 }, (_, k) => k));
  return g;
}

/** A shell over the top of a head, as far down as `rim` says at each angle round it (0 at his left, a quarter turn at his face), in radians from its top, and `thick` at its edge. */
export function dome(wide: number, high: number, deep: number, rim: (angle: number) => number, thick = .8, round = 40, rows = 14): THREE.BufferGeometry {
  const points: number[] = [], index: number[] = [];
  const all = rows + 3;
  for (let r = 0; r < all; r++) for (let k = 0; k < round; k++) {
    const a = k / round * 2 * PI, last = rim(a), t = r < rows ? r / (rows - 1) * last : last, out = r <= rows - 1 ? 0 : r === rows ? 0 : -thick, low = r === all - 1 ? thick * 2 : 0;
    points.push((wide + out) * sin(t) * cos(a), high * cos(t) + low, (deep + out) * sin(t) * sin(a));
  }
  for (let r = 0; r < all - 1; r++) for (let k = 0; k < round; k++) {
    const a = r * round + k, b = r * round + (k + 1) % round, c = a + round, d = b + round;
    index.push(a, b, c, b, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setIndex(index);
  g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  g.computeVertexNormals();
  return g;
}

/** A round bar from one point to another. */
export function rod(piece: Piece, color: number, from: Point, to: Point, thick: number, end = thick, sides_ = 14): void {
  const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to), way = b.clone().sub(a), long = way.length();
  const g = new THREE.CylinderGeometry(end, thick, long, sides_);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), way.normalize()));
  a.add(b).multiplyScalar(.5);
  piece.shape(color, g, a.x, a.y, a.z);
}

/** A strap laid along a line, `wide` across and `thick` through, its flat side turned away from `inside`. */
export function strap(piece: Piece, color: number, line: readonly Point[], wide: number, thick: number, inside: Point): void {
  const curve = new THREE.CatmullRomCurve3(line.map(p => new THREE.Vector3(...p))), many = max(2, (line.length - 1) * 5), points: number[] = [], index: number[] = [];
  const middle = new THREE.Vector3(...inside), way = new THREE.Vector3(), out = new THREE.Vector3(), over = new THREE.Vector3(), p = new THREE.Vector3();
  const rows: [number, number, number][][] = [];
  for (let k = 0; k <= many; k++) {
    curve.getPoint(k / many, p); curve.getTangent(k / many, way);
    out.copy(p).sub(middle); out.addScaledVector(way, -out.dot(way)).normalize();
    over.crossVectors(way, out);
    rows.push(([[-1, 0], [-1, 1], [1, 1], [1, 0]] as const).map(([a, b]) => [p.x + over.x * a * wide / 2 + out.x * b * thick, p.y + over.y * a * wide / 2 + out.y * b * thick, p.z + over.z * a * wide / 2 + out.z * b * thick]));
  }
  for (let k = 0; k < many; k++) for (let j = 0; j < 4; j++) for (const q of [rows[k]![j]!, rows[k + 1]![j]!, rows[k]![(j + 1) % 4]!, rows[k]![(j + 1) % 4]!, rows[k + 1]![j]!, rows[k + 1]![(j + 1) % 4]!]) { index.push(points.length / 3); points.push(...q); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  piece.shape(color, g, 0, 0, 0);
}

/** Shows a piece, or takes it out of the picture: gone, it is a point at its joint, so nothing measures him with it. Returns whether it is there. */
export function shown(piece: Piece, is: boolean): boolean {
  piece.visible = is;
  if (!is) { piece.scale.setScalar(1e-4); piece.position.set(0, 0, 0); }
  return is;
}

/** Letters and figures cut as a stencil is, five wide and seven high, for what is written across somebody. */
const GLYPHS: Readonly<Record<string, string>> = {
  '0': '01110 10001 10011 10101 11001 10001 01110', '1': '00100 01100 00100 00100 00100 00100 01110', '2': '01110 10001 00001 00110 01000 10000 11111', '3': '11110 00001 00001 01110 00001 00001 11110',
  '4': '00010 00110 01010 10010 11111 00010 00010', '5': '11111 10000 11110 00001 00001 10001 01110', '6': '01110 10000 10000 11110 10001 10001 01110', '7': '11111 00001 00010 00100 01000 01000 01000',
  '8': '01110 10001 10001 01110 10001 10001 01110', '9': '01110 10001 10001 01111 00001 00001 01110', '-': '00000 00000 00000 11111 00000 00000 00000',
  A: '01110 10001 10001 11111 10001 10001 10001', C: '01111 10000 10000 10000 10000 10000 01111', D: '11110 10001 10001 10001 10001 10001 11110', E: '11111 10000 10000 11110 10000 10000 11111', I: '11111 00100 00100 00100 00100 00100 11111',
  M: '10001 11011 10101 10101 10001 10001 10001', N: '10001 11001 10101 10011 10001 10001 10001', R: '11110 10001 10001 11110 10100 10010 10001', S: '01111 10000 10000 01110 00001 00001 11110', T: '11111 00100 00100 00100 00100 00100 00100', U: '10001 10001 10001 10001 10001 10001 01110', Y: '10001 10001 01010 00100 00100 00100 00100',
};
/** Writes `says` on a piece, `high` tall, its middle at a point: `skin` gives how far ahead the cloth or the plate is at a place, `behind` writes it on his back. */
export function letters(piece: Piece, color: number, says: string, [x, y, z]: Point, high: number, { skin = () => 0, behind = false, thick = .5, wide = .8 }: { skin?: (x: number, y: number) => number; behind?: boolean; thick?: number; wide?: number } = {}): void {
  const dot = high / 7, step = dot * wide, all = says.length * 6 - 1;
  [...says].forEach((letter, n) => GLYPHS[letter]?.split(' ').forEach((line, row) => {
    for (const run of line.matchAll(/1+/g)) {
      const from = n * 6 + run.index, long = run[0].length, pieces = max(1, Math.round(long / 2));
      for (let k = 0; k < pieces; k++) {
        const at = (from + (k + .5) * long / pieces - all / 2) * step, up = y + (3 - row) * dot;
        const g = new THREE.BoxGeometry(long / pieces * step * 1.02, dot * 1.02, thick);
        if (behind) g.rotateY(PI);
        const px = behind ? x - at : x + at, slope = Math.atan2(skin(px + .1, up) - skin(px - .1, up), .2);
        piece.shape(color, g.rotateY(-slope), px, up, z + skin(px, up));
      }
    }
  }));
}

// ---- bones -------------------------------------------------------------------------------------------------------------

/** A joint's place, never changed. */
type Joint = readonly [number, number, number];
export type Bones = { readonly hip: Joint; readonly thigh: number; readonly shin: number; readonly ankle: number; readonly waist: number; readonly shoulder: Joint; readonly arm: number; readonly fore: number; readonly wrist: number; readonly neck: number };
/** His measures, in hundredths of his height: where a joint is on the part it hangs from, and how long each bone is. */
export const BONES: Bones = { hip: [5.4, -1.2, 0], thigh: 24, shin: 22.4, ankle: 5.2, waist: 7, shoulder: [11.7, 18.9, -.4], arm: 16.4, fore: 13.8, wrist: 4.6, neck: 26.6 };

/** Where a foot stands: across, ahead and off the floor, how far it is turned out from straight ahead, and tipped with its heel up. */
export type Foot = readonly [across: number, ahead: number, up: number, turned: number, tipped: number];
/** Where something is and how it is turned (about x, y and z), from the chest. */
export type Spot = readonly [x: number, y: number, z: number, rx: number, ry: number, rz: number];
/** Where a hand is: the middle of its fist, the way its fingers go from the wrist, and the way its palm looks. */
export type Hold = readonly [x: number, y: number, z: number, fx: number, fy: number, fz: number, px: number, py: number, pz: number];
/** A way he stands. His right is the first of a pair: it is on the left of the picture. */
export type Pose = {
  /** Where his hips are: across, over the floor and ahead. */
  readonly hips: Point;
  readonly pelvis: Point;
  readonly chest: Point;
  readonly head: Point;
  readonly feet: readonly [Foot, Foot];
  /** What he holds. */
  readonly tool: Spot;
  /** Where his hands are, from the chest, when they hold nothing, and how far each has let go, 0 to 1. */
  readonly hands: readonly [Hold, Hold];
  readonly free: readonly [number, number];
  /** Which way each elbow and each knee points. */
  readonly elbows: readonly [Point, Point];
  readonly knees: readonly [Point, Point];
};

type Numbers = number | readonly Numbers[] | { readonly [k: string]: Numbers };
/** From one of two alike to the other. */
function blend<T extends Numbers>(a: T, b: T, k: number): T {
  if (typeof a === 'number') return a + ((b as number) - a) * k as T;
  if (Array.isArray(a)) return a.map((x, i) => blend(x, (b as readonly Numbers[])[i]!, k)) as unknown as T;
  const out: Record<string, Numbers> = {};
  for (const [name, x] of Object.entries(a)) out[name] = blend(x, (b as Record<string, Numbers>)[name]!, k);
  return out as T;
}
export const toward = (a: Pose, b: Pose, k: number): Pose => (k <= 0 ? a : k >= 1 ? b : blend(a, b, k));

/** Where a hand holds what he holds, on the tool. */
export type Grip = Hold;

/** The pieces of him, all of them hung from `stage`, which stands still on the floor whatever the kit does to its body. */
export type Man = {
  readonly stage: Piece;
  readonly pelvis: Piece;
  readonly chest: Piece;
  readonly head: Piece;
  readonly tool: Piece;
  readonly thighs: readonly [Piece, Piece];
  readonly shins: readonly [Piece, Piece];
  readonly feet: readonly [Piece, Piece];
  readonly arms: readonly [Piece, Piece];
  readonly fores: readonly [Piece, Piece];
  readonly hands: readonly [Piece, Piece];
  /** How far each hand is shut, 0 as it was made or painted, 1 a loose fist: for one out of a painting that has fingers to shut (body/worn.ts). Whoever builds him sets it as he stands. */
  readonly fists: [number, number];
  /** How far a bone of the file's turns that no hand moves (a jaw), by its name, 0 as it was painted. */
  readonly turns: Record<string, number>;
  /** How large something that hangs on him is, by its bone's name (`hang-net`), where that is not as it was painted, and all that hangs on it. */
  readonly hung: Record<string, number>;
  /** Has him stand as his file rests, where he himself rests otherwise: asked once, before his body is put on him (the Hammer Down in SCP-035's; body/worn.ts). */
  rests?: () => void;
  /** Has him stand so. Call it once a frame. `runs`: how far he is turned the way he runs, -1 to the left of the picture, 1 to the right. */
  stand(pose: Pose, grips?: readonly [Grip | null, Grip | null], runs?: number): void;
  /** Where a point of his chest, or of what he holds, is on the stage now. */
  at(of: 'chest' | 'tool' | 'head' | 'pelvis', point: Point): THREE.Vector3;
};

const pair = <T>(make: (side: -1 | 1, k: 0 | 1) => T): [T, T] => [make(-1, 0), make(1, 1)];

export function man(kit: Kit, turn: number, bones: Bones = BONES): Man {
  const { body, joint } = kit;
  kit.turn(turn);
  const stage = joint(body), pelvis = joint(stage), chest = joint(pelvis, 0, bones.waist, 0), head = joint(chest, 0, bones.neck, 0), tool = joint(chest);
  for (const p of [pelvis, chest, head, tool]) p.rotation.order = 'YXZ';
  const thighs = pair(() => joint(stage)), shins = pair(() => joint(stage)), feet = pair(() => joint(stage)), arms = pair(() => joint(stage)), fores = pair(() => joint(stage)), hands = pair(() => joint(stage));
  const V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion();
  const from = V(), to = V(), mid = V(), way = V(), pole = V(), x = V(), y = V(), z = V(), basis = new THREE.Matrix4(), mat = { pelvis: new THREE.Matrix4(), chest: new THREE.Matrix4(), tool: new THREE.Matrix4(), head: new THREE.Matrix4() };
  const own = Q(), held = Q(), loose = Q(), chestTurn = Q(), toolTurn = Q(), euler = new THREE.Euler(0, 0, 0, 'YXZ'), off = V(), free = V(), sway = Q();

  /** Lays a bone from `a` along `d`, its front to the pole. */
  const lay = (piece: Piece, a: THREE.Vector3, d: THREE.Vector3): void => {
    y.copy(d).negate();
    z.copy(pole).addScaledVector(d, -pole.dot(d)).normalize();
    x.crossVectors(y, z);
    piece.position.copy(a);
    piece.quaternion.setFromRotationMatrix(basis.makeBasis(x, y, z));
  };
  /** Two bones from `from` to `to`, the joint between them pushed out along `pole`; a little longer than they are, sooner than let go. */
  const limb = (upper: Piece, lower: Piece, one: number, two: number): void => {
    way.copy(to).sub(from);
    const far = way.length(), most = (one + two) * .9985, grow = max(1, far / most), a = one * grow, b = two * grow, l = min(far, most * grow);
    way.divideScalar(far || 1);
    const along = (a * a - b * b + l * l) / (2 * l), out = Math.sqrt(max(0, a * a - along * along));
    pole.addScaledVector(way, -pole.dot(way)).normalize();
    mid.copy(from).addScaledVector(way, along).addScaledVector(pole, out);
    lay(upper, from, way.copy(mid).sub(from).normalize());
    lay(lower, mid, way.copy(to).sub(mid).normalize());
    upper.scale.y = lower.scale.y = grow;
  };
  /** How a hand is turned. */
  const looking = (h: Hold): THREE.Quaternion => {
    y.set(h[3], h[4], h[5]).normalize();
    z.set(h[6], h[7], h[8]);
    z.addScaledVector(y, -z.dot(y)).normalize();
    x.crossVectors(y, z);
    return loose.setFromRotationMatrix(basis.makeBasis(x, y, z));
  };
  const put = (piece: Piece, spot: Spot): void => { piece.position.set(spot[0], spot[1], spot[2]); piece.rotation.set(spot[3], spot[4], spot[5]); };

  const stand: Man['stand'] = (pose, grips = [null, null], runs = 0) => {
    // The kit leans, sways and tips the whole body: he stands on his feet, and does that himself.
    sway.setFromEuler(euler.set(0, body.rotation.y + (sign(runs) * 1.42 - body.rotation.y) * abs(runs), 0));
    stage.quaternion.copy(body.quaternion).invert().multiply(sway);
    pelvis.position.set(...pose.hips);
    pelvis.rotation.set(...pose.pelvis);
    chest.rotation.set(...pose.chest);
    head.rotation.set(...pose.head);
    put(tool, pose.tool);
    for (const p of [pelvis, chest, head, tool]) p.updateMatrix();
    mat.pelvis.copy(pelvis.matrix);
    mat.chest.multiplyMatrices(mat.pelvis, chest.matrix);
    mat.head.multiplyMatrices(mat.chest, head.matrix);
    mat.tool.multiplyMatrices(mat.chest, tool.matrix);
    chestTurn.setFromRotationMatrix(mat.chest);
    toolTurn.setFromRotationMatrix(mat.tool);
    for (const [k, side] of [[0, -1], [1, 1]] as const) {
      const [across, ahead, up, turned, tipped] = pose.feet[k];
      const foot = feet[k];
      foot.rotation.set(tipped, turned, 0, 'YXZ');
      // Tipped, it stands on its toes, or on its heel.
      const ball = tipped < 0 ? -3.6 : 9.4;
      off.set(0, bones.ankle, -ball).applyEuler(euler.set(tipped, turned, 0));
      foot.position.set(across + off.x + ball * sin(turned), up + off.y, ahead + off.z + ball * cos(turned));
      from.set(side * bones.hip[0], bones.hip[1], bones.hip[2]).applyMatrix4(mat.pelvis);
      to.copy(foot.position);
      pole.set(...pose.knees[k]);
      limb(thighs[k], shins[k], bones.thigh, bones.shin);

      const grip = grips[k], hand = hands[k], gone = grip === null ? 1 : pose.free[k];
      own.copy(chestTurn).multiply(looking(pose.hands[k]));
      free.set(pose.hands[k][0], pose.hands[k][1], pose.hands[k][2]).applyMatrix4(mat.chest);
      if (grip !== null) {
        held.copy(toolTurn).multiply(looking(grip));
        to.set(grip[0], grip[1], grip[2]).applyMatrix4(mat.tool);
        free.lerp(to, 1 - gone);
        own.slerp(held, 1 - gone);
      }
      hand.quaternion.copy(own);
      hand.position.copy(free);
      to.copy(free).add(off.set(0, -bones.wrist, 0).applyQuaternion(own));
      from.set(side * bones.shoulder[0], bones.shoulder[1], bones.shoulder[2]).applyMatrix4(mat.chest);
      pole.set(...pose.elbows[k]).applyQuaternion(chestTurn);
      limb(arms[k], fores[k], bones.arm, bones.fore);
      // What he holds is out of his reach: his hand is where his arm ends.
      off.set(0, -bones.fore, 0).applyQuaternion(fores[k].quaternion).multiplyScalar(fores[k].scale.y).add(fores[k].position);
      hand.position.add(off.sub(to));
    }
  };
  const him: Man = { stage, pelvis, chest, head, tool, thighs, shins, feet, arms, fores, hands, fists: [0, 0], turns: {}, hung: {}, stand, at: (of, point) => new THREE.Vector3(...point).applyMatrix4(mat[of]) };
  kit.man(him);
  return him;
}
