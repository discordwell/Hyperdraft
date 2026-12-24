// The faces of a body whose file has them (joints.ts `Faces`): lids, brows and mouth, each a joint on his head. Several are
// made at once, each so far; what is not asked for is as he was painted. He blinks by himself.

import * as THREE from "three";
import type { Faces } from "./joints.ts";

/** A face by its name in the file, and how much of it he makes, 0 to 1. */
export type Made = readonly [name: string, much: number];
/** Those a file has under these names come without being asked for: as he is struck, as he falls, and once in a while. */
export const STRUCK_FACE = "hurt", FELLED_FACE = "bare", BLINKS = "blink";
/** How long his eyes are on their way shut, how long until they open again, and until they are open, s. */
const BLINK = { shuts: 0.07, opens: 0.11, open: 0.2 } as const;

/** How far his eyes are shut at a time, s, for one who blinks about once in `every`; never at the same moment of it twice running. */
export function blinkAt(time: number, every: number, own: number): number {
  const all = time + own * every, n = Math.floor(all / every), t = all - n * every - (0.3 + 0.5 * ((n * 0.618) % 1)) * every;
  if (time === 0 || t < 0 || t > BLINK.open) return 0;
  return t < BLINK.shuts ? t / BLINK.shuts : t < BLINK.opens ? 1 : (BLINK.open - t) / (BLINK.open - BLINK.opens);
}

/** `turn`: how far the figure is turned from how it was painted as its file stands, radians; `tall` in the file's own lengths. Null for one whose file has no faces. */
export function facesOf(model: THREE.Object3D, all: Faces, tall: number, turn: number): ((made: readonly Made[]) => void) | null {
  const names = [...new Set(Object.values(all).flatMap(Object.keys))], inside = new THREE.Quaternion(), painted = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), turn), rad = THREE.MathUtils.degToRad;
  const joints = names.flatMap((name) => {
    const bone = model.getObjectByName(name);
    if (bone?.parent == null) return [];
    // From how he was painted to the joint his head is.
    inside.copy(model.getWorldQuaternion(new THREE.Quaternion())).invert().multiply(bone.parent.getWorldQuaternion(new THREE.Quaternion()));
    const to = inside.clone().invert().multiply(painted), back = to.clone().invert();
    const faces = Object.entries(all).flatMap(([face, joints]) => {
      const by = joints[name];
      if (by === undefined) return [];
      const [x = 0, y = 0, z = 0, a = 0, b = 0, c = 0] = by;
      return [[face, { by: new THREE.Vector3(x, y, z).multiplyScalar(tall).applyQuaternion(to), turn: to.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(rad(a), rad(b), rad(c), "YXZ"))).multiply(back) }] as const];
    });
    return [{ bone, at: bone.position.clone(), rest: bone.quaternion.clone(), faces: new Map(faces) }];
  });
  if (joints.length === 0) return null;
  const part = new THREE.Quaternion();
  return (made) => {
    for (const { bone, at, rest, faces } of joints) {
      bone.position.copy(at);
      bone.quaternion.copy(rest);
      for (const [name, much] of made) {
        const face = faces.get(name);
        if (face === undefined || much <= 0) continue;
        bone.position.addScaledVector(face.by, much);
        bone.quaternion.premultiply(part.identity().slerp(face.turn, much));
      }
    }
  };
}
