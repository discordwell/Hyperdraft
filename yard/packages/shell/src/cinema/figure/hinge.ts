// A thing on a hinge: the second of two boards, a jaw, a lid (joints.ts `Hinge`). It goes wherever the thing it is joined to
// goes, and all it does by itself is to open and shut about its own joint, in the plane its figure strikes in. A blow says
// when that is (blows.ts `Blow.jaws`), and so do his breath, a blow he takes and his fall.

import * as THREE from "three";
import type { Hinge } from "./joints.ts";
import { standsOf } from "./limbs.ts";

export type Jaws = {
  readonly bone: THREE.Object3D;
  readonly hand: string | null;
  readonly by: Hinge;
  /** Has it stand so many degrees further open than its file has it (below 0: shut further), and tells where it stood. */
  opens(degrees: number): void;
  now(): number;
};

/** `model`: the figure as its file has it, standing in `root`, whose picture's plane it opens in; `toward`: the way it strikes, 1 to the right. */
export function jawsOf(model: THREE.Object3D, root: THREE.Object3D, toward: 1 | -1, hinge: (Hinge & { readonly name: string; readonly hand: string | null }) | null): Jaws | null {
  const bone = hinge === null ? undefined : model.getObjectByName(hinge.name);
  if (hinge === null || bone === undefined) return null;
  const pin = new THREE.Vector3(0, 0, 1).applyQuaternion(standsOf(bone.parent!, root).turn.invert()), rest = bone.quaternion.clone(), turn = new THREE.Quaternion();
  let open = 0;
  return {
    bone, hand: hinge.hand, by: hinge,
    opens(degrees) {
      open = degrees;
      bone.quaternion.copy(turn.setFromAxisAngle(pin, -toward * THREE.MathUtils.degToRad(degrees))).multiply(rest);
      bone.updateMatrixWorld(true);
    },
    now: () => open,
  };
}
