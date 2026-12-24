import * as THREE from 'three';
import type { Piece } from './kit.ts';

// A soft body (2026-12-24): round limbs along lines that are laid anew every frame, so a neck, a back or a leg bends as one
// skin with no joint to be seen. Each limb runs through its points as one curve, as thick at each as the point says, and is
// closed round at both ends. They are shaped on one piece like everything else of the cast, and wear the same gloss.

/** A point a limb runs through: where, and how thick it is there, in the plane it lies in and across it. */
export type Bead = readonly [x: number, y: number, z: number, thick: number, across: number];

/** Rings that close an end. */
const CAP = 3;
const { sin, cos, PI, hypot, min, max } = Math;

/** Through the four values of a curve at `u` between the middle two. */
const through = (a: number, b: number, c: number, d: number, u: number): number => b + .5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a)));

type Limb = { readonly from: number; readonly rings: number; readonly round: number };

export class Soft {
  private readonly limbs: Limb[] = [];
  private count = 0;
  private at: { readonly position: THREE.BufferAttribute; readonly normal: THREE.BufferAttribute } | null = null;
  private readonly ring = new Float64Array(5);
  private readonly piece: Piece;
  constructor(piece: Piece) { this.piece = piece; }

  /** A limb of `rings` rings, `round` points to a ring, in `color`; `shade`: the share of it at each place along, 0 to 1. Returns its number, for `lay`. */
  limb(color: number, rings: number, round: number, shade?: (along: number) => readonly [number, number, number]): number {
    const all = rings + 2 * CAP, points = new Float32Array(all * round * 3), index: number[] = [];
    for (let i = 0; i < all - 1; i++) for (let k = 0; k < round; k++) {
      const a = i * round + k, b = i * round + (k + 1) % round;
      index.push(a, b, a + round, b, b + round, a + round);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setIndex(index);
    geometry.setAttribute('position', new THREE.BufferAttribute(points, 3));
    geometry.setAttribute('normal', new THREE.BufferAttribute(points.slice(), 3));
    if (shade !== undefined) geometry.setAttribute('color', new THREE.BufferAttribute(Float32Array.from({ length: all * round * 3 }, (_, i) => shade(min(1, max(0, (Math.floor(i / 3 / round) - CAP) / (rings - 1))))[i % 3]!), 3));
    this.piece.shape(color, geometry, 0, 0, 0);
    this.limbs.push({ from: this.count, rings, round });
    this.count += all * round;
    return this.limbs.length - 1;
  }

  /** Where a limb through `beads` is at `along`, 0 to 1, as x, y, z, its thickness and its width there. The same array every time. */
  on(beads: readonly Bead[], along: number): Float64Array {
    const last = beads.length - 1, t = min(1, max(0, along)) * last, i = min(last - 1, Math.floor(t)), u = t - i;
    const a = beads[max(0, i - 1)]!, b = beads[i]!, c = beads[i + 1]!, d = beads[min(last, i + 2)]!;
    for (let k = 0; k < 5; k++) this.ring[k] = through(a[k]!, b[k]!, c[k]!, d[k]!, u);
    this.ring[3] = max(.05, this.ring[3]!); this.ring[4] = max(.05, this.ring[4]!);
    return this.ring;
  }

  /** Lays limb `n` along `beads`. */
  lay(n: number, beads: readonly Bead[]): void {
    if (this.at === null) {
      const mesh = this.piece.children.find((x): x is THREE.Mesh<THREE.BufferGeometry> => (x as THREE.Mesh).isMesh === true);
      if (mesh === undefined) return;
      mesh.frustumCulled = false;
      this.at = { position: mesh.geometry.getAttribute('position') as THREE.BufferAttribute, normal: mesh.geometry.getAttribute('normal') as THREE.BufferAttribute };
    }
    const { from, rings, round } = this.limbs[n]!, p = this.at.position.array as Float32Array, q = this.at.normal.array as Float32Array;
    const step = .5 / (rings - 1);
    for (let i = 0; i < rings + 2 * CAP; i++) {
      const s = min(rings - 1, max(0, i - CAP)) / (rings - 1);
      let r = this.on(beads, s - step);
      const x0 = r[0]!, y0 = r[1]!, z0 = r[2]!, r0 = r[3]! + r[4]!;
      r = this.on(beads, s + step);
      let tx = r[0]! - x0, ty = r[1]! - y0, tz = r[2]! - z0;
      const long = hypot(tx, ty, tz) || 1, swells = max(-1.2, min(1.2, (r[3]! + r[4]! - r0) / 2 / long));
      tx /= long; ty /= long; tz /= long;
      r = this.on(beads, s);
      // Across it: the way to the lens, square to the line; and the third way, in its own plane.
      let ax = -tz * tx, ay = -tz * ty, az = 1 - tz * tz;
      const wide = hypot(ax, ay, az) || 1;
      ax /= wide; ay /= wide; az /= wide;
      const ux = ay * tz - az * ty, uy = az * tx - ax * tz, uz = ax * ty - ay * tx;
      // The ends close in a half round.
      const end = i < CAP ? -(CAP - i) / CAP : i >= rings + CAP ? (i - rings - CAP + 1) / CAP : 0;
      const turn = end * PI / 2 * .985, shut = cos(turn), out = sin(turn) * min(r[3]!, r[4]!);
      const cx = r[0]! + tx * out, cy = r[1]! + ty * out, cz = r[2]! + tz * out;
      for (let k = 0; k < round; k++) {
        const a = k / round * 2 * PI, c = cos(a), d = sin(a), high = r[3]! * shut, far = r[4]! * shut, at = (from + i * round + k) * 3;
        p[at] = cx + ux * c * high + ax * d * far;
        p[at + 1] = cy + uy * c * high + ay * d * far;
        p[at + 2] = cz + uz * c * high + az * d * far;
        // Square to the skin: out from the line, less as it thickens, and round over the ends.
        const n1 = c * r[4]!, n2 = d * r[3]!, m = hypot(n1, n2) || 1, lean = end === 0 ? -swells : sin(turn), up = end === 0 ? 1 : shut;
        const nx = (ux * n1 + ax * n2) / m * up + tx * lean, ny = (uy * n1 + ay * n2) / m * up + ty * lean, nz = (uz * n1 + az * n2) / m * up + tz * lean, l = hypot(nx, ny, nz) || 1;
        q[at] = nx / l; q[at + 1] = ny / l; q[at + 2] = nz / l;
      }
    }
    this.at.position.needsUpdate = true;
    this.at.normal.needsUpdate = true;
  }
}

/** One place along a hard shape: where its middle is, how far it goes up and down from there, and how wide it is to either side. */
export type Rib = readonly [x: number, y: number, up: number, down: number, wide: number];

/** A hard shape along x through its `ribs`, as one curve and never thinner than nothing: a skull, a jaw, a beak, a claw. Its ends are open unless they come to nothing. */
export function loft(ribs: readonly Rib[], many = 34, round = 20): THREE.BufferGeometry {
  const points: number[] = [], index: number[] = [], last = ribs.length - 1;
  const rib = (n: number): Rib => ribs[min(last, max(0, n))]!;
  for (let i = 0; i <= many; i++) {
    const t = i / many * last, n = min(last - 1, Math.floor(t));
    const at = (k: 0 | 1 | 2 | 3 | 4): number => through(rib(n - 1)[k], rib(n)[k], rib(n + 1)[k], rib(n + 2)[k], t - n);
    const x = at(0), y = at(1), up = max(0, at(2)), down = max(0, at(3)), wide = max(0, at(4));
    for (let k = 0; k < round; k++) { const a = k / round * 2 * PI, s = cos(a); points.push(x, y + s * (s > 0 ? up : down), sin(a) * wide); }
  }
  for (let i = 0; i < many; i++) for (let k = 0; k < round; k++) { const a = i * round + k, b = i * round + (k + 1) % round; index.push(a, a + round, b, b, a + round, b + round); }
  const geometry = new THREE.BufferGeometry();
  geometry.setIndex(index);
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  geometry.computeVertexNormals();
  return geometry;
}

/** What is red in the corners of an open mouth: a wedge from the hinge at 0 out along both jaws, `near` in the middle and `far` at them, as open as half a radian to either side, from `thin` to `wide` across and hollow in front. */
export function corners(near: number, far: number, thin: number, wide: number): THREE.BufferGeometry {
  const points: number[] = [], index: number[] = [], out = 9, high = 8;
  for (const side of [-1, 1]) for (let i = 0; i <= out; i++) for (let k = 0; k <= high; k++) {
    const y = k / high * 2 - 1, long = i / out * (near + (far - near) * y * y);
    points.push(-long * cos(y * .5), long * sin(y * .5), side * (thin + (wide - thin) * min(1, 1.6 * i / out)));
  }
  const row = high + 1, one = (out + 1) * row;
  for (const n of [0, 1]) for (let i = 0; i < out; i++) for (let k = 0; k < high; k++) {
    const a = n * one + i * row + k, b = a + 1, c = a + row, d = c + 1;
    if (n === 0) index.push(a, b, c, b, d, c); else index.push(a, c, b, b, c, d);
  }
  for (let k = 0; k < high; k++) { const a = out * row + k, b = a + 1, c = a + one, d = c + 1; index.push(a, b, c, b, d, c); }
  const geometry = new THREE.BufferGeometry();
  geometry.setIndex(index);
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  geometry.computeVertexNormals();
  return geometry;
}
