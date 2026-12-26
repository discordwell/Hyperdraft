// What makes his fur come after him: his bones as they were a moment ago. Every bone has a second one on a spring, so a tip is
// where the skin under it was, swings on as he stops, and shakes as he lands. A blow of air throws those, and they come back.

import * as THREE from "three";

/** How often a tip swings in a second, and how soon it is still (1: it does not swing past). */
const SWINGS = 3.4, STILL = 0.27;
/** Reckoned in steps of so many seconds. After a gap longer than `GAP` it is found where he is, and so it is after a way longer than `LEAP` of its own size in one picture. */
const STEP = 0.004, GAP = 0.25, LEAP = 1.2;

export type LateBones = {
  readonly texture: THREE.DataTexture;
  /** Goes on to `time`, in seconds; at 0 it stands still where he is. */
  readonly goesTo: (time: number) => void;
  /** Throws it away from a place of the world, `by` lengths of it a second at that place, less further off (`reach`: where half of it is left). */
  readonly blown: (from: THREE.Vector3, by: number, reach: number) => void;
};

export function lateBones(skeleton: THREE.Skeleton): LateBones {
  const many = skeleton.bones.length, size = Math.max(4, Math.ceil(Math.sqrt(many * 4) / 4) * 4), at = new Float32Array(size * size * 4), goes = new Float32Array(many * 16);
  const texture = new THREE.DataTexture(at, size, size, THREE.RGBAFormat, THREE.FloatType), turn = 2 * Math.PI * SWINGS, stiff = turn * turn, slow = 2 * STILL * turn;
  const place = new THREE.Vector3(), way = new THREE.Vector3(), was = new Float32Array(many * 16);
  let last = Number.NaN;
  const stands = (now: Float32Array): void => {
    at.set(now.subarray(0, many * 16));
    goes.fill(0);
  };
  return {
    texture,
    goesTo(time) {
      const now = skeleton.boneMatrices as Float32Array | null, gone = time - last;
      if (now === null) return;
      last = time;
      // Set down somewhere else he brings his fur along.
      const size_ = Math.hypot(now[0]!, now[1]!, now[2]!), leapt = Math.hypot(now[12]! - was[12]!, now[13]! - was[13]!, now[14]! - was[14]!) > LEAP * size_ || Math.abs(size_ - Math.hypot(was[0]!, was[1]!, was[2]!)) > 0.2 * size_;
      if (time === 0 || !(gone >= 0 && gone < GAP) || leapt) stands(now);
      else if (gone > 0) {
        const steps = Math.ceil(gone / STEP), h = gone / steps, keeps = Math.exp(-slow * h);
        for (let s = 1; s <= steps; s++) for (let i = 0; i < many * 16; i++) {
          // On the way he went meanwhile, not all at once at its end.
          const to = was[i]! + ((now[i]! - was[i]!) * s) / steps;
          goes[i] = (goes[i]! + (to - at[i]!) * stiff * h) * keeps;
          at[i]! += goes[i]! * h;
        }
      }
      was.set(now.subarray(0, many * 16));
      texture.needsUpdate = true;
    },
    blown(from, by, reach) {
      skeleton.bones.forEach((bone, i) => {
        bone.getWorldPosition(place);
        const far = way.copy(place).sub(from).length(), much = (by * reach) / (reach + far);
        way.multiplyScalar(much / Math.max(far, 1e-6));
        goes[i * 16 + 12]! += way.x;
        goes[i * 16 + 13]! += way.y;
        goes[i * 16 + 14]! += way.z;
      });
    },
  };
}
