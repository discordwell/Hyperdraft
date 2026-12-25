import * as THREE from 'three';
import type { V3 } from './clay.ts';
import type { Creature } from './hide.ts';

// How a creature out of clay (hide.ts) stands and goes (2026-12-24): its back, its neck and its tail bend one bone after the other,
// each as far as a way of standing says; a leg reaches for the place its foot is at, and its knee or its elbow finds its own
// place, so no bone is ever longer than it is and no foot slides because the body over it breathes. A way of standing is a
// list of numbers, so one runs into the next by the share it is on its way.

const { sqrt, min, max, cos, sin } = Math;
const TO = new THREE.Vector3(), FROM = new THREE.Vector3(), ARC = new THREE.Quaternion(), Z = new THREE.Vector3(0, 0, 1);

/** Numbers of one way of standing: `k` of the way from one to another, into `out`. */
export function toward(out: Float64Array, to: ArrayLike<number>, k: number): Float64Array {
  if (k <= 0) return out;
  const s = min(1, k);
  for (let i = 0; i < out.length; i++) out[i]! += (to[i]! - out[i]!) * s;
  return out;
}

export class Gait {
  /** Where each bone begins now and how it is turned from how it stood in clay. */
  readonly at: readonly THREE.Vector3[];
  readonly turn: readonly THREE.Quaternion[];
  private readonly rest: readonly THREE.Vector3[];
  private readonly it: Creature;
  constructor(it: Creature) {
    this.it = it;
    this.rest = it.rest.map((p) => new THREE.Vector3(...p));
    this.at = it.bones.map((bone) => bone.position);
    this.turn = it.bones.map((bone) => bone.quaternion);
  }

  /** Sets a bone at a place, turned so. */
  put(bone: number, x: number, y: number, z: number, pitch = 0): void { this.at[bone]!.set(x, y, z); this.turn[bone]!.setFromAxisAngle(Z, pitch); }
  /** A bone that hangs on another, where it did in clay, turned by `pitch` (over its own side, up at the left where it is below 0), `yaw` and `roll` on from it. */
  hang(bone: number, on: number, pitch = 0, yaw = 0, roll = 0): void {
    this.at[bone]!.copy(this.rest[bone]!).sub(this.rest[on]!).applyQuaternion(this.turn[on]!).add(this.at[on]!);
    this.turn[bone]!.setFromEuler(EULER.set(roll, yaw, pitch, 'YZX')).premultiply(this.turn[on]!);
  }
  /** A tail of `many` bones from `first` on, that hangs on `root`: each goes on round from the one before it by `round`, seen from above, and up by `up`, whichever way it goes by then. */
  trail(first: number, many: number, root: number, round: (k: number) => number, up: (k: number) => number): void {
    let [heading, lift] = [0, 0];
    for (let k = 0; k < many; k++) {
      const bone = first + k, on = k === 0 ? root : bone - 1;
      this.at[bone]!.copy(this.rest[bone]!).sub(this.rest[on]!).applyQuaternion(this.turn[on]!).add(this.at[on]!);
      heading += round(k); lift += up(k);
      this.turn[bone]!.setFromEuler(EULER.set(0, heading, lift, 'YZX')).premultiply(this.turn[root]!);
    }
  }
  /** Where a place of the clay is now, that goes with a bone. */
  of(bone: number, x: number, y: number, z: number, out: THREE.Vector3): THREE.Vector3 { return out.set(x, y, z).sub(this.rest[bone]!).applyQuaternion(this.turn[bone]!).add(this.at[bone]!); }
  /** Turns a bone from where its end was in clay (the beginning of `next`) to where that is to be. */
  aim(bone: number, next: number, x: number, y: number, z: number): void {
    FROM.copy(this.rest[next]!).sub(this.rest[bone]!).normalize();
    TO.set(x, y, z).sub(this.at[bone]!).normalize();
    this.turn[bone]!.copy(ARC.setFromUnitVectors(FROM, TO));
  }

  /**
   * A leg of four bones, from `first` on: thigh, shin, foot and toes (or arm, forearm, hand and fingers). Its first joint is at `from`, its
   * ball is to be at (x, y, z), its foot turned by `tip` and its toes by `curl` from how they stood; its middle joint goes
   * the way (px, py, pz) as far as its foot lets it.
   */
  leg(first: number, from: THREE.Vector3, x: number, y: number, z: number, tip: number, curl: number, px: number, py: number, pz: number): void {
    const [a, b, c, d] = [first, first + 1, first + 2, first + 3], one = this.rest[a]!.distanceTo(this.rest[b]!), two = this.rest[b]!.distanceTo(this.rest[c]!);
    // Where the foot begins, from where its ball is.
    const heel = HEEL.copy(this.rest[c]!).sub(this.rest[d]!), s = sin(tip), t = cos(tip);
    const hx = x + heel.x * t - heel.y * s, hy = y + heel.x * s + heel.y * t, hz = z + heel.z;
    let dx = hx - from.x, dy = hy - from.y, dz = hz - from.z, l = sqrt(dx * dx + dy * dy + dz * dz) || 1;
    const far = min(max(l, 1.02 * Math.abs(one - two)), .998 * (one + two));
    dx /= l; dy /= l; dz /= l;
    // Out of reach, the foot comes along.
    const ex = from.x + dx * far, ey = from.y + dy * far, ez = from.z + dz * far;
    l = far;
    const along = (one * one - two * two + l * l) / (2 * l), high = sqrt(max(0, one * one - along * along));
    // The way its joint goes: to the side it bends, square to the line from its first joint to its foot.
    const on = px * dx + py * dy + pz * dz;
    px -= on * dx; py -= on * dy; pz -= on * dz;
    const pl = sqrt(px * px + py * py + pz * pz) || 1, kx = from.x + dx * along + px / pl * high, ky = from.y + dy * along + py / pl * high, kz = from.z + dz * along + pz / pl * high;
    this.at[a]!.copy(from); this.aim(a, b, kx, ky, kz);
    this.at[b]!.set(kx, ky, kz); this.aim(b, c, ex, ey, ez);
    this.put(c, ex, ey, ez, tip);
    this.put(d, ex - (heel.x * t - heel.y * s), ey - (heel.x * s + heel.y * t), ez - heel.z, curl);
  }
  /** Gives the bones to whoever draws them: they are written in place, so there is nothing to do but say how thick one is. */
  swell(bone: number, x: number, y: number, z: number): void { this.it.bones[bone]!.scale.set(x, y, z); }
}
const EULER = new THREE.Euler(), HEEL = new THREE.Vector3();
