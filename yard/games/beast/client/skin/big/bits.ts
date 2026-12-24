import * as THREE from 'three';
import { type Root, coats, dice } from './strands.ts';

// Small stiff things for the big ones that have hair or cloth (2026-12-24): horns, claws and teeth, many of one kind in one
// shape, and hair strewn over a shape that does not bend.
const { sin, floor } = Math;
type Three = readonly [x: number, y: number, z: number];
type Rgb = readonly [number, number, number];

/** A claw, a horn, a tooth: a tapered bar along `path`, ridged where it is told so, its colours from its root to its point. */
export function bar(path: readonly Three[], thick: (t: number) => number, round: number, rings: number, tint: (t: number, turn: number) => readonly [number, number, number]): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(path.map((q) => new THREE.Vector3(...q))), tube = new THREE.TubeGeometry(curve, rings, 1, round), at = tube.getAttribute('position'), colours = new Float32Array(at.count * 3), mid = new THREE.Vector3(), q = new THREE.Vector3();
  for (let i = 0; i <= rings; i++) {
    curve.getPointAt(i / rings, mid);
    for (let k = 0; k <= round; k++) { const j = i * (round + 1) + k; q.fromBufferAttribute(at, j).sub(mid).multiplyScalar(thick(i / rings) * (1 + .03 * sin(k * 2.4 + i * .4))).add(mid); at.setXYZ(j, q.x, q.y, q.z); colours.set(tint(i / rings, k / round), j * 3); }
  }
  tube.computeVertexNormals();
  const n = tube.getAttribute('normal'); // Where it meets itself both edges look the same way.
  for (let i = 0; i <= rings; i++) { const a = i * (round + 1), b = a + round; q.fromBufferAttribute(n, a).add(mid.fromBufferAttribute(n, b)).normalize(); n.setXYZ(a, q.x, q.y, q.z); n.setXYZ(b, q.x, q.y, q.z); }
  tube.setAttribute('color', new THREE.BufferAttribute(colours, 3));
  return tube;
}

/** Many of one stiff thing in one shape, each moved on its own: claws, stitches, scraps. */
export class Bits {
  private readonly from: Float32Array;
  private readonly faces: Float32Array;
  private readonly place: THREE.BufferAttribute;
  private readonly normal: THREE.BufferAttribute;
  private readonly each: number;
  private readonly shape: THREE.BufferGeometry;
  constructor(parent: THREE.Object3D, one: THREE.BufferGeometry, many: number, material: THREE.Material, surface: readonly [metal: number, glow: number, rim: number] = [.1, .03, -.4]) {
    const p = one.getAttribute('position'), n = one.getAttribute('normal'), c = one.getAttribute('color'), g = new THREE.BufferGeometry(), index: number[] = [];
    this.each = p.count; this.from = p.array as Float32Array; this.faces = n.array as Float32Array;
    for (let k = 0; k < many; k++) for (const i of one.index!.array) index.push(i + k * p.count);
    const over = (from: ArrayLike<number>, size: number): Float32Array => { const to = new Float32Array(many * p.count * size); for (let k = 0; k < many; k++) to.set(from, k * p.count * size); return to; };
    this.shape = g;
    g.setIndex(index);
    g.setAttribute('position', (this.place = new THREE.BufferAttribute(over(this.from, 3), 3)));
    g.setAttribute('normal', (this.normal = new THREE.BufferAttribute(over(this.faces, 3), 3)));
    g.setAttribute('color', new THREE.BufferAttribute(over(c.array, 3), 3));
    g.setAttribute('coat', new THREE.BufferAttribute(coats(many * p.count, ...surface), 3));
    const mesh = new THREE.Mesh(g, material);
    mesh.frustumCulled = false;
    parent.add(mesh);
  }
  /** For a coat that asks where on its cloth a point is (woven.ts): nowhere. */
  weftless(): void { const g = this.shape, many = this.place.count, none = new Float32Array(many * 3); for (let i = 2; i < none.length; i += 3) none[i] = -1; g.setAttribute('weft', new THREE.BufferAttribute(none, 3)); }

  /** Puts the `k`th at a place, along `y`, its inside to `-z`. */
  puts(k: number, at: THREE.Vector3, y: THREE.Vector3, z: THREE.Vector3, size = 1): void {
    const x = ACROSS.crossVectors(y, z), p = this.place.array as Float32Array, n = this.normal.array as Float32Array;
    for (let i = 0; i < this.each; i++) {
      const o = i * 3, to = (k * this.each + i) * 3, a = this.from[o]! * size, b = this.from[o + 1]! * size, c = this.from[o + 2]! * size, u = this.faces[o]!, v = this.faces[o + 1]!, w = this.faces[o + 2]!;
      p[to] = at.x + x.x * a + y.x * b + z.x * c; p[to + 1] = at.y + x.y * a + y.y * b + z.y * c; p[to + 2] = at.z + x.z * a + y.z * b + z.z * c;
      n[to] = x.x * u + y.x * v + z.x * w; n[to + 1] = x.y * u + y.y * v + z.y * w; n[to + 2] = x.z * u + y.z * v + z.z * w;
    }
    this.place.needsUpdate = this.normal.needsUpdate = true;
  }
}
const ACROSS = new THREE.Vector3();

/** Hair all over a shape, `many` strands, `long` at a place of it, lying the `way` that is told there, which is laid on the skin; none where it is not long. */
export function strewn(shape: THREE.BufferGeometry, many: number, seed: number, long: (x: number, y: number, z: number, rnd: () => number) => number, way: (x: number, y: number, z: number, rnd: () => number) => Three, tint: (rnd: () => number, x: number, y: number, z: number) => Rgb, wide: number): Root[] {
  const p = shape.getAttribute('position').array, n = shape.getAttribute('normal').array, index = shape.index!.array, rnd = dice(seed), faces = floor(index.length / 3), sums = new Float64Array(faces + 1), out: Root[] = [];
  for (let i = 0; i < faces; i++) {
    const a = index[i * 3]! * 3, b = index[i * 3 + 1]! * 3, c = index[i * 3 + 2]! * 3, ux = p[b]! - p[a]!, uy = p[b + 1]! - p[a + 1]!, uz = p[b + 2]! - p[a + 2]!, vx = p[c]! - p[a]!, vy = p[c + 1]! - p[a + 1]!, vz = p[c + 2]! - p[a + 2]!;
    sums[i + 1] = sums[i]! + Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx);
  }
  for (let k = 0, i = 0; k < many; k++) {
    // From the first of its faces to the last, as many on each as it is large.
    const at = (k + rnd()) / many * sums[faces]!;
    while (i < faces - 1 && sums[i + 1]! < at) i++;
    let u = rnd(), v = rnd();
    if (u + v > 1) { u = 1 - u; v = 1 - v; }
    const a = index[i * 3]! * 3, b = index[i * 3 + 1]! * 3, c = index[i * 3 + 2]! * 3, w = 1 - u - v, x = p[a]! * w + p[b]! * u + p[c]! * v, y = p[a + 1]! * w + p[b + 1]! * u + p[c + 1]! * v, z = p[a + 2]! * w + p[b + 2]! * u + p[c + 2]! * v, l = long(x, y, z, rnd);
    if (l <= .05) continue;
    let fx = n[a]! * w + n[b]! * u + n[c]! * v, fy = n[a + 1]! * w + n[b + 1]! * u + n[c + 1]! * v, fz = n[a + 2]! * w + n[b + 2]! * u + n[c + 2]! * v;
    const s = 1 / (Math.hypot(fx, fy, fz) || 1), g = way(x, y, z, rnd);
    fx *= s; fy *= s; fz *= s;
    const d = g[0] * fx + g[1] * fy + g[2] * fz;
    out.push({ at: [x, y, z], faces: [fx, fy, fz], way: [g[0] - fx * d, g[1] - fy * d, g[2] - fz * d], long: l, tint: tint(rnd, x, y, z), wide });
  }
  return out;
}
