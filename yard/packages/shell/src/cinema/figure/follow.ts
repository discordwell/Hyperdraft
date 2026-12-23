// A figure out of a file that goes where a game's own poses put it. The game draws its figure in code and poses it by named
// joints; that one is posed as ever, unseen, and the bones of the file that carry the same names are brought to where its
// joints are: the trunk and the head turn as they turn, a hand goes where the hand is, a sole where the sole is, and the
// elbow and the knee bend towards the point the pose names, over limbs that keep the file's own lengths.
//
// The names: `hips` where the file has them apart from the trunk, `body`, `crown`, and on each side (`1` and `-1`) `sleeve`,
// `fore`, `fist`, `leg`, `shin`, `shoe`. A file stands with its front to +Z, its soles on the floor, a bone's Y along its
// limb. A bone a file has not stays as it is; what hangs on it swings after (hangs.ts).

import * as THREE from "three";
import type { Cast } from "../scene.tsx";
import { copyOf } from "./copy.ts";
import { hanging } from "./hangs.ts";
import type { Stands } from "./limbs.ts";
import { REACH, bends, limbOf, put, standsOf } from "./limbs.ts";
import type { Figure } from "./read.ts";
import { meshesOf, settle } from "./read.ts";

export type Follows = {
  /** How high its crown stands as it stands upright, and where its soles do, in the units the stage's figures are built in. */
  readonly height: number;
  readonly ground: number;
  /** What the file's colours are multiplied by. */
  readonly tint?: number | undefined;
  /** What of the game's own figure is still seen, by name: what it stands on or carries, where the file has none. */
  readonly keeps?: readonly string[] | undefined;
};

const LIMBS = [["sleeve", "fore", "fist"], ["leg", "shin", "shoe"]] as const;
const SIDES = [1, -1] as const;
/** How far its trunk bends at the most for a hand that does not reach, radians: one that is not to be reached so is let be. */
const LEANS = 0.9;

export function follow(driver: Cast, figure: Figure, as: Follows): Cast {
  const model = copyOf(figure, as), root = new THREE.Group(), size = as.height / figure.tall;
  root.add(driver.root, model);
  model.scale.setScalar(size);
  model.position.y = as.ground - figure.low * size;
  const unseen = meshesOf(driver.root).filter((mesh) => {
    for (let o: THREE.Object3D | null = mesh; o !== null; o = o.parent) if (as.keeps?.includes(o.name)) return false;
    return true;
  });
  settle(root);

  const theirs = (name: string): THREE.Object3D | null => driver.root.getObjectByName(name) ?? null;
  const mine = (name: string): THREE.Object3D | null => model.getObjectByName(name) ?? null;
  // The game's trunk is what its head is on.
  const trunk = theirs("body") ?? theirs("crown")?.parent ?? null;
  const turned = ([["hips", trunk], ["body", trunk], ["crown", theirs("crown")]] as const).flatMap(([name, by]) => {
    const bone = mine(name);
    return bone === null || by === null ? [] : [{ bone, by, bends: name === "body", rest: standsOf(bone, root).turn }];
  });
  // Which of the two sides a name means is where its arm hangs, for a file may call the other hand `1` than the game does.
  const aside = (joint: THREE.Object3D | null, inside: THREE.Object3D | null): number => (joint === null || inside === null ? 0 : Math.sign(standsOf(joint, inside).at.x));
  const crossed = aside(mine("sleeve1"), model) * aside(theirs("sleeve1"), trunk) < 0 ? -1 : 1;
  const limbs = SIDES.flatMap((side) => LIMBS.flatMap(([a, b, c]) => {
    const [upper, lower, end] = [a, b, c].map((n) => mine(n + side)), by = [a, b, c].map((n) => theirs(n + side * crossed));
    if (!upper || !lower || !end || by.some((x) => x === null)) return [];
    const limb = limbOf([upper, lower, end], root), foot = c === "shoe", theirSole = foot ? soleOf(by[2]!, root) : 0;
    return [{ ...limb, by: by as [THREE.Object3D, THREE.Object3D, THREE.Object3D], foot, higher: foot ? limb.rest[2].at.y - as.ground - theirSole : 0 }];
  }));

  /** Where a limb's last joint is to be: a sole on the floor where the pose has its own, for all the difference in their ankles. */
  function goal({ by, foot, higher }: (typeof limbs)[number]): Stands {
    const { at, turn } = standsOf(by[2], root);
    if (foot) at.add(new THREE.Vector3(0, higher, 0).applyQuaternion(turn));
    return { at, turn };
  }

  /**
   * Bends the trunk at the hips towards what a hand is to hold and is too short for. The game's own arms stretch to it.
   */
  function lean(trunk: THREE.Object3D): void {
    for (const limb of limbs) {
      if (limb.foot) continue;
      const hips = standsOf(trunk, root), to = goal(limb).at.sub(hips.at), from = standsOf(limb.bones[0], root).at.sub(hips.at), long = (limb.long[0] + limb.long[1]) * REACH;
      const [a, b] = [from.length(), to.length()], is = from.angleTo(to), may = Math.acos(THREE.MathUtils.clamp((a * a + b * b - long * long) / (2 * a * b), -1, 1));
      if (from.distanceTo(to) <= long || is - may > LEANS) continue;
      const over = new THREE.Quaternion().setFromAxisAngle(from.clone().cross(to).normalize(), is - may);
      put(trunk, over.multiply(hips.turn), root);
    }
  }

  function pose(): void {
    settle(root);
    for (const [i, { bone, by, bends, rest }] of turned.entries()) {
      const { at, turn } = standsOf(by, root);
      // The trunk hangs in the pose by its hips: a file's own, with the legs on them, or where its trunk begins.
      if (i === 0 && by === trunk) bone.position.copy(bone.parent!.worldToLocal(root.localToWorld(at)));
      put(bone, turn.multiply(rest), root);
      if (bends) lean(bone);
    }
    for (const limb of limbs) {
      const their = goal(limb), bent = bends(limb, their.at, standsOf(limb.by[1], root).at, root);
      put(limb.bones[2], (limb.foot ? their.turn : bent).multiply(limb.rest[2].turn), root);
    }
    for (const mesh of unseen) mesh.visible = false;
  }
  const hangs = hanging(model, model, figure.hangs), under = new THREE.Vector3();
  driver.animate(0, 0, 0, null, null);
  pose();
  const { muzzle: _, footing: __, gait: ___, falls: ____, ...rest } = driver;
  return {
    ...rest,
    root,
    animate(...told) {
      const went = driver.animate(...told);
      pose();
      hangs?.(told[0], root.localToWorld(under.set(0, as.ground, 0)).y);
      return went;
    },
  };
}

/** How high a joint of the game's own figure is over the sole under it. */
function soleOf(joint: THREE.Object3D, root: THREE.Object3D): number {
  const inside = joint.matrixWorld.clone().invert(), at = new THREE.Vector3(), size = joint.getWorldScale(new THREE.Vector3()).y / root.getWorldScale(new THREE.Vector3()).y;
  let low = 0;
  for (const mesh of meshesOf(joint)) {
    const position = (mesh.geometry as THREE.BufferGeometry).getAttribute("position");
    for (let i = 0; i < position.count; i++) low = Math.min(low, at.fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld).applyMatrix4(inside).y);
  }
  return -low * size;
}
