import * as THREE from 'three';
import type { Build, Kit, Point } from './kit.ts';
import { gloss } from './kit.ts';

// The Grey Man, Act 1's boss (BRIEF 5.69; LN701), in the 3D cast (the figure pass, 2026-12-21). The owner, 2026-12-21: "I would
// like the Act 1 boss to be the Grey Man (also from there is no anti-memetics division). The Grey Man also has the
// anti-memetic field property".
//
// He is a photograph with a long exposure: the suit held still for it, and the face did not. So everything under his
// collar is one smooth, sharply cut skinned mesh (`tailor`), his face is dragged past the edge of his head by its own
// shader (`faceMaterial`), and two see-through copies show where the same exposure caught him before (`ghostMaterial`).
// `Pose` says how he is held, `hold` puts his bones there, and `greyMan` moves him.

const { cos, sin, PI, abs, min, max, sign, exp } = Math;
const clamp = (value: number, low = 0, high = 1) => min(high, max(low, value));
const mix = (from: number, to: number, share: number) => from + (to - from) * share;
const smooth = (low: number, high: number, value: number) => { const t = clamp((value - low) / (high - low)); return t * t * (3 - 2 * t); };
const mixed = (from: Point, to: Point, share: number): Point => [mix(from[0], to[0], share), mix(from[1], to[1], share), mix(from[2], to[2], share)];

// ---- his greys ----------------------------------------------------------------------------------------------------------

/** A cloth's colour, how metal it is and how much it glows. */
type Stuff = readonly [color: number, metal: number, glow: number];
const SUIT: Stuff = [0x86a2b0, .1, .06], LAPEL: Stuff = [0xa9c3cf, .28, .08], TROUSERS: Stuff = [0x7b96a4, .1, .06];
const SHIRT: Stuff = [0xd2e4ea, .04, .16], TIE: Stuff = [0x3f5260, .5, .05], SKIN: Stuff = [0xbfd2da, .04, .14];
/** The hand that comes out of the pocket: what it takes shows in it. */
const TAKING: Stuff = [0xcfe4ec, .04, .24];
const SHOE: Stuff = [0x34444f, .5, .04], SOLE: Stuff = [0x1c2831, .1, .02];
const SILK: Stuff = [0xf4fbff, .04, .5];

// ---- the tailor: one skinned mesh for all of him under the collar --------------------------------------------------------

/** Which bones hold a point of cloth, and how firmly. */
type Held = readonly (readonly [bone: number, weight: number])[];
const BONES = ['hips', 'waist', 'chest', 'neck', 'armA', 'foreA', 'handA', 'armB', 'foreB', 'handB', 'legA', 'shinA', 'footA', 'legB', 'shinB', 'footB'] as const;
type Bone = (typeof BONES)[number];
const bone = (name: Bone) => BONES.indexOf(name);

const SHOULDER = 75.6, ELBOW = 59.6, WRIST = 43.4, HIP = 49, KNEE = 27, ANKLE = 5.2;
const ARM_X = 15.2, LEG_X = 4.9, NECK = 81;

class Cloth {
  private position: number[] = [];
  private normal: number[] = [];
  private color: number[] = [];
  private coat: number[] = [];
  private weft: number[] = [];
  private bones: number[] = [];
  private weights: number[] = [];
  private index: number[] = [];

  /**
   * A sheet of `rows` by `cols` points, closed round each row when `wrap`; seen from outside, rows run up and columns run
   * right. `stripes` is how many of the cloth's stripes a row crosses.
   */
  sheet(stuff: Stuff, rows: number, cols: number, wrap: boolean, at: (row: number, col: number) => Point, held: (point: Point) => Held, stripes = 0) {
    const across = wrap ? cols + 1 : cols, geometry = new THREE.BufferGeometry(), points: number[] = [], index: number[] = [];
    for (let row = 0; row < rows; row++) for (let col = 0; col < across; col++) points.push(...at(row, col % cols));
    for (let row = 0; row + 1 < rows; row++) for (let col = 0; col + 1 < across; col++) {
      const a = row * across + col;
      index.push(a, a + 1, a + across, a + 1, a + 1 + across, a + across);
    }
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
    geometry.setIndex(index);
    geometry.computeVertexNormals();
    const normal = geometry.getAttribute('normal'), first = new THREE.Vector3(), last = new THREE.Vector3();
    if (wrap) for (let row = 0; row < rows; row++) {
      const a = row * across, b = a + cols;
      first.fromBufferAttribute(normal, a).add(last.fromBufferAttribute(normal, b)).normalize();
      normal.setXYZ(a, first.x, first.y, first.z);
      normal.setXYZ(b, first.x, first.y, first.z);
    }
    const tint = new THREE.Color(stuff[0]), offset = this.position.length / 3;
    this.position.push(...points);
    this.normal.push(...normal.array);
    for (let k = 0; k < points.length; k += 3) {
      this.color.push(tint.r, tint.g, tint.b);
      this.coat.push(stuff[1], stuff[2]);
      this.weft.push(k / 3 % across / cols * stripes, stripes > 0 ? 1 : 0);
      const grip = held([points[k]!, points[k + 1]!, points[k + 2]!]), total = grip.reduce((sum, [, weight]) => sum + weight, 0);
      for (let slot = 0; slot < 4; slot++) {
        this.bones.push(grip[slot]?.[0] ?? 0);
        this.weights.push((grip[slot]?.[1] ?? 0) / total);
      }
    }
    for (const at of index) this.index.push(at + offset);
    geometry.dispose();
  }

  /** A tube along a path, `radius(u)` wide on its two axes, its first axis turned toward `ref`; `square` 2 is round. */
  tube(stuff: Stuff, path: readonly Point[], radius: (u: number) => readonly [number, number], ref: Point, held: (point: Point) => Held, rows = 10, around = 12, square = 2, stripes = 0) {
    const curve = new THREE.CatmullRomCurve3(path.map(point => new THREE.Vector3(...point)));
    const toward = new THREE.Vector3(...ref), rings = Array.from({ length: rows }, (_, row) => {
      // The ends are rounded off, so a tube closes on itself.
      const u = .5 - .5 * cos(PI * row / (rows - 1)), center = curve.getPoint(u), along = curve.getTangent(u);
      const first = toward.clone().addScaledVector(along, -toward.dot(along)).normalize();
      return { u, center, first, second: along.clone().cross(first) };
    });
    this.sheet(stuff, rows, around, true, (row, col) => {
      const { u, center, first, second } = rings[row]!, angle = col / around * PI * 2, [a, b] = radius(u);
      const c = cos(angle), s = sin(angle);
      return center.clone().addScaledVector(first, a * sign(c) * abs(c) ** (2 / square)).addScaledVector(second, b * sign(s) * abs(s) ** (2 / square)).toArray();
    }, held, stripes);
  }

  finish(): THREE.BufferGeometry {
    const geometry = new THREE.BufferGeometry();
    geometry.setIndex(this.index);
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(this.position, 3));
    geometry.setAttribute('normal', new THREE.Float32BufferAttribute(this.normal, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(this.color, 3));
    geometry.setAttribute('coat', new THREE.Float32BufferAttribute(this.coat, 2));
    geometry.setAttribute('weft', new THREE.Float32BufferAttribute(this.weft, 2));
    geometry.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.bones, 4));
    geometry.setAttribute('skinWeight', new THREE.Float32BufferAttribute(this.weights, 4));
    return geometry;
  }
}

/** The jacket's cut by height: half its width, its depth in front and behind, and how square it is. */
type Ring = readonly [y: number, wide: number, front: number, back: number, square: number];
const JACKET: readonly Ring[] = [
  [38, 12.9, 7.6, 8.6, 2.3], [44, 11.9, 7.4, 8.2, 2.3], [50, 10.6, 7, 7.4, 2.3], [56, 9.1, 6.4, 6.2, 2.3], [60, 9, 6.4, 6, 2.3],
  [65, 10.7, 7.2, 6.4, 2.4], [70, 13.1, 7.9, 6.9, 2.5], [74, 14.9, 7.5, 6.8, 2.6], [77, 15.4, 6.4, 6.2, 2.6], [78.6, 13.4, 5.4, 5.7, 2.4],
  [80, 9.4, 4.7, 5.2, 2.2], [81.6, 5.2, 4.2, 4.6, 2],
];

/** A cut's ring at a height, smoothly between the rings given. */
function ringAt(rings: readonly Ring[], y: number): Ring {
  const last = rings.length - 1, at = clamp(rings.findIndex(ring => ring[0] > y) - 1, 0, last - 1) + (y >= rings[last]![0] ? last - 1 : 0);
  const k = min(at, last - 1), a = rings[max(0, k - 1)]!, b = rings[k]!, c = rings[k + 1]!, d = rings[min(last, k + 2)]!;
  const t = clamp((y - b[0]) / (c[0] - b[0]));
  const spline = (i: 1 | 2 | 3 | 4) => .5 * (2 * b[i] + (c[i] - a[i]) * t + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t * t + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * t ** 3);
  return [y, spline(1), spline(2), spline(3), spline(4)];
}

/** The point of a cut at a height and an angle round it (0 is his front, a quarter turn his left). */
function round(rings: readonly Ring[], y: number, angle: number, lift = 0): Point {
  const [, wide, front, back, square] = ringAt(rings, y), c = cos(angle), s = sin(angle);
  return [(wide + lift) * sign(s) * abs(s) ** (2 / square), y, ((c > 0 ? front : back) + lift) * sign(c) * abs(c) ** (2 / square)];
}

/** How far forward the jacket's front stands at a point. */
function chestAt(x: number, y: number): number {
  const [, wide, front, , square] = ringAt(JACKET, y);
  return front * max(0, 1 - min(1, abs(x) / wide) ** square) ** (1 / square);
}

const trunk = ([, y]: Point): Held => {
  if (y > 66) return [[bone('chest'), 1]];
  if (y > 57) { const up = smooth(57, 66, y); return [[bone('chest'), up], [bone('waist'), 1 - up]]; }
  const up = smooth(48, 57, y);
  return [[bone('waist'), up], [bone('hips'), 1 - up]];
};
/** The jacket's skirt goes a little with each leg under it. */
const skirt = (point: Point): Held => {
  const give = .4 * smooth(50, 38, point[1]) * smooth(0, 6, abs(point[0]));
  return [...trunk(point).map(([at, weight]) => [at, weight * (1 - give)] as const), [bone(point[0] < 0 ? 'legA' : 'legB'), give]];
};
const only = (name: Bone) => (): Held => [[bone(name), 1]];

type Spot = readonly [x: number, y: number];
function along(line: readonly Spot[], u: number): Spot {
  const at = min(line.length - 2, Math.floor(u * (line.length - 1))), t = u * (line.length - 1) - at, a = line[at]!, b = line[at + 1]!;
  return [mix(a[0], b[0], t), mix(a[1], b[1], t)];
}

/** A piece of cloth laid on his front between two edges, `lift` thick, its edges turned down. */
function patch(cloth: Cloth, stuff: Stuff, left: readonly Spot[], right: readonly Spot[], lift: number, rows: number, held: (point: Point) => Held = trunk, under = (x: number, y: number) => chestAt(x, y)) {
  const across = [0, .05, .12, .3, .5, .7, .88, .95, 1], high = [-.4, .55, 1, 1, 1, 1, 1, .55, -.4];
  cloth.sheet(stuff, rows + 2, across.length, false, (row, col) => {
    const u = clamp((row - 1) / (rows - 1)), a = along(left, u), b = along(right, u), t = across[col]!;
    const x = mix(a[0], b[0], t), y = mix(a[1], b[1], t);
    return [x, y, under(x, y) + lift * (row === 0 || row === rows + 1 ? -.3 : high[col]!)];
  }, held);
}

function tailor(): THREE.BufferGeometry {
  const cloth = new Cloth();
  // The jacket: closed at one button, cut away below it; on the pocket's side it is pushed back behind the wrist.
  const rows = 34, cols = 40, open = (y: number, side: number) => side < 0 ? 1.3 * clamp((58.5 - y) / 20.5) ** .84 : .9 * clamp((58.5 - y) / 20.5) ** 1.8;
  cloth.sheet(SUIT, rows, cols, false, (row, col) => {
    const v = row / (rows - 1), t = col / (cols - 1), near = min(t, 1 - t);
    const y = mix(38 + 6 * exp(-near * 26), 81.6, v ** .92);
    const from = open(y, 1), to = 2 * PI - open(y, -1);
    return round(JACKET, y, mix(from, to, t));
  }, skirt, 28);
  // The jacket's front edges, rolled.
  for (const side of [-1, 1]) {
    const path = Array.from({ length: 9 }, (_, k): Point => { const y = mix(58.5, 44, (k / 8) ** 1.1); return round(JACKET, y, side * open(y, side), .3); });
    cloth.tube(SUIT, path, () => [.5, .5], [0, 0, 1], skirt, 14, 6);
  }
  // The shirt, the tie, the lapels with their peaks, the collar over them, the pocket square, the flaps, the button.
  patch(cloth, SHIRT, [[-.2, 59], [-5.6, 81]], [[.2, 59], [5.6, 81]], .25, 10);
  patch(cloth, TIE, [[-1.6, 59], [-2.3, 66], [-1.35, 77]], [[1.6, 59], [2.3, 66], [1.35, 77]], .95, 10);
  patch(cloth, TIE, [[-1.3, 76.6], [-2.1, 80.2]], [[1.3, 76.6], [2.1, 80.2]], 1.9, 4);
  for (const side of [-1, 1]) {
    const face = (line: readonly Spot[]) => line.map(([x, y]): Spot => [side * x, y]);
    const lay = (stuff: Stuff, inner: readonly Spot[], outer: readonly Spot[], lift: number, rows: number) =>
      side > 0 ? patch(cloth, stuff, face(inner), face(outer), lift, rows) : patch(cloth, stuff, face(outer), face(inner), lift, rows);
    lay(LAPEL, [[-.5, 58.4], [2.2, 68], [4.4, 75.2]], [[.6, 57.8], [7.2, 67.2], [11.2, 76.4]], 1.15, 14);
    lay(LAPEL, [[4, 74.2], [5, 81.6]], [[8.4, 75.6], [6.6, 81.4]], 1.45, 6);
    if (side > 0) lay(LAPEL, [[4.8, 50.6], [5.2, 52.8]], [[10, 49.4], [10, 51.8]], .7, 3);
  }
  patch(cloth, SILK, [[8.8, 68.4], [8.6, 70.4], [9.7, 72.6]], [[12, 69], [12, 71.4], [10.5, 72]], .8, 6);
  cloth.tube(SOLE, [[.5, 58.6, 6.2], [.5, 58.6, 7.9]], u => [1.1 * sin(PI * u) ** .5, 1.1 * sin(PI * u) ** .5], [0, 1, 0], trunk, 6, 10);
  // The shirt's collar, open in two points over the knot.
  for (const side of [-1, 1]) {
    const inner: Spot[] = [[side * .5, 80.4], [side * 1.6, 83.4]], outer: Spot[] = [[side * 4, 77.6], [side * 5, 83]];
    const lean = (x: number, y: number) => 5.6 - .1 * x * x - .1 * (y - 80);
    if (side > 0) patch(cloth, SHIRT, inner, outer, .9, 5, only('chest'), lean); else patch(cloth, SHIRT, outer, inner, .9, 5, only('chest'), lean);
  }
  cloth.tube(SHIRT, [[0, 79, -.4], [0, 83.4, -.2]], u => [5 - .6 * u, 5.1 - .5 * u], [0, 0, 1], only('chest'), 5, 20);
  cloth.tube(SKIN, [[0, 78, 0], [0, 88, .3]], () => [3.7, 3.7], [0, 0, 1], only('neck'), 5, 16);
  // The trousers, with a crease down each leg; the shoes.
  cloth.tube(TROUSERS, [[0, 43.5, 0], [0, 51, 0], [0, 60, 0]], u => { const full = min(1, sin(PI * min(.5, u * 1.4)) + .1); return [5.8 * full, 8.9 * full]; },
    [0, 0, 1], ([, y]) => trunk([0, min(y, 58), 0]), 10, 24, 2.3, 24);
  for (const side of [-1, 1]) {
    const x = side * LEG_X, leg = side < 0 ? 'A' : 'B';
    const LEG: readonly Ring[] = [[3.4, 3.7, 4.6, 3.9, 2.2], [6, 3.45, 4, 3.8, 2.2], [14, 3.6, 3.9, 4, 2.2], [27, 4, 4.5, 4.2, 2.2], [38, 4.9, 5.4, 5.2, 2.2], [47, 5.3, 5.9, 5.8, 2.2], [52, 4.6, 5.2, 5, 2.2]];
    cloth.sheet(TROUSERS, 32, 20, true, (row, col) => {
      const y = mix(3.4, 52, row / 31), angle = col / 20 * 2 * PI, [a, b, c] = round(LEG, y, angle);
      const crease = (col === 0 ? .85 : 0) * (y < 46 ? 1 : 0), fold = .28 * sin(y * 1.9) * exp(-(((y - 7) / 3) ** 2));
      return [x + a * (1 + fold * .3), b - (col === 0 && row === 0 ? .6 : 0), c + crease + (c > 0 ? fold : 0)];
    }, ([, y]) => { const up = smooth(KNEE - 4, KNEE + 4, y); return [[bone(`leg${leg}`), up], [bone(`shin${leg}`), 1 - up]]; }, 14);
    // Long, narrow shoes; the sole is the shoe's own shape, wider and flat.
    const last: readonly (readonly [z: number, wide: number, high: number])[] = [[-5, .3, 2], [-4.6, 2.2, 4.4], [-2.4, 2.9, 5.6], [1, 3, 5.6], [4, 3, 4.6], [7.4, 3.35, 3.2], [10.4, 2.9, 2.6], [12.4, 1.7, 1.9], [13, .2, 1]];
    cloth.sheet(SHOE, last.length, 16, true, (row, col) => {
      const [z, wide, tall] = last[row]!, angle = col / 16 * 2 * PI, c = cos(angle);
      return [x - wide * sin(angle), .9 + tall * (c > 0 ? .3 + .7 * c ** .9 : .3 * (1 + c)), z];
    }, only(`foot${leg}`));
    cloth.sheet(SOLE, last.length, 16, true, (row, col) => {
      const [z, wide] = last[row]!, angle = col / 16 * 2 * PI, c = cos(angle), s = sin(angle), end = row === 0 || row === last.length - 1 ? .1 : 1;
      return [x - (wide + .16 * end) * sign(s) * abs(s) ** .4, .8 + .8 * end * sign(c) * abs(c) ** .4, z * 1.012];
    }, only(`foot${leg}`));
  }
  // The trousers' pocket his hand is in.
  cloth.tube(LAPEL, [[-6.4, 52.4, 5.2], [-8.6, 48.6, 5.1], [-10, 44.6, 3.6]], () => [.55, .55], [0, 0, 1], ([, y]) => [[bone('hips'), smooth(43, 51, y)], [bone('legA'), 1 - smooth(43, 51, y)]], 8, 7);
  // The sleeves, set in at a square shoulder, with a hand's breadth of cuff.
  for (const side of [-1, 1]) {
    const x = side * ARM_X, arm = side < 0 ? 'A' : 'B';
    const held = ([, y]: Point): Held => { const up = smooth(ELBOW - 3.6, ELBOW + 3.6, y); return [[bone(`arm${arm}`), up], [bone(`fore${arm}`), 1 - up]]; };
    const SLEEVE: readonly Ring[] = [[43.8, 2.5, 2.5, 2.5, 2], [44, 3.15, 3.25, 3.25, 2], [50, 3.35, 3.5, 3.6, 2], [59, 3.7, 3.9, 4.2, 2], [68, 4.1, 4.5, 4.6, 2], [74, 4.5, 5.1, 5, 2.1], [76.4, 4.1, 4.6, 4.5, 2.1], [78, 2, 2.3, 2.3, 2], [78.5, .1, .1, .1, 2]];
    cloth.sheet(SUIT, 32, 16, true, (row, col) => {
      const v = row / 31, y = row === 0 ? 43.8 : mix(44, 78.5, 1 - (1 - (v - .04) / .96) ** 1.25), [a, b, c] = round(SLEEVE, y, col / 16 * 2 * PI);
      const fold = .3 * sin(y * 1.5 + side) * exp(-(((y - ELBOW) / 4) ** 2));
      return [x + a, b, c + (c > 0 ? fold : 0)];
    }, held, 11);
    cloth.tube(SHIRT, [[x, 41.9, 0], [x, 46, 0]], () => [2.75, 2.6], [0, 0, 1], only(`fore${arm}`), 5, 14);
    for (let k = 0; k < 3; k++) cloth.tube(SOLE, [[x + side * 1.3, 45.4 + k * 1.6, -2.5], [x + side * 1.7, 45.4 + k * 1.6, -3.3]], u => [.5 * sin(PI * u) ** .5, .5 * sin(PI * u) ** .5], [0, 1, 0], only(`fore${arm}`), 4, 7);
    // A long hand, its palm toward him and its thumb in front. The one that comes out of the pocket is spread flat.
    const flat = side < 0, flesh = flat ? TAKING : SKIN, inward = -side, hand = only(`hand${arm}`);
    cloth.tube(flesh, [[x, 44, 0], [x, 41.5, .1], [x + inward * .2, 36.4, .2]], u => [mix(1.9, 3.1, smooth(0, .6, u)) * min(1, 2.4 * (1 - u) + .55), 1.35 - .15 * u], [0, 0, 1], hand, 9, 14, 2.3);
    for (let k = 0; k < 4; k++) {
      const z = 2.25 - k * 1.5, fan = flat ? (1.5 - k) * .9 : (1.5 - k) * .15, long = [6.6, 7.4, 7, 5.6][k]!, curl = flat ? -.4 : 2 + k * .5;
      cloth.tube(flesh, [[x + inward * .1, 38.2, z * .92], [x + inward * .1, 36.6, z], [x + inward * (.2 + curl * .3), 36.6 - long * .5, z + fan * .6], [x + inward * (.2 + curl), 36.6 - long * (flat ? 1 : .9), z + fan]],
        u => { const r = (.98 - .3 * u) * min(1, 3.4 * (1 - u) ** .6 + .12); return [r, r]; }, [0, 0, 1], hand, 9, 8);
    }
    cloth.tube(flesh, [[x + inward * .3, 41.8, 1.4], [x + inward * .7, 40, 3.2], [x + inward * 1.1, 37.8, flat ? 5.2 : 4], [x + inward * 1.2, 35.6, flat ? 6.4 : 4.2]],
      u => { const r = (1.25 - .35 * u) * min(1, 3.4 * (1 - u) ** .6 + .12); return [r, r]; }, [0, 0, 1], hand, 9, 8);
  }
  return cloth.finish();
}

// ---- the face -----------------------------------------------------------------------------------------------------------

const HEAD = { wide: 9.3, tall: 11.9, deep: 10 };
/** The bands the drag pulls out past the head: how high each lies (-1 the chin, 1 the crown), how broad, how long. */
const BANDS: readonly (readonly [at: number, broad: number, long: number])[] = [[.74, .13, .5], [.42, .12, .86], [.12, .1, 1.18], [-.16, .08, .66], [-.44, .1, 1], [-.76, .11, .42]];

function headShape(): THREE.BufferGeometry {
  const rows = 48, cols = 48, points: number[] = [], index: number[] = [];
  for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) {
    // Rows close enough together, all the way up, to carry the bands.
    const v = row / (rows - 1), y = mix(-cos(PI * v), 2 * v - 1, .6), a = col / cols * 2 * PI - PI, ring = max(.0001, 1 - y * y) ** .43;
    const c = cos(a), s = sin(a), front = max(0, c);
    // A long jaw, cheekbones, a brow, a nose, a chin; and the hair, a step proud of the skin.
    const jaw = 1 - .3 * smooth(.05, -1, y) - .05 * smooth(.4, 1, y);
    const at = (spot: number, high: number, wide: number, tall: number) => exp(-(((a - spot) / wide) ** 2) - (((y - high) / tall) ** 2));
    const nose = 1.5 * exp(-((a / .15) ** 2)) * smooth(.24, -.12, y) * smooth(-.3, -.16, y);
    const bumps = nose + .5 * at(0, .3, .7, .1) - .7 * (at(.4, .1, .2, .13) + at(-.4, .1, .2, .13)) + .4 * at(0, -.44, .4, .14) + .7 * at(0, -.8, .4, .16);
    const hair = smooth(-.02, .05, y - hairline(a)) * (.7 + .9 * exp(-(((a - .5) / .7) ** 2)) * smooth(.3, .6, y) * smooth(1, .75, y));
    const wide = (HEAD.wide * jaw + hair) * ring, deep = (HEAD.deep * (front > 0 ? .96 : 1) * (jaw * .6 + .4) + hair) * ring + bumps * (front > 0 ? 1 : 0);
    points.push(wide * s, HEAD.tall * y + hair * .5 * max(0, y), deep * c);
  }
  for (let row = 0; row + 1 < rows; row++) for (let col = 0; col < cols; col++) {
    const a = row * cols + col, b = row * cols + (col + 1) % cols;
    index.push(a, b, a + cols, b, b + cols, a + cols);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

/** Where his hair starts at an angle round the head, parted on one side (`hairAt` in `FACE` is the same line, for its colour). */
function hairline(angle: number): number {
  return mix(.47 + .12 * sin(angle * 1.6 + .5), -.12, smooth(.85, 1.3, abs(angle))) - .5 * smooth(1.6, 2.1, abs(angle));
}

/** The drag, on the head's shape: each band pulled out on the side it goes to, the more the nearer that side. */
const SMEAR = /* glsl */`
uniform float drag; uniform vec3 band[${BANDS.length}];
float pulled(float y) {
  float far = .12;
  for (int k = 0; k < ${BANDS.length}; k++) { float d = (y - band[k].x) / band[k].y; far += band[k].z * exp(-d * d); }
  return far;
}
vec3 smeared(vec3 p) {
  float side = drag < 0. ? -1. : 1.;
  float across = clamp((side * p.x / ${HEAD.wide.toFixed(1)} + .5) / 1.5, 0., 1.);
  p.x += drag * pulled(p.y / ${HEAD.tall.toFixed(1)}) * across * across * across;
  return p;
}`;

/** The face, drawn in the shader at an angle `a` round the head and a height `y`, so that the drag can blur it. */
const FACE = /* glsl */`
float hairAt(float a) { float s = abs(a); return mix(.47 + .12 * sin(a * 1.6 + .5), -.12, smoothstep(.85, 1.3, s)) - .5 * smoothstep(1.6, 2.1, s); }
float blot(float a, float y, float ca, float cy, float ra, float ry) { float u = (a - ca) / ra, v = (y - cy) / ry; return exp(-u * u - v * v); }
float inkAt(float a, float y) {
  float dark = 0.;
  for (int k = 0; k < 2; k++) {
    float c = k == 0 ? -.42 : .42;
    dark = max(dark, .95 * smoothstep(.2, .75, blot(a, y, c, .1, .25, .135)));
    dark = max(dark, .6 * smoothstep(.3, .6, blot(a, y, c, .36 - .08 * abs(a), .27, .035)));
  }
  return max(dark, .3 * blot(a, y, 0., -.25, .16, .05));
}
// His smile, dragged from \`low\` to \`high\` round the head: a curve, so its streak is found and not sampled.
float smileAt(float a, float y, float side, float far) {
  float low = max(-.62, min(a, a - side * far)), high = min(.62, max(a, a - side * far)), dark = 0.;
  if (low > high) return 0.;
  for (int k = 0; k < 2; k++) {
    float from = clamp((k == 0 ? -1. : 1.) * sqrt(max(0., (y + .53) / .42)), low, high);
    float thin = mix(1.1, .7, smoothstep(.3, .62, abs(from)));
    dark = max(dark, smoothstep(.075 * thin, .03 * thin, abs(y + .53 - .42 * from * from)) * (1. - .45 * abs(a - from) / max(far, .01)));
  }
  return dark;
}
// The face as it is, with everything on it dragged to one side: the ink keeps its darkest where it was and thins as it goes.
vec3 blurred(vec3 p) {
  float a = atan(p.x, p.z), y = p.y / ${HEAD.tall.toFixed(1)}, side = drag < 0. ? -1. : 1.;
  float far = min(1., abs(drag) / 10.) * (.3 + 1.3 * smoothstep(-.7, .8, side * a)), dark = 0., hair = 0.;
  for (int k = 0; k < 14; k++) {
    float t = float(k) / 13., from = a - side * far * t;
    dark = max(dark, inkAt(from, y) * (1. - .75 * t));
    hair += smoothstep(-.02, .03, y - hairAt(from)) / 14.;
  }
  dark = max(dark, smileAt(a, y, side, far));
  return mix(mix(vec3(.66, .8, .86), vec3(.03, .055, .08), dark), vec3(.045, .07, .095), hair);
}`;

/** What a head's shader is told each frame. */
function dragged() {
  return { drag: { value: 0 }, band: { value: BANDS.map(([at, broad, long]) => new THREE.Vector3(at, broad, long)) } };
}
type Dragged = ReturnType<typeof dragged>;

/** Moves a head's point by the drag, and turns its normal to the dragged shape. */
const DRAG_VERTEX = `
  vec3 along1 = normalize(abs(objectNormal.y) < .9 ? cross(vec3(0., 1., 0.), objectNormal) : vec3(1., 0., 0.)), along2 = cross(objectNormal, along1);
  vec3 seat = smeared(position), one = smeared(position + along1 * .05) - seat, two = smeared(position + along2 * .05) - seat;
  objectNormal = normalize(cross(one, two));`;

/** His face: the kit's gloss on the dragged shape, its streaks glowing as they leave him and gone at their ends. */
function faceMaterial(drag: Dragged) {
  const lit = gloss(), base = lit.material.onBeforeCompile;
  lit.material.vertexColors = false;
  lit.material.transparent = true;
  lit.material.onBeforeCompile = (shader, renderer) => {
    base.call(lit.material, shader, renderer);
    Object.assign(shader.uniforms, drag);
    shader.vertexShader = `varying vec3 seat0; varying float dragged;\n${SMEAR}\n${shader.vertexShader}`
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>${DRAG_VERTEX}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n seat0 = position; transformed = seat; dragged = abs(seat.x - position.x);`);
    shader.fragmentShader = `varying vec3 seat0; varying float dragged;\nuniform float drag;\n${FACE}\n${shader.fragmentShader}`
      .replaceAll('vColor.rgb', 'diffuseColor.rgb')
      .replace('#include <color_fragment>', `
        float leaving = smoothstep(1., 15., dragged);
        vec3 seen = blurred(seat0);
        diffuseColor.rgb *= seen;
        diffuseColor.a = 1. - .95 * smoothstep(8., 20., dragged);`)
      .replace('#include <opaque_fragment>', `
        outgoingLight += seen * diffuse * vec3(.55, .85, .95) * (.2 + 4.5 * leaving);
        #include <opaque_fragment>`);
  };
  return lit;
}

// ---- his copies ---------------------------------------------------------------------------------------------------------

/** A copy's point and its normal: a head's by the drag, the suit's as its bones hold it. */
const facingVertex = (drag: Dragged | null) => drag
  ? `vec3 objectNormal = normal;${DRAG_VERTEX}\n vec3 transformedNormal = normalMatrix * objectNormal; float dragged0 = abs(seat.x - position.x); vec3 transformed = seat;`
  : '#include <begin_vertex>\n float dragged0 = 0.;';

/** What a see-through copy is made of: a cool shine at its edges, almost nothing in the middle. */
function ghostMaterial(opacity: number, drag: Dragged | null) {
  const material = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false });
  const there = { value: opacity }, flinch = { value: 0 };
  material.customProgramCacheKey = () => `grey man's copy ${drag === null}`;
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, { there, flinch }, drag ?? {});
    shader.vertexShader = `varying vec3 facing, seat0; varying float dragged;\n${drag ? SMEAR : ''}\n${shader.vertexShader}`
      .replace('#include <begin_vertex>', `${facingVertex(drag)}\n facing = normalize(transformedNormal); dragged = dragged0; seat0 = position;`);
    shader.fragmentShader = `varying vec3 facing, seat0; varying float dragged; uniform float there, flinch;\n${drag ? `uniform float drag;\n${FACE}` : ''}\n${shader.fragmentShader}`
      .replace('#include <opaque_fragment>', `
        float edge = pow(1. - abs(facing.z), 1.4), lamp = .5 + .5 * dot(facing, normalize(vec3(-.5, .6, .5)));
        outgoingLight = mix(vec3(.2, .34, .42), vec3(.72, .93, 1.), .55 * lamp + .6 * edge) * diffuse;
        ${drag
          ? 'outgoingLight *= .1 + 1.9 * blurred(seat0).g; diffuseColor.a = there * (1.15 + .25 * edge) * (1. - smoothstep(5., 16., dragged));'
          : 'diffuseColor.a = there * (.42 + .75 * edge);'}
        outgoingLight = mix(outgoingLight, vec3(1.2), flinch);
        #include <opaque_fragment>`);
  };
  return { material, flinch };
}

/** Laid first under a copy, unseen, so only its nearest face shows and never what is inside it. */
function depthOnly(drag: Dragged | null) {
  const material = new THREE.MeshBasicMaterial({ colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 4 });
  material.customProgramCacheKey = () => `under grey man's copy ${drag === null}`;
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, drag ?? {});
    shader.vertexShader = `${drag ? SMEAR : ''}\n${shader.vertexShader}`.replace('#include <begin_vertex>', facingVertex(drag));
  };
  return material;
}

/** The suit: the kit's gloss with a woven stripe that stays with the cloth, and the smear that takes all of him when he is struck. */
function suitMaterial(smear: { value: number }) {
  const lit = gloss(), base = lit.material.onBeforeCompile;
  lit.material.side = THREE.DoubleSide;
  lit.material.onBeforeCompile = (shader, renderer) => {
    base.call(lit.material, shader, renderer);
    Object.assign(shader.uniforms, { smear });
    shader.vertexShader = `attribute vec2 weft; varying vec2 woven; uniform float smear;\n${shader.vertexShader}`
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n woven = weft;')
      .replace('#include <project_vertex>', `${STRUCK_VERTEX}\n#include <project_vertex>`);
    shader.fragmentShader = `varying vec2 woven;\n${shader.fragmentShader}`
      .replace('#include <color_fragment>', `#include <color_fragment>
        float line = abs(fract(woven.x) - .5), soft = max(fwidth(woven.x), .04);
        if (!gl_FrontFacing) diffuseColor.rgb *= .3;
        diffuseColor.rgb *= 1. + .4 * woven.y * (1. - smoothstep(.05, .05 + soft, line)) * smoothstep(.5, .2, soft);`);
  };
  return lit;
}

/** Struck, all of him is dragged sideways in bands, the way his face always is: whatever faces the way it goes is pulled out. */
const STRUCK_VERTEX = `
  float rise = transformed.y, tongue = .35 + .65 * pow(.5 + .5 * sin(rise * .62 + 2. * sin(rise * .19)), 2.);
  transformed.x += smear * tongue * (1.5 + 15. * smoothstep(-.1, 1., normalize(objectNormal).x));`;

// ---- how he stands ------------------------------------------------------------------------------------------------------

const PARTS = ['hipsAt', 'hipsTurn', 'waistTurn', 'chestTurn', 'neckTurn', 'handA', 'elbowA', 'palmA', 'handB', 'elbowB', 'palmB', 'footA', 'soleA', 'footB', 'soleB', 'handSize'] as const;
/**
 * How he is held: his hips moved and turned, his trunk and head turned, each wrist and ankle at a point, each elbow toward
 * a side, each hand and shoe turned, and each hand's size (one in a pocket is drawn in). `A` is his right, on screen-left.
 */
type Pose = Readonly<Record<(typeof PARTS)[number], Point>>;
const between = (from: Pose, to: Pose, share: number): Pose =>
  share <= 0 ? from : Object.fromEntries(PARTS.map(part => [part, mixed(from[part], to[part], share)])) as Pose;

/** At ease: his weight on one hip, one hand in his pocket, much too much at home. */
const EASE: Pose = {
  hipsAt: [2.8, -.7, 0], hipsTurn: [0, .04, .13], waistTurn: [-.06, 0, -.1], chestTurn: [-.06, .04, -.15], neckTurn: [.05, -.18, .17],
  handA: [-8, 48.8, 1.6], elbowA: [-1, 0, -.6], palmA: [-.2, -.2, .5], handSize: [.3, 1, 1],
  handB: [18.4, 44.6, 2.6], elbowB: [.4, 0, -1], palmB: [-.12, .1, .06],
  footA: [-9.4, ANKLE, 5.4], soleA: [0, -.5, 0], footB: [4.8, ANKLE, -1.4], soleB: [0, .3, 0],
};
/** Halfway: the hand is out of the pocket and on its way. */
const HALF: Pose = {
  hipsAt: [-3, -1, 1], hipsTurn: [0, -.2, .06], waistTurn: [0, -.08, 0], chestTurn: [0, -.12, 0], neckTurn: [.05, .1, .15],
  handA: [-36, 57, 13], elbowA: [-.5, -.4, -.7], palmA: [0, .3, -1.5],
  handB: [15, 46, 5], elbowB: [.8, 0, -.8], palmB: [-.12, .1, .06], handSize: [1.2, 1, 1],
  footA: [-15, ANKLE + 2.4, 6], soleA: [-.2, -.8, 0], footB: [6, ANKLE, -2.4], soleB: [0, .1, 0],
};
/** The hand laid flat on you, at the end of a long arm; the other has gone into its own pocket. */
const REACH: Pose = {
  hipsAt: [-9, -3.6, 1], hipsTurn: [0, -.45, .02], waistTurn: [0, -.12, .06], chestTurn: [0, -.16, .08], neckTurn: [.06, .42, .12],
  handA: [-58, 76, 9], elbowA: [-.2, -1, -.3], palmA: [0, .95, -PI],
  handB: [2.4, 49, 3], elbowB: [1, 0, -.6], palmB: [-.12, .3, -.4], handSize: [1.45, .4, 1],
  footA: [-23, ANKLE, 6], soleA: [0, -1, 0], footB: [9, ANKLE + 1.6, -5], soleB: [.34, -.2, 0],
};
/** Waiting for a card: the arm half up from the elbow, the palm open, and the rest of him as much at ease as ever. */
const ASKS = { handA: [-26, 58, 20], elbowA: [-.6, -.6, -.6], palmA: [-2.6, .6, 1.3], handSize: [1.3, 1, 1] } as const satisfies Partial<Pose>;
/** Struck: it goes through him, he leans with it, and the hand stays in the pocket. */
const STRUCK: Pose = {
  ...EASE, hipsAt: [3.4, -.8, -1], chestTurn: [-.14, .16, -.2], waistTurn: [-.08, .05, -.12], neckTurn: [-.12, .1, -.24], handB: [23, 46, 6], palmB: [-.3, .1, .4],
};

/** His reach opens early and ends slowly: he is never in a hurry. */
function attacking(attack: number, ease: Pose): Pose {
  const open = 1 - (1 - attack) ** 2.4;
  return open < .5 ? between(ease, HALF, open * 2) : between(HALF, REACH, open * 2 - 1);
}

/** A step of his stroll at a phase of his walk (0 to 1), toward +z; the root turns him where he goes. */
function strolling(phase: number): Pose {
  const foot = (at: number, x: number): Point => { const turn = at * 2 * PI; return [x, ANKLE + 3.6 * max(0, sin(turn)) + 4 * max(0, cos(turn)), 13 * -cos(turn)]; };
  const sole = (at: number): Point => { const turn = at * 2 * PI; return [-.35 * max(0, -cos(turn)) + .5 * max(0, cos(turn)), 0, 0]; };
  const swing = cos(phase * 2 * PI);
  return {
    hipsAt: [0, -2.2, 0], hipsTurn: [.04, .1 * swing, .03 * swing], waistTurn: [0, -.08 * swing, 0], chestTurn: [.02, -.1 * swing, 0], neckTurn: [.02, .5, .1],
    handA: [-9, 48.4, 2.4], elbowA: [-1, 0, -.6], palmA: [-.2, -.2, .5], handSize: [.3, 1, 1],
    handB: [17.4, 46, 10 * -swing], elbowB: [.3, 0, -1], palmB: [.25 * swing, .1, .06],
    footA: foot(phase, -3.6), soleA: sole(phase), footB: foot(phase + .5, 3.6), soleB: sole(phase + .5),
  };
}

/** One of him, and his bones. */
type Man = { readonly root: THREE.Group; readonly bones: Readonly<Record<Bone, THREE.Bone>> };

/** Where each bone's joint lies in the cloth as it is cut: standing straight, arms down. */
const REST: Readonly<Record<Bone, Point>> = {
  hips: [0, 50, 0], waist: [0, 57, 0], chest: [0, 66, 0], neck: [0, NECK, 0],
  armA: [-ARM_X, SHOULDER, 0], foreA: [-ARM_X, ELBOW, 0], handA: [-ARM_X, WRIST, 0], armB: [ARM_X, SHOULDER, 0], foreB: [ARM_X, ELBOW, 0], handB: [ARM_X, WRIST, 0],
  legA: [-LEG_X, HIP, 0], shinA: [-LEG_X, KNEE, 0], footA: [-LEG_X, ANKLE, 0], legB: [LEG_X, HIP, 0], shinB: [LEG_X, KNEE, 0], footB: [LEG_X, ANKLE, 0],
};

/** Hangs a man of the shared cloth on `parent`: his trunk's bones each on the one below, his limbs' on him, each at its place in the cloth. */
function stand(parent: THREE.Group, cloth: THREE.BufferGeometry, face: THREE.BufferGeometry, suit: readonly THREE.Material[], skin: readonly THREE.Material[]): Man {
  const root = new THREE.Group();
  parent.add(root);
  const bones = Object.fromEntries(BONES.map(name => [name, new THREE.Bone()])) as Record<Bone, THREE.Bone>;
  root.add(...BONES.map(name => bones[name]));
  for (const name of BONES) bones[name].position.set(...REST[name]);
  for (const [name, below] of [['waist', 'hips'], ['chest', 'waist'], ['neck', 'chest']] as const) {
    bones[below].add(bones[name]);
    bones[name].position.y = REST[name][1] - REST[below][1];
  }
  const skeleton = new THREE.Skeleton(BONES.map(name => bones[name]), BONES.map(name => new THREE.Matrix4().makeTranslation(...REST[name]).invert()));
  for (const material of suit) {
    const mesh = new THREE.SkinnedMesh(cloth, material);
    mesh.frustumCulled = false;
    root.add(mesh);
    mesh.bind(skeleton, new THREE.Matrix4());
  }
  cloth.addEventListener('dispose', () => skeleton.dispose());
  const head = new THREE.Group();
  head.position.set(0, 10.8, 1);
  bones.neck.add(head);
  for (const material of skin) {
    const mesh = new THREE.Mesh(face, material);
    mesh.frustumCulled = false;
    head.add(mesh);
  }
  return { root, bones };
}

const joint = new THREE.Vector3(), reach = new THREE.Vector3(), side = new THREE.Vector3(), up = new THREE.Vector3(), out = new THREE.Vector3(), basis = new THREE.Matrix4();

/** Bends a limb of two bones (`first` and `second` long) from its joint on the trunk to a point, its elbow or knee toward `pole`; `hinge` is the way it folds. */
function bend(at: THREE.Vector3, [upper, lower, end]: readonly [THREE.Bone, THREE.Bone, THREE.Bone], first: number, second: number, to: Point, pole: Point, hinge: 1 | -1) {
  reach.set(...to).sub(at);
  const far = min(reach.length(), (first + second) * .999), towards = reach.normalize();
  const rise = (first * first + far * far - second * second) / (2 * far), off = Math.sqrt(max(0, first * first - rise * rise));
  out.set(...pole).addScaledVector(towards, -towards.dot(out)).normalize();
  side.copy(towards).cross(out).multiplyScalar(hinge);
  upper.position.copy(at);
  lower.position.copy(at).addScaledVector(towards, rise).addScaledVector(out, off);
  end.position.copy(at).addScaledVector(towards, far);
  for (const [piece, next] of [[upper, lower], [lower, end]] as const) {
    up.copy(piece.position).sub(next.position).normalize();
    piece.quaternion.setFromRotationMatrix(basis.makeBasis(side, up, out.copy(side).cross(up)));
  }
}

/** Puts a man in a pose. */
function hold(man: Man, pose: Pose) {
  const { bones } = man;
  bones.hips.position.set(REST.hips[0] + pose.hipsAt[0], REST.hips[1] + pose.hipsAt[1], REST.hips[2] + pose.hipsAt[2]);
  bones.hips.rotation.set(...pose.hipsTurn);
  bones.waist.rotation.set(...pose.waistTurn);
  bones.chest.rotation.set(...pose.chestTurn);
  bones.neck.rotation.set(...pose.neckTurn);
  for (const piece of [bones.hips, bones.waist, bones.chest]) piece.updateMatrix();
  const hips = bones.hips.matrix, chest = hips.clone().multiply(bones.waist.matrix).multiply(bones.chest.matrix);
  for (const [arm, x, to, pole, palm, size] of [
    ['A', -ARM_X, pose.handA, pose.elbowA, pose.palmA, pose.handSize[0]],
    ['B', ARM_X, pose.handB, pose.elbowB, pose.palmB, pose.handSize[1]],
  ] as const) {
    joint.set(x, SHOULDER - REST.chest[1], 0).applyMatrix4(chest);
    bend(joint, [bones[`arm${arm}`], bones[`fore${arm}`], bones[`hand${arm}`]], SHOULDER - ELBOW, ELBOW - WRIST, to, pole, 1);
    bones[`hand${arm}`].rotation.set(palm[0], palm[1], palm[2], 'YZX');
    bones[`hand${arm}`].scale.setScalar(size);
  }
  for (const [leg, x, to, sole] of [['A', -LEG_X, pose.footA, pose.soleA], ['B', LEG_X, pose.footB, pose.soleB]] as const) {
    joint.set(x, HIP - REST.hips[1], 0).applyMatrix4(hips);
    bend(joint, [bones[`leg${leg}`], bones[`shin${leg}`], bones[`foot${leg}`]], HIP - KNEE, KNEE - ANKLE, to, [sin(sole[1]), 0, cos(sole[1])], -1);
    bones[`foot${leg}`].rotation.set(sole[0], sole[1], sole[2], 'YXZ');
  }
}

// ---- him ----------------------------------------------------------------------------------------------------------------

// The Grey Man: tall, lean and much too at ease, his weight on one hip and a hand in his pocket, in the best-cut suit in the
// place, his polite smile streaming away past the side of his head. His copies stroll up behind him, and the fainter the copy
// the clearer its face: you can only make him out where he no longer is. At rest one toe taps and the face slides; every few
// seconds it almost comes clear, and at that moment he is simply a step to the side. His attack is unhurried: the hand
// comes out of the pocket and is laid flat on you at the end of a long arm, the other hand goes into its own pocket, and his
// copies arrive behind him with their hands still on the way. Struck, all of him is dragged the way his face is, and comes back.
function greyMan(kit: Kit) {
  kit.turn(.22);
  const cloth = tailor(), face = headShape(), smear = { value: 0 };
  const suit = suitMaterial(smear), drag = dragged(), skin = faceMaterial(drag);
  const him = stand(kit.body, cloth, face, [suit.material], [skin.material]);
  const copies = [.62, .32].map((opacity, k) => {
    const pull = dragged(), body = ghostMaterial(opacity, null), head = ghostMaterial(opacity, pull);
    return { k, pull, body, head, man: stand(kit.body, cloth, face, [depthOnly(null), body.material], [depthOnly(pull), head.material]) };
  });
  // The cast measures a figure by its first pose: for it the copies stand inside him, so the stage sets him, and not the
  // three of them, at his place and his height.
  let measured = false;
  kit.move((time, attack, hit) => {
    // Every few seconds the face very nearly comes clear, and at that moment he is simply a step to the side.
    const turn = Math.floor((time + 2.2) / BEAT), since = time + 2.2 - turn * BEAT;
    const here = STEPS[turn % STEPS.length]!, before = STEPS[(turn + STEPS.length - 1) % STEPS.length]!;
    const clear = smooth(5, 5.7, since) * (1 - attack) * (1 - hit), slung = turn === 0 ? 0 : exp(-since * 3.2);
    suit.flinch.value = skin.flinch.value = kit.mood.pale;
    suit.charge.value = skin.charge.value = attack;
    smear.value = hit;
    slide(drag, time, (15 + 1.6 * sin(time * 1.7)) * (1 - .9 * clear) + 11 * slung + 10 * hit + 5 * attack);
    const breath = sin(time * 1.5), tap = max(0, sin(time * 2.8)) ** 2;
    const ease: Pose = {
      ...EASE, chestTurn: [-.06 + .014 * breath, .04, -.15 + .01 * sin(time * .7)],
      neckTurn: [.05, -.18 + .07 * sin(time * .55), .17 + .05 * sin(time * .8)], soleA: [-.3 * tap, -.5, 0],
      handB: [18.4 + .3 * breath, 44.6 + .25 * breath, 2.6 + sin(time * .9)],
    };
    hold(him, between(attacking(attack, between(ease, { ...ease, ...ASKS }, kit.stands('asks', time))), STRUCK, hit));
    him.root.position.x = here * (1 - attack);
    for (const { k, pull, body, head, man } of copies) {
      slide(pull, time + k + 1, mix(8 - 6 * k, 14, attack) + 10 * hit);
      body.flinch.value = head.flinch.value = .75 * kit.mood.pale;
      const late = attack * (.33 - .12 * k);
      hold(man, between(strolling(.08 + k * .3 + time * .12), attacking(late, EASE), smooth(0, .3, attack)));
      // His copies come after him: they stroll to where he already is.
      const follow = mix(before, here, smooth(0, 1.6 + k, since)) * (1 - attack);
      man.root.position.set(follow + mix(24 + 17 * k, 4 + 13 * k, attack) + 7 * (k + 1) * hit, 0, -24 - 9 * k);
      man.root.rotation.y = -.75 * (1 - attack);
      if (!measured) man.root.position.set(0, 50, 0);
      man.root.scale.setScalar(measured ? 1 : .01);
    }
    measured = true;
  });
}

/** Where he stands, a step this way or that, one after another, and the seconds he stays. */
const STEPS = [0, 8, -5, 3], BEAT = 6.4;

/** Drags a face so far, its bands never still. */
function slide(face: Dragged, time: number, far: number) {
  face.drag.value = far;
  BANDS.forEach(([at, broad, long], k) => face.band.value[k]!.set(at + .025 * sin(time * (.9 + k * .13) + k), broad, long * (1 + .22 * sin(time * (1.1 + k * .37) + k * 2.1))));
}

/** By kind, the key behind `enemy/` and `beast_`. */
export const GREY_MAN_FIGURES: Readonly<Record<string, Build>> = { grey: greyMan };
