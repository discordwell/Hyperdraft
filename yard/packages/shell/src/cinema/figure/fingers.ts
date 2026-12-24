// The fingers of a hand whose file has them (joints.ts `Curl`): each joint bent about a line of its own, so that a hand is
// open, loose or shut.

import * as THREE from "three";
import type { Curl } from "./joints.ts";

/** Shuts the hand of a side (1, -1) so far: 0 as it was painted, below that opened further, 1 round a thing, 1.5 a fist. Null for one whose hands have no fingers of their own. */
export function fingersOf(model: THREE.Object3D, all: Readonly<Record<string, Curl>>): ((side: 1 | -1, shut: number) => void) | null {
  const joints = Object.entries(all).flatMap(([name, { about, most }]) => {
    const bone = model.getObjectByName(name);
    if (bone?.parent == null) return [];
    const above = model.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(bone.parent.getWorldQuaternion(new THREE.Quaternion()));
    return [{ bone, side: name.endsWith("-1") ? -1 : 1, most, rest: bone.quaternion.clone(), about: new THREE.Vector3(...about).applyQuaternion(above.invert()).normalize() }];
  });
  if (joints.length === 0) return null;
  const turn = new THREE.Quaternion();
  return (of, shut) => {
    for (const { bone, side, most, rest, about } of joints) if (side === of) bone.quaternion.copy(rest).premultiply(turn.setFromAxisAngle(about, most * shut));
  };
}
