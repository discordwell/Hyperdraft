import * as THREE from "three";
import type { Piece } from "./kit.ts";

// The shapes a trophy is put together from beside the kit's own (kit.ts `Piece`): plates, posts, what is turned on a lathe and what
// is pressed out of tin.

const { PI, sin, cos } = Math;

/** A round plate with its face to us. */
export const disc = (p: Piece, color: number, x: number, y: number, z: number, wide: number, thick: number): void => p.shape(color, new THREE.CylinderGeometry(wide, wide, thick, 40).rotateX(PI / 2), x, y, z);
/** A round thing standing up on `y`. */
export const post = (p: Piece, color: number, x: number, y: number, z: number, foot: number, top: number, high: number, tilt = 0): void => p.shape(color, new THREE.CylinderGeometry(top, foot, high, 28), x, y + high / 2, z, tilt);
/** A round thing lying across. */
export const tube = (p: Piece, color: number, x: number, y: number, z: number, starts: number, ends: number, long: number, tilt = 0): void => p.shape(color, new THREE.CylinderGeometry(ends, starts, long, 28).rotateZ(-PI / 2), x + long / 2, y, z, tilt);
/** A thing turned on a lathe, standing on `y`: its outline from the foot up, as how wide and how high. */
export const turned = (p: Piece, color: number, outline: readonly (readonly [wide: number, up: number])[], y = 0): void => p.shape(color, new THREE.LatheGeometry(outline.map(([r, up]) => new THREE.Vector2(r, up)), 64), 0, y, 0);
/** A smooth outline through its points and round to the first: what a thing pressed out of tin is cut to. */
export const outlined = (...points: readonly (readonly [number, number])[]): readonly THREE.Vector2[] => {
  const round = new THREE.CatmullRomCurve3(points.map(([x, y]) => new THREE.Vector3(x, y, 0)), true, "catmullrom", .5).getSpacedPoints(96).slice(0, -1).map((v) => new THREE.Vector2(v.x, v.y));
  return THREE.ShapeUtils.isClockWise(round) ? round.reverse() : round;
};
/** An outline with its corners left as they are cut. */
export const cut = (...points: readonly (readonly [number, number])[]): readonly THREE.Vector2[] => {
  const sheet = points.map(([x, y]) => new THREE.Vector2(x, y));
  return THREE.ShapeUtils.isClockWise(sheet) ? sheet.reverse() : sheet;
};
/** Something pressed out of tin: an outline `thick` from side to side, its edges rolled over by `roll`. */
export const pressed = (outline: readonly THREE.Vector2[], thick: number, roll: number): THREE.BufferGeometry => {
  const n = outline.length, out = outline.map((_, k) => { const a = outline[(k + n - 1) % n]!, b = outline[(k + 1) % n]!; return new THREE.Vector2(b.y - a.y, a.x - b.x).normalize(); });
  const mid = outline.reduce((sum, v) => sum.add(v), new THREE.Vector2()).divideScalar(n), at: number[] = [], normal: number[] = [], index: number[] = [], steps = 7, rings = 2 * steps;
  for (let r = 0; r < rings; r++) {
    const side = r < steps ? -1 : 1, a = ((r < steps ? steps - 1 - r : r - steps) / (steps - 1)) * PI / 2, inset = roll * (1 - cos(a)), z = side * (thick / 2 - roll + roll * sin(a));
    outline.forEach((v, k) => { const o = out[k]!; at.push(v.x - o.x * inset, v.y - o.y * inset, z); normal.push(o.x * cos(a), o.y * cos(a), side * sin(a)); });
  }
  for (let r = 0; r + 1 < rings; r++) for (let k = 0; k < n; k++) { const a = r * n + k, b = r * n + (k + 1) % n; index.push(a, b, b + n, a, b + n, a + n); }
  for (const [r, side] of [[0, -1], [rings - 1, 1]] as const) { const c = at.length / 3; at.push(mid.x, mid.y, side * thick / 2); normal.push(0, 0, side); for (let k = 0; k < n; k++) { const a = r * n + k, b = r * n + (k + 1) % n; index.push(...(side > 0 ? [c, a, b] : [c, b, a])); } }
  const g = new THREE.BufferGeometry();
  g.setIndex(index); g.setAttribute("position", new THREE.Float32BufferAttribute(at, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3));
  return g;
};
/** A place, a turn and a size, as one. */
export const placed = (x: number, y: number, z: number, about: readonly [x: number, y: number, z: number] = [0, 0, 0], size = 1): THREE.Matrix4 => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(...about, "YXZ")), new THREE.Vector3(size, size, size));
