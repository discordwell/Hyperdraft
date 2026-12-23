// What hangs on a figure and swings: a thing on a hook, the tails of a coat (joints.ts `Hangs`). Each is a weight at the end
// of its joint, drawn towards where it hangs, so that it stays behind as he goes, swings on when he stops, and is still
// after that. What it lies on when he does is the floor.

import * as THREE from "three";
import type { Hangs } from "./joints.ts";

/** Reckoned in steps of so many seconds; and after a gap longer than this it is found hanging still. */
const STEP = 1 / 120, GAP = 0.2;

type Hung = {
  readonly bone: THREE.Object3D;
  readonly by: Hangs;
  /** How it is turned as it hangs still: on its joint, and in the figure; and that way, and where its end is, from it. */
  readonly rest: THREE.Quaternion;
  readonly upright: THREE.Quaternion;
  readonly end: THREE.Vector3;
  readonly thigh: { readonly bone: THREE.Object3D; readonly rest: THREE.Quaternion } | null;
  /** Where its end is from the joint now, how fast it goes, and where the joint was. */
  readonly out: THREE.Vector3;
  readonly goes: THREE.Vector3;
  readonly was: THREE.Vector3;
};

const DOWN = new THREE.Vector3(0, -1, 0);

/** `model`: the figure as its file has it, standing; `turned`: the node that turns it about its upright. */
export function hanging(model: THREE.Object3D, turned: THREE.Object3D, all: Readonly<Record<string, Hangs>>): ((time: number, floor: number) => void) | null {
  const things = Object.entries(all).flatMap(([name, by]): readonly Hung[] => {
    const bone = model.getObjectByName(name), tip = (bone?.userData as { readonly tip?: readonly [number, number, number] } | undefined)?.tip;
    if (bone === undefined || tip === undefined) return [];
    const upright = model.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(bone.getWorldQuaternion(new THREE.Quaternion()));
    const thigh = by.thigh === undefined ? null : model.getObjectByName(name.replace(/^[a-z]+/, "leg")) ?? null;
    return [{ bone, by, rest: bone.quaternion.clone(), upright, end: new THREE.Vector3(...tip).applyQuaternion(upright.clone().invert()), thigh: thigh && { bone: thigh, rest: thigh.quaternion.clone().invert() }, out: new THREE.Vector3(), goes: new THREE.Vector3(), was: new THREE.Vector3() }];
  });
  if (things.length === 0) return null;
  let last = Number.NaN;
  const at = new THREE.Vector3(), from = new THREE.Vector3(), to = new THREE.Vector3(), way = new THREE.Vector3(), above = new THREE.Quaternion(), hangs = new THREE.Quaternion(), turn = new THREE.Quaternion(), size = new THREE.Vector3();
  return (time, floor) => {
    model.updateWorldMatrix(true, true);
    const gone = time - last, still = !(gone >= 0 && gone <= GAP);
    last = time;
    for (const it of things) {
      const { bone, by, out, goes, was } = it;
      bone.getWorldPosition(at);
      bone.parent!.getWorldQuaternion(above);
      if (it.thigh === null) {
        // Straight down, whatever it hangs on is turned to, its face where his is.
        hangs.copy(turned.getWorldQuaternion(hangs)).multiply(it.upright);
        way.copy(it.end).applyQuaternion(hangs).normalize();
        hangs.premultiply(turn.setFromUnitVectors(way, DOWN));
      } else hangs.copy(above).multiply(turn.identity().slerp(it.thigh.bone.quaternion.clone().multiply(it.thigh.rest), by.thigh!)).multiply(it.rest);
      to.copy(it.end).multiplyScalar(bone.getWorldScale(size).y).applyQuaternion(hangs);
      const long = to.length();
      if (still || out.lengthSq() === 0) {
        out.copy(to);
        goes.set(0, 0, 0);
      } else {
        // Its end is where it was, and the joint has gone on from there.
        const steps = Math.max(1, Math.ceil(gone / STEP)), h = gone / steps;
        for (let k = 0; k < steps && gone > 0; k++) {
          from.subVectors(at, was).divideScalar(steps);
          goes.addScaledVector(to, by.stiff * h).addScaledVector(out, -by.stiff * h).multiplyScalar(Math.exp(-by.slow * h));
          out.addScaledVector(goes, h).sub(from);
          // No further from the joint than it is long, and it goes no faster than that has it.
          const far = out.length() || 1;
          out.multiplyScalar(long / far);
          goes.addScaledVector(out, -goes.dot(out) / (long * long));
        }
      }
      was.copy(at);
      // What reaches the floor lies out along it.
      const under = floor - at.y;
      if (out.y < under) {
        const level = Math.sqrt(Math.max(0, long * long - under * under)), flat = Math.hypot(out.x, out.z);
        if (flat < 1e-6) out.set(level, under, 0);
        else out.set((out.x / flat) * level, under, (out.z / flat) * level);
      }
      way.copy(out).normalize();
      bone.quaternion.copy(above.invert().multiply(turn.setFromUnitVectors(to.normalize(), way).multiply(hangs)));
      bone.updateMatrixWorld(true);
    }
  };
}
