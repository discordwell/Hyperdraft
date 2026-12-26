import * as THREE from 'three';

// The skirts of a heavy robe (2026-12-26): twelve chains round somebody's legs, tied to one another, that fall, lie on his thighs
// and shins, are held where a hand holds them, and come after him late. Each knot is a bone, turned the way the cloth lies there, so
// the folds that were shaped on it go with it and take the light as it turns. Knots are numbered down each chain.
const { min, max, sqrt, sin, cos, abs, PI, ceil } = Math;

export const ROUND = 12;
/** How high the rows of knots are as he stands. The first is no knot of its own: it is where the robe hangs from his chest. */
export const ROWS = [64, 50, 35, 20, 4.6] as const;
const DOWN = ROWS.length, MANY = ROUND * DOWN;
export const knot = (i: number, j: number): number => ((i % ROUND + ROUND) % ROUND) * DOWN + j;

/** What lies under it, seven numbers each: from one end to the other, and how thick. */
const WIDE = 8;

export class Robe {
  readonly bones: readonly THREE.Bone[];
  private readonly rest: Float64Array;
  private readonly at: Float64Array;
  private readonly was: Float64Array;
  private readonly held = new Float64Array(MANY);
  private readonly hand = new Float64Array(MANY * 3);
  private readonly ties: readonly (readonly [a: number, b: number, long: number, pulls: number, pushes: number])[];
  private readonly under = new Float64Array(WIDE * 7);
  private many = 0;
  private sum = NaN;
  private readonly x = new THREE.Vector3(); private readonly y = new THREE.Vector3(); private readonly z = new THREE.Vector3(); private readonly p = new THREE.Vector3();

  /** `bone`: makes a bone of the figure's on the stage he stands on; `shape`: where the cloth is at an angle round him (0 before him, then to his left) and a height. */
  constructor(bone: () => THREE.Bone, shape: (angle: number, y: number) => readonly [number, number, number]) {
    this.rest = new Float64Array(MANY * 3);
    for (let i = 0; i < ROUND; i++) for (let j = 0; j < DOWN; j++) this.rest.set(shape(i / ROUND * 2 * PI, ROWS[j]!), knot(i, j) * 3);
    this.at = this.rest.slice(); this.was = this.rest.slice();
    const ties: [number, number, number, number, number][] = [], tie = (a: number, b: number, pulls: number, pushes: number, share = 1): void => { const p = this.rest, d = Math.hypot(p[a * 3]! - p[b * 3]!, p[a * 3 + 1]! - p[b * 3 + 1]!, p[a * 3 + 2]! - p[b * 3 + 2]!); ties.push([a, b, d * share, pulls, pushes]); };
    // Down the chains it neither gives nor crumples; round him it does not give, and closes in folds easily.
    for (let j = 0; j < DOWN; j++) for (let i = 0; i < ROUND; i++) {
      if (j > 0) tie(knot(i, j - 1), knot(i, j), 1, .8);
      if (j > 0) { tie(knot(i, j - 1), knot(i + 1, j), .25, .05); tie(knot(i + 1, j - 1), knot(i, j), .25, .05); }
      if (j > 1) tie(knot(i, j - 2), knot(i, j), 0, .22, .97);
      if (j > 0) { tie(knot(i, j), knot(i + 1, j), .9, .16); tie(knot(i, j), knot(i + 2, j), 0, .14); }
      if (j > 0 && i < ROUND / 2) tie(knot(i, j), knot(i + ROUND / 2, j), 0, .10, .9);
    }
    this.ties = ties;
    this.bones = Array.from({ length: MANY }, () => { const b = bone(); b.matrixAutoUpdate = false; return b; });
    this.lies();
  }

  /** What lies under it from here on: told anew for every picture. */
  clear(): void { this.many = 0; this.held.fill(0); }
  lay(a: THREE.Vector3, b: THREE.Vector3, ra: number, rb: number): void {
    this.under.set([a.x, a.y, a.z, b.x, b.y, b.z, ra], this.many * 7); this.thick[this.many] = rb; this.many++;
  }
  private readonly thick = new Float64Array(WIDE);
  private readonly ways = new Float64Array(ROUND * 2);
  private sits = false;
  /** A hand at a place has hold of a knot, 0 to 1. */
  grips(k: number, x: number, y: number, z: number, much: number): void { this.hand[k * 3] = x; this.hand[k * 3 + 1] = y; this.hand[k * 3 + 2] = z; this.held[k] = much; }

  /**
   * `chest`: what the first row hangs from, as it is now and as it stood when it was shaped; `air`: how the air goes past him; `turn`: how his hips are turned; `sits`: his
   * legs lie along the floor, and the cloth on them. While he is on his feet it goes round both legs at once, each chain on its own side of them: pushed out of
   * a leg the nearest way, a knot that was overtaken by a knee stayed behind it (seen in a throw, 2026-12-26).
   */
  step(dt: number, chest: THREE.Matrix4, air: THREE.Vector3, turn: number, sits: boolean, still: boolean): void {
    for (let i = 0; i < ROUND; i++) { this.ways[i * 2] = sin(i / ROUND * 2 * PI + turn); this.ways[i * 2 + 1] = cos(i / ROUND * 2 * PI + turn); }
    this.sits = sits;
    const { at, was, rest } = this;
    for (let i = 0; i < ROUND; i++) {
      const o = knot(i, 0) * 3, p = this.p.set(rest[o]!, rest[o + 1]!, rest[o + 2]!).applyMatrix4(chest);
      at[o] = p.x; at[o + 1] = p.y; at[o + 2] = p.z;
    }
    if (still) {
      // A picture that stands: it has hung for a while. Asked again of the same man, it hangs as it did.
      let sum = this.many; for (let k = 0; k < this.many * 7; k++) sum += this.under[k]! * (k + 1); for (let o = 0; o < 3; o++) sum += at[o]! * (o + 200);
      if (sum === this.sum) return;
      this.sum = sum;
      // Let down round him from where it hangs, wide enough to clear his knees if he sits.
      for (let i = 0; i < ROUND; i++) for (let j = 1; j < DOWN; j++) { const o = knot(i, j) * 3, p = knot(i, 0) * 3, out = sits ? 7 * j : 1; at[o] = at[p]! + rest[o]! - rest[p]! + this.ways[i * 2]! * out; at[o + 1] = max(2, at[p + 1]! + rest[o + 1]! - rest[p + 1]!); at[o + 2] = at[p + 2]! + rest[o + 2]! - rest[p + 2]! + this.ways[i * 2 + 1]! * out; }
      was.set(at);
      for (let n = 0; n < 150; n++) this.once(1 / 60, air, .90);
    } else {
      this.sum = NaN;
      const many = max(1, min(6, ceil(dt * 100)));
      for (let n = 0; n < many; n++) this.once(dt / many, air, .985);
    }
    this.lies();
  }

  private once(dt: number, air: THREE.Vector3, keeps: number): void {
    const { at, was, ties, under, thick, held, hand, ways } = this, falls = 560 * dt * dt, blows = 1.2 * dt;
    if (dt <= 0) return;
    for (let k = 0; k < MANY; k++) {
      if (k % DOWN === 0) continue;
      const o = k * 3, x = at[o]!, y = at[o + 1]!, z = at[o + 2]!, vx = (x - was[o]!) * keeps, vy = (y - was[o + 1]!) * keeps, vz = (z - was[o + 2]!) * keeps;
      at[o] = x + vx + (air.x * dt - vx) * blows; at[o + 1] = y + vy - falls + (air.y * dt - vy) * blows; at[o + 2] = z + vz + (air.z * dt - vz) * blows;
      was[o] = x; was[o + 1] = y; was[o + 2] = z;
    }
    for (let pass = 0; pass < 7; pass++) {
      for (const [a, b, long, pulls, pushes] of ties) {
        const p = a * 3, q = b * 3, dx = at[q]! - at[p]!, dy = at[q + 1]! - at[p + 1]!, dz = at[q + 2]! - at[p + 2]!, d = sqrt(dx * dx + dy * dy + dz * dz) || 1e-6, off = (d - long) / d * (d > long ? pulls : pushes);
        if (off === 0) continue;
        const fa = a % DOWN === 0 ? 0 : 1, fb = b % DOWN === 0 ? 0 : 1, all = fa + fb; if (all === 0) continue;
        const ka = off * fa / all, kb = off * fb / all;
        at[p] = at[p]! + dx * ka; at[p + 1] = at[p + 1]! + dy * ka; at[p + 2] = at[p + 2]! + dz * ka;
        at[q] = at[q]! - dx * kb; at[q + 1] = at[q + 1]! - dy * kb; at[q + 2] = at[q + 2]! - dz * kb;
      }
      for (let k = 0; k < MANY; k++) {
        if (k % DOWN === 0) continue;
        const o = k * 3, much = held[k]!;
        if (much > 0) { for (let c = o; c < o + 3; c++) at[c] = at[c]! + (hand[c]! - at[c]!) * much; was[o] = at[o]!; was[o + 1] = at[o + 1]!; was[o + 2] = at[o + 2]!; continue; }
        if (!this.sits) {
          const i = Math.floor(k / DOWN) * 2, dx = ways[i]!, dz = ways[i + 1]!, y = at[o + 1]!; let most = -1e9;
          for (let n = 0; n < this.many; n++) {
            const u = n * 7, ay = under[u + 1]!, wy = under[u + 4]! - ay, t = abs(wy) < 1e-3 ? .5 : min(1, max(0, (y - ay) / wy)), r = under[u + 6]! + (thick[n]! - under[u + 6]!) * t, off = y - ay - wy * t;
            if (abs(off) >= r) continue;
            most = max(most, (under[u]! + (under[u + 3]! - under[u]!) * t) * dx + (under[u + 2]! + (under[u + 5]! - under[u + 2]!) * t) * dz + sqrt(r * r - off * off));
          }
          const short = most - at[o]! * dx - at[o + 2]! * dz;
          if (short > 0) { at[o] = at[o]! + dx * short; at[o + 2] = at[o + 2]! + dz * short; was[o] = was[o]! + dx * short * .5; was[o + 2] = was[o + 2]! + dz * short * .5; }
        } else for (let n = 0; n < this.many; n++) {
          const u = n * 7, ax = under[u]!, ay = under[u + 1]!, az = under[u + 2]!, wx = under[u + 3]! - ax, wy = under[u + 4]! - ay, wz = under[u + 5]! - az, px = at[o]! - ax, py = at[o + 1]! - ay, pz = at[o + 2]! - az;
          const t = min(1, max(0, (px * wx + py * wy + pz * wz) / (wx * wx + wy * wy + wz * wz || 1))), dx = px - wx * t, dy = py - wy * t, dz = pz - wz * t, d = sqrt(dx * dx + dy * dy + dz * dz) || 1e-6, r = under[u + 6]! + (thick[n]! - under[u + 6]!) * t;
          if (d >= r) continue;
          const out = (r - d) / d; at[o] = at[o]! + dx * out; at[o + 1] = at[o + 1]! + dy * out; at[o + 2] = at[o + 2]! + dz * out;
          // It rubs on him.
          was[o] = was[o]! + (at[o]! - was[o]!) * .06; was[o + 2] = was[o + 2]! + (at[o + 2]! - was[o + 2]!) * .06;
        }
        if (at[o + 1]! < 1.6) { at[o + 1] = 1.6; was[o] = was[o]! + (at[o]! - was[o]!) * .2; was[o + 2] = was[o + 2]! + (at[o + 2]! - was[o + 2]!) * .2; }
      }
    }
  }

  /** Has its bones lie as its knots do. */
  private lies(): void {
    const { at, bones, x, y, z, p } = this, of = (v: THREE.Vector3, a: number, b: number): THREE.Vector3 => v.set(at[a * 3]! - at[b * 3]!, at[a * 3 + 1]! - at[b * 3 + 1]!, at[a * 3 + 2]! - at[b * 3 + 2]!);
    for (let i = 0; i < ROUND; i++) for (let j = 0; j < DOWN; j++) {
      const k = knot(i, j), bone = bones[k]!;
      of(y, knot(i, max(0, j - 1)), knot(i, min(DOWN - 1, j + 1))).normalize();
      of(x, knot(i + 1, j), knot(i - 1, j)); x.addScaledVector(y, -x.dot(y)).normalize();
      z.crossVectors(x, y);
      bone.matrix.makeBasis(x, y, z).setPosition(p.set(at[k * 3]!, at[k * 3 + 1]!, at[k * 3 + 2]!));
      bone.matrixWorldNeedsUpdate = true;
    }
  }
}

/** The knots a place of the cloth hangs on: `angle` round him and its height as it was shaped. Over the first row it is his chest's. */
export function hangs(robe: Robe, chest: THREE.Bone, angle: number, y: number): readonly (readonly [THREE.Bone, number])[] {
  if (y >= ROWS[0]) return [[chest, 1]];
  let j = 0; while (j < DOWN - 2 && y < ROWS[j + 1]!) j++;
  const v = min(1, max(0, (ROWS[j]! - y) / (ROWS[j]! - ROWS[j + 1]!))), f = ((angle / (2 * PI)) % 1 + 1) % 1 * ROUND, i = Math.floor(f), u = f - i;
  const top = (k: number): THREE.Bone => (j === 0 ? chest : robe.bones[knot(k, j)]!);
  return j === 0 ? [[chest, 1 - v], [robe.bones[knot(i, 1)]!, v * (1 - u)], [robe.bones[knot(i + 1, 1)]!, v * u]]
    : [[top(i), (1 - v) * (1 - u)], [top(i + 1), (1 - v) * u], [robe.bones[knot(i, j + 1)]!, v * (1 - u)], [robe.bones[knot(i + 1, j + 1)]!, v * u]];
}
