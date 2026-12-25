import * as THREE from 'three';
import type { Point } from '../kit.ts';
import { loft, type Ring } from '../man.ts';
import type { Shade } from './puppet.ts';

// What small houses and small creatures are put together from (2026-12-24): boards, shingles, bricks and feathers, each one a
// real one with edges of its own, no two quite the same colour.

const { sin, cos, abs, max, min, floor, PI } = Math;

/** The same throws of the dice every time. */
export function dice(seed: number): () => number {
  let at = seed * 7919 + 17;
  return () => { at = at * 48271 % 2147483647; return at / 2147483647; };
}

/** A shape out of flat faces, each named by its corners against the clock as one looks at it. */
export function faces(all: readonly (readonly Point[])[]): THREE.BufferGeometry {
  const points: number[] = [], normals: number[] = [], index: number[] = [], a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (const face of all) {
    const from = points.length / 3;
    a.set(...face[0]!); b.set(...face[1]!).sub(a); c.set(...face[2]!).sub(a);
    const n = b.cross(c).normalize();
    for (const p of face) { points.push(...p); normals.push(n.x, n.y, n.z); }
    for (let k = 1; k < face.length - 1; k++) index.push(from, from + k, from + k + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setIndex(index);
  g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  return g;
}

/** A board lying on a wall that faces +z: its front with its edges cut off at `edge`, its back open. Its middle is at 0, its front at `thick`. */
export function board(wide: number, high: number, thick: number, edge = min(wide, high, thick) * .3): THREE.BufferGeometry {
  const X = wide / 2, Y = high / 2, x = X - edge, y = Y - edge, z = thick - edge;
  const front: Point[] = [[-x, -y, thick], [x, -y, thick], [x, y, thick], [-x, y, thick]], rim: Point[] = [[-X, -Y, z], [X, -Y, z], [X, Y, z], [-X, Y, z]], foot: Point[] = [[-X, -Y, 0], [X, -Y, 0], [X, Y, 0], [-X, Y, 0]];
  const all: Point[][] = [front];
  for (let k = 0; k < 4; k++) { const j = (k + 1) % 4; all.push([rim[k]!, rim[j]!, front[j]!, front[k]!], [foot[k]!, foot[j]!, rim[j]!, rim[k]!]); }
  return faces(all);
}

/** The same with nothing at its sides but the slope of its edges, for the many small ones that lie side by side: a brick, a shingle, a cut stone. */
export function tile(wide: number, high: number, thick: number, edge = min(wide, high, thick) * .3): THREE.BufferGeometry {
  const X = wide / 2, Y = high / 2, x = X - edge, y = Y - edge, front: Point[] = [[-x, -y, thick], [x, -y, thick], [x, y, thick], [-x, y, thick]], foot: Point[] = [[-X, -Y, 0], [X, -Y, 0], [X, Y, 0], [-X, Y, 0]];
  return faces([front, ...[0, 1, 2, 3].map(k => [foot[k]!, foot[(k + 1) % 4]!, front[(k + 1) % 4]!, front[k]!])]);
}

/** Turns a shape and sets it down: about x, then y, then z, as it is said, and then to `at`. */
export function set(g: THREE.BufferGeometry, at: Point, x = 0, y = 0, z = 0): THREE.BufferGeometry {
  if (x !== 0) g.rotateX(x);
  if (y !== 0) g.rotateY(y);
  if (z !== 0) g.rotateZ(z);
  return g.translate(...at);
}

/** What is left of a stretch along a wall between its holes. */
export type Hole = readonly [left: number, right: number, low: number, high: number];
export function between(left: number, right: number, low: number, high: number, holes: readonly Hole[]): readonly (readonly [number, number])[] {
  let rest: (readonly [number, number])[] = [[left, right]];
  for (const [l, r, b, t] of holes) if (b < high - .05 && t > low + .05) rest = rest.flatMap(([a, z]) => (r <= a || l >= z ? [[a, z] as const] : [...(l > a ? [[a, l] as const] : []), ...(r < z ? [[r, z] as const] : [])]));
  return rest.filter(([a, z]) => z - a > .2);
}

/** A feather or a leaf along +y from 0, `long` by `wide`, with a ridge down its middle and its end bent out by `curl`. Closed, so it is seen from both sides; `root`: how dark it is where it comes out from under the next one. */
export function feather(long: number, wide: number, curl = .2, blunt = .6, thick = wide * .22, root = .62, rows = 5): THREE.BufferGeometry {
  const points: number[] = [0, 0, 0], index: number[] = [], tints: number[] = [.55, .55, .55];
  for (let r = 1; r < rows; r++) {
    const u = r / rows, w = wide / 2 * sin(PI * min(1, u ** blunt * .93 + .04)) ** .7, y = long * u, z = curl * long * u * u, t = thick * (1 - .7 * u);
    points.push(-w, y, z - .15 * w, 0, y, z + t, w, y, z - .15 * w, 0, y, z - t * .4);
    const s = root + (1.12 - root) * u; tints.push(s, s, s, s * .86, s * .86, s * .86, s, s, s, s * .5, s * .5, s * .5);
  }
  points.push(0, long, curl * long); tints.push(1.1, 1.1, 1.1);
  const end = points.length / 3 - 1, at = (r: number, k: number): number => 1 + (r - 1) * 4 + k % 4;
  for (let k = 0; k < 4; k++) {
    index.push(0, at(1, k + 1), at(1, k));
    for (let r = 1; r < rows - 1; r++) index.push(at(r, k), at(r, k + 1), at(r + 1, k), at(r, k + 1), at(r + 1, k + 1), at(r + 1, k));
    index.push(at(rows - 1, k), at(rows - 1, k + 1), end);
  }
  const g = new THREE.BufferGeometry();
  g.setIndex(index);
  g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(tints, 3));
  g.computeVertexNormals();
  return g;
}

/** A part of a scaled leg or toe along -y: plate over plate down its front, `many` of them, small ones behind. */
export function scaled(rings: readonly Ring[], many: number, deep = .12): THREE.BufferGeometry {
  const saw = (t: number): number => { const u = t * many - floor(t * many); return u < .12 ? u / .12 : 1 - .8 * (u - .12) / .88; };
  return loft(rings, { round: 14, steps: max(3, Math.ceil(many * 5 / (rings.length - 1))), fold: (a, t) => { const front = max(0, sin(a)); return deep * (front > .25 ? saw(t) * front * 2.4 : .7 * saw(t * 1.7) * (.5 + .5 * abs(cos(a * 5)))); }, shade: (a, t) => { const front = max(0, sin(a)), s = saw(front > .25 ? t : t * 1.7); return .62 + .42 * s; } });
}

/** Darker towards the floor and under what stands out over it: how much light reaches the foot and the top of a stretch from `low` to `high`. */
export const lightUp = (low: number, high: number, foot = .62, top = 1.04): Shade => (_x, y) => foot + (top - foot) * min(1, max(0, (y - low) / (high - low))) ** .7;

/** A round bar from one point to another, `end` thick where it stops. */
export function rod(thick: number, from: Point, to: Point, end = thick, round = 10): THREE.BufferGeometry {
  const a = new THREE.Vector3(...from), way = new THREE.Vector3(...to).sub(a), long = way.length();
  return new THREE.CylinderGeometry(end, thick, long, round).translate(0, long / 2, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), way.normalize())).translate(a.x, a.y, a.z);
}

/** One place along a body that runs along x: where its middle is, how far it goes up and down from there, and how wide it is to either side. */
export type Rib = readonly [x: number, y: number, up: number, down: number, wide: number];
/** A smooth closed body along x through its `ribs`, whichever way they run. `out`: how far the skin stands out at an angle round it (0 on top, to +z) and a place along. */
export function hide(ribs: readonly Rib[], many: number, round: number, out?: (angle: number, x: number) => number): THREE.BufferGeometry {
  const last = ribs.length - 1, points: number[] = [], index: number[] = [], rises = ribs[last]![0] > ribs[0]![0], rib = (n: number): Rib => ribs[min(last, max(0, n))]!;
  const row = (t: number, shut: number): void => {
    const n = min(last - 1, floor(t)), u = t - n, at = (k: 0 | 1 | 2 | 3 | 4): number => { const [a, b, c, d] = [rib(n - 1)[k], rib(n)[k], rib(n + 1)[k], rib(n + 2)[k]]; return b + .5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a))); };
    const x = at(0), y = at(1), up = max(.02, at(2)) * shut, down = max(.02, at(3)) * shut, wide = max(.02, at(4)) * shut;
    for (let k = 0; k < round; k++) { const a = k / round * 2 * PI, c = cos(a), s = sin(a), more = (out?.(a, x) ?? 0) * shut; points.push(x, y + c * ((c > 0 ? up : down) + more), s * (wide + more)); }
  };
  row(0, .001); for (let i = 0; i <= many; i++) row(i / many * last, 1); row(last, .001);
  for (let i = 0; i < many + 2; i++) for (let k = 0; k < round; k++) { const a = i * round + k, b = i * round + (k + 1) % round, c = a + round, d = b + round; if (rises) index.push(a, b, c, b, d, c); else index.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry();
  g.setIndex(index);
  g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  g.computeVertexNormals();
  return g;
}
/** Two colours run into one another, for a shade that says a whole colour: by a share, 0 to 1. */
export const mixed = (a: number, b: number): ((share: number, light?: number) => readonly [number, number, number]) => { const [p, q] = [new THREE.Color(a), new THREE.Color(b)]; return (share, light = 1) => { const k = min(1, max(0, share)); return [(p.r + (q.r - p.r) * k) * light, (p.g + (q.g - p.g) * k) * light, (p.b + (q.b - p.b) * k) * light]; }; };
/** Cloudy, about -1 to 1, the same at the same place. */
export const cloudy = (x: number, y: number, z: number): number => (sin(x * 1.1 + 2.3 * sin(y * .7 + z * .3)) + sin(y * 1.7 - 1.9 * sin(z * .9 + x * .4)) + sin(z * 1.3 + 2.1 * sin(x * .6 - y * .5))) / 3;
