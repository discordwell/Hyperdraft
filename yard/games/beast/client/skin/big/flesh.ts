import * as THREE from 'three';
import { join } from '../../../../../packages/shell/src/cinema/shared.ts';
import type { Kit, Piece } from '../kit.ts';

// One creature as one skin over bones that are laid anew every frame (2026-12-24; the Spider Entity, SCP-3125, the Doorman
// Unlocked). Every shape is a sheet: a net of rows and columns that knows its places on a picture and which bones each of its
// points hangs on. All of a creature is one mesh in one coat, so five in a room are five draws; and what one of a kind is made
// of is shaped once.
const { sin, cos, min, max, hypot, floor, PI } = Math;

export type V3 = readonly [x: number, y: number, z: number];
/** The bones a point hangs on, up to four, by their numbers, and how much on each. */
export type Hangs = readonly (readonly [bone: number, share: number])[];
/** How a sheet is dressed: its colour's share at a point (its own three numbers, or one for all), and how it takes the light (kit.ts `coat`). */
export type Dress = {
  readonly tint?: (u: number, v: number, p: V3) => number | V3;
  readonly coat?: V3;
  /** Where on the picture: from here, so far across and so far along. */
  readonly uv?: readonly [u0: number, v0: number, across: number, along: number];
  /** Its other side is seen as well. */
  readonly both?: boolean;
};

export const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
export const clamp = (x: number, a = 0, b = 1): number => min(b, max(a, x));
export const step = (a: number, b: number, x: number): number => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const spline = (a: number, b: number, c: number, d: number, u: number): number => b + .5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a)));
/** A smooth line through rows of numbers whose first says where each stands: what they are at `x`. */
export function along(rows: readonly (readonly number[])[], x: number, out: number[] = []): number[] {
  const last = rows.length - 1;
  let i = 0;
  while (i < last - 1 && rows[i + 1]![0]! < x) i++;
  const [a, b, c, d] = [rows[max(0, i - 1)]!, rows[i]!, rows[i + 1]!, rows[min(last, i + 2)]!], u = clamp((x - b[0]!) / (c[0]! - b[0]!));
  for (let k = 1; k < b.length; k++) out[k - 1] = spline(a[k]!, b[k]!, c[k]!, d[k]!, u);
  return out;
}

/** What is shaped already, by the name of its kind. */
const SHAPED = new Map<string, THREE.BufferGeometry>();

/** Shapes a skin out of sheets. */
export class Cut {
  readonly at: number[] = [];
  readonly out: number[] = [];
  readonly tints: number[] = [];
  readonly coats: number[] = [];
  readonly uvs: number[] = [];
  readonly bones: number[] = [];
  readonly shares: number[] = [];
  readonly index: number[] = [];

  /**
   * A net of `rows` by `cols` fields: `at` says where a point is, `u` along the rows and `v` along the columns, 0 to 1. What
   * looks out is on the side where the way down the rows, the way along the columns and the way out are a right hand's. `round`:
   * its last column is its first.
   */
  sheet(rows: number, cols: number, at: (u: number, v: number) => V3, hangs: Hangs | ((u: number, v: number, p: V3) => Hangs), { tint, coat = [0, .05, 0], uv = [0, 0, 1, 1], both = false }: Dress = {}, round = true): void {
    const from = this.at.length / 3, row = cols + 1, p: V3[] = [];
    for (let i = 0; i <= rows; i++) for (let j = 0; j <= cols; j++) p.push(round && j === cols ? p[i * row]! : at(i / rows, j / cols));
    const a = new THREE.Vector3(), b = new THREE.Vector3(), n = new THREE.Vector3(), of = (i: number, j: number): V3 => p[clamp(i, 0, rows) * row + (round ? ((j % cols) + cols) % cols : clamp(j, 0, cols))]!;
    const across = (to: THREE.Vector3, x: V3, y: V3): THREE.Vector3 => to.set(x[0] - y[0], x[1] - y[1], x[2] - y[2]);
    const looks = (i: number, j: number): boolean => { across(a, of(i + 1, j), of(i - 1, j)); across(b, of(i, j + 1), of(i, j - 1)); n.crossVectors(a, b); return n.lengthSq() > 1e-12; };
    for (let i = 0; i <= rows; i++) for (let j = 0; j <= cols; j++) {
      const q = of(i, j), u = i / rows, v = j / cols;
      // An end that is drawn together to a point looks where all round it looks.
      if (!looks(i, j)) { const s = new THREE.Vector3(), next = i === 0 ? 1 : i === rows ? rows - 1 : i; for (let k = 0; k < cols; k++) if (looks(next, k)) s.add(n.normalize()); n.copy(s); }
      n.normalize();
      this.at.push(...q); this.out.push(n.x, n.y, n.z); this.coats.push(...coat);
      const t = tint?.(u, v, q) ?? 1;
      if (typeof t === 'number') this.tints.push(t, t, t); else this.tints.push(...t);
      this.uvs.push(uv[0] + uv[2] * v, uv[1] + uv[3] * u);
      const h = typeof hangs === 'function' ? hangs(u, v, q) : hangs, sum = h.reduce((s, [, k]) => s + k, 0);
      for (let k = 0; k < 4; k++) { this.bones.push(h[k]?.[0] ?? 0); this.shares.push(h[k] === undefined ? 0 : h[k]![1] / sum); }
    }
    for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
      const q = from + i * row + j, r = q + 1, s = q + row, t = s + 1;
      this.index.push(q, s, r, r, s, t);
    }
    if (both) this.behind(from, rows * cols * 6);
  }
  /** Gives the last so many corners another side, a hair behind the first. */
  private behind(from: number, corners: number): void {
    const many = this.at.length / 3, by = many - from, low = this.index.length - corners;
    for (let i = from; i < many; i++) {
      for (let k = 0; k < 3; k++) { this.at.push(this.at[i * 3 + k]! - .06 * this.out[i * 3 + k]!); this.out.push(-this.out[i * 3 + k]!); this.tints.push(this.tints[i * 3 + k]!); this.coats.push(this.coats[i * 3 + k]!); }
      this.uvs.push(this.uvs[i * 2]!, this.uvs[i * 2 + 1]!);
      for (let k = 0; k < 4; k++) { this.bones.push(this.bones[i * 4 + k]!); this.shares.push(this.shares[i * 4 + k]!); }
    }
    for (let i = 0; i < corners; i += 3) this.index.push(this.index[low + i]! + by, this.index[low + i + 2]! + by, this.index[low + i + 1]! + by);
  }
  /** Flat faces with hard edges, each a ring of corners seen from outside against the clock. */
  faces(rings: readonly (readonly V3[])[], hangs: Hangs, { tint, coat = [0, .05, 0], uv = [0, 0, 1, 1] }: Dress = {}): void {
    const a = new THREE.Vector3(), b = new THREE.Vector3(), n = new THREE.Vector3();
    for (const ring of rings) {
      const from = this.at.length / 3, [p, q, r] = [ring[0]!, ring[1]!, ring[2]!];
      n.crossVectors(a.set(q[0] - p[0], q[1] - p[1], q[2] - p[2]), b.set(r[0] - p[0], r[1] - p[1], r[2] - p[2])).normalize();
      ring.forEach((c, k) => {
        this.at.push(...c); this.out.push(n.x, n.y, n.z); this.coats.push(...coat);
        const t = tint?.(k / ring.length, 0, c) ?? 1;
        if (typeof t === 'number') this.tints.push(t, t, t); else this.tints.push(...t);
        const turn = k / ring.length * 2 * PI;
        this.uvs.push(uv[0] + uv[2] * (.5 + .5 * sin(turn)), uv[1] + uv[3] * (.5 + .5 * cos(turn)));
        for (let i = 0; i < 4; i++) { this.bones.push(hangs[i]?.[0] ?? 0); this.shares.push(hangs[i]?.[1] ?? 0); }
        if (k > 1) this.index.push(from, from + k - 1, from + k);
      });
    }
  }
  /** A tube along a line of points, `[x, y, z, thick]` each, closed at both ends. */
  cord(line: readonly (readonly [number, number, number, number])[], rows: number, cols: number, hangs: Hangs | ((u: number, v: number, p: V3) => Hangs), dress: Dress = {}): void {
    const rowsOf = line.map((p, k) => [k / (line.length - 1), ...p]), here: number[] = [], before: number[] = [], after: number[] = [];
    const t = new THREE.Vector3(), s = new THREE.Vector3(), w = new THREE.Vector3(), up = new THREE.Vector3();
    this.sheet(rows + 2, cols, (u, v) => {
      const n = clamp((u * (rows + 2) - 1) / rows), end = u === 0 || u === 1;
      along(rowsOf, n, here); along(rowsOf, max(0, n - .02), before); along(rowsOf, min(1, n + .02), after);
      t.set(after[0]! - before[0]!, after[1]! - before[1]!, after[2]! - before[2]!).normalize();
      up.set(0, 0, 1); if (Math.abs(t.z) > .9) up.set(0, 1, 0);
      s.crossVectors(t, up).normalize(); w.crossVectors(s, t);
      const r = end ? 0 : max(.01, here[3]!), a = -v * 2 * PI;
      return [here[0]! + (s.x * cos(a) + w.x * sin(a)) * r, here[1]! + (s.y * cos(a) + w.y * sin(a)) * r, here[2]! + (s.z * cos(a) + w.z * sin(a)) * r];
    }, hangs, dress);
  }

  /** The shape, moved to where `place` says: what was cut from `from` on. */
  moved(from: number, place: THREE.Matrix4): void {
    const p = new THREE.Vector3(), m = new THREE.Matrix3().getNormalMatrix(place);
    for (let i = from; i < this.at.length / 3; i++) {
      p.set(this.at[i * 3]!, this.at[i * 3 + 1]!, this.at[i * 3 + 2]!).applyMatrix4(place); this.at[i * 3] = p.x; this.at[i * 3 + 1] = p.y; this.at[i * 3 + 2] = p.z;
      p.set(this.out[i * 3]!, this.out[i * 3 + 1]!, this.out[i * 3 + 2]!).applyMatrix3(m).normalize(); this.out[i * 3] = p.x; this.out[i * 3 + 1] = p.y; this.out[i * 3 + 2] = p.z;
    }
  }
  /** Cuts what is there from `from` on once more for other bones, so many further on. */
  again(from: number, till: number, corner: number, last: number, further: number): void {
    const by = this.at.length / 3 - from;
    for (let i = from; i < till; i++) {
      for (let k = 0; k < 3; k++) { this.at.push(this.at[i * 3 + k]!); this.out.push(this.out[i * 3 + k]!); this.tints.push(this.tints[i * 3 + k]!); this.coats.push(this.coats[i * 3 + k]!); }
      this.uvs.push(this.uvs[i * 2]!, this.uvs[i * 2 + 1]!);
      for (let k = 0; k < 4; k++) { this.bones.push(this.bones[i * 4 + k]! + further); this.shares.push(this.shares[i * 4 + k]!); }
    }
    for (let i = corner; i < last; i++) this.index.push(this.index[i]! + by);
  }
  get points(): number { return this.at.length / 3; }

  geometry(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry(), of = (numbers: number[], size: number) => new THREE.Float32BufferAttribute(numbers, size);
    g.setIndex(this.index);
    g.setAttribute('position', of(this.at, 3)); g.setAttribute('normal', of(this.out, 3)); g.setAttribute('color', of(this.tints, 3)); g.setAttribute('coat', of(this.coats, 3)); g.setAttribute('uv', of(this.uvs, 2));
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.bones, 4)); g.setAttribute('skinWeight', of(this.shares, 4));
    return g;
  }
}

/** The shape of a kind, cut once. */
export function shaped(name: string, cut: (into: Cut) => void): THREE.BufferGeometry {
  let g = SHAPED.get(name);
  if (g === undefined) { const c = new Cut(); cut(c); SHAPED.set(name, (g = c.geometry())); }
  return g;
}

/** The bones of one creature, and the skin that hangs on them. */
export class Frame {
  readonly root = new THREE.Object3D();
  readonly bones: THREE.Bone[] = [];
  /** A bone as it stands while the skin is hung on it, by its place and turns on another one or on the creature. */
  bone(at: V3 = [0, 0, 0], on: THREE.Object3D = this.root, [x, y, z]: V3 = [0, 0, 0]): THREE.Bone {
    const b = new THREE.Bone();
    b.position.set(...at);
    b.rotation.set(x, y, z);
    on.add(b);
    this.bones.push(b);
    return b;
  }
  /** Hangs a skin on them as they stand now. */
  wears(shape: THREE.BufferGeometry, coat: THREE.Material): THREE.SkinnedMesh {
    this.root.updateMatrixWorld(true);
    const home = this.root.matrixWorld.clone().invert(), mesh = new THREE.SkinnedMesh(join(shape), coat);
    // Its bones take it further than it was cut.
    mesh.frustumCulled = false;
    this.root.add(mesh);
    mesh.bind(new THREE.Skeleton(this.bones, this.bones.map(b => home.clone().multiply(b.matrixWorld).invert())), new THREE.Matrix4());
    return mesh;
  }
}
export function frameOn(kit: Kit, on: Piece = kit.body): Frame {
  const f = new Frame();
  on.add(f.root);
  return f;
}

const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), M = new THREE.Matrix4();
/** Lays a bone from `from` to `to`, its own y back along it, its x as near `side` as can be, and as long as the way is where it was cut `long`. */
export function lay(bone: THREE.Bone, from: THREE.Vector3, to: THREE.Vector3, side: THREE.Vector3, long = 0): void {
  Y.subVectors(from, to);
  const far = Y.length() || 1;
  Y.divideScalar(far);
  X.copy(side).addScaledVector(Y, -side.dot(Y));
  if (X.lengthSq() < 1e-8) X.set(1, 0, 0);
  X.normalize();
  Z.crossVectors(X, Y);
  bone.position.copy(from);
  bone.quaternion.setFromRotationMatrix(M.makeBasis(X, Y, Z));
  if (long > 0) bone.scale.set(1, far / long, 1);
}
/** Keeps a line of joints as long as its bones are, its two ends where they are if they can be reached: a few turns of it. */
export function keeps(joints: readonly THREE.Vector3[], long: readonly number[], turns = 4): void {
  const last = joints.length - 1, first = Y.copy(joints[0]!).clone(), end = joints[last]!.clone();
  const drawn = (a: THREE.Vector3, b: THREE.Vector3, l: number): void => { const d = hypot(b.x - a.x, b.y - a.y, b.z - a.z) || 1, k = l / d; b.set(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k, a.z + (b.z - a.z) * k); };
  for (let n = 0; n < turns; n++) {
    joints[last]!.copy(end);
    for (let i = last - 1; i >= 0; i--) drawn(joints[i + 1]!, joints[i]!, long[i]!);
    joints[0]!.copy(first);
    for (let i = 1; i <= last; i++) drawn(joints[i - 1]!, joints[i]!, long[i - 1]!);
  }
}
/** Steps of a clock that never leaps: how long since the picture before, 0 where time stands still. The stage slows its time while nothing goes on and then catches up at once. */
export function ticks(): (time: number) => number {
  let was = 0;
  return time => { const gone = time - was; was = time; return time === 0 ? 0 : gone < 0 || gone > .25 ? 1 / 60 : gone; };
}
/** Follows a number, so quickly up and so quickly down. */
export const eases = (now: number, to: number, dt: number, up: number, down = up): number => (dt === 0 ? to : now + (to - now) * (1 - Math.exp(-dt * (to > now ? up : down))));
/** A number from 0 to 1 for a number, the same each time. */
export const dice = (n: number, salt = 0): number => { const s = sin(n * 127.1 + salt * 311.7 + 74.7) * 43758.5453; return s - floor(s); };
