// A figure out of a file that goes where a game's own poses put it. The game draws its figure in code and poses it by named
// joints; that one is posed as ever, unseen, and the bones of the file that carry the same names are brought to where its
// joints are: the trunk and the head turn as they turn, a hand goes where the hand is, a sole where the sole is, and the
// elbow and the knee bend towards the point the pose names, over limbs that keep the file's own lengths.
//
// The names: `body`, `crown`, and on each side (`1` and `-1`) `sleeve`, `fore`, `fist`, `leg`, `shin`, `shoe`. A file stands
// with its front to +Z, its soles on the floor, a bone's Y along its limb. A bone a file has not stays as it is.

import * as THREE from "three";
import type { Cast } from "../scene.tsx";
import { copyOf } from "./copy.ts";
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
/** A limb bent less than this share of its length has no side it bends to. */
const STRAIGHT = 0.02;
/** How far of its length a limb reaches. */
const REACH = 0.998;
/** How far its trunk bends at the most for a hand that does not reach, radians: one that is not to be reached so is let be. */
const LEANS = 0.9;

type Bend = { readonly along: THREE.Vector3; readonly aside: THREE.Vector3 | null };
/** The way from a limb's first joint to its last, and the way its middle one stands out of that. */
function bendOf(from: THREE.Vector3, middle: THREE.Vector3, to: THREE.Vector3): Bend {
  const along = to.clone().sub(from), long = along.length();
  along.divideScalar(long || 1);
  const out = middle.clone().sub(from);
  out.addScaledVector(along, -out.dot(along));
  return { along, aside: out.length() < STRAIGHT * long ? null : out.normalize() };
}
/** The turn that has Y along `y` and the limb's plane at `x`. */
const frameOf = (y: THREE.Vector3, x: THREE.Vector3): THREE.Quaternion => {
  const across = x.clone().addScaledVector(y, -x.dot(y)).normalize();
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(across, y, across.clone().cross(y)));
};

/** How a bone stands in the figure it is part of. */
type Stands = { readonly at: THREE.Vector3; readonly turn: THREE.Quaternion };
function standsOf(bone: THREE.Object3D, inside: THREE.Object3D): Stands {
  const at = new THREE.Vector3(), turn = new THREE.Quaternion();
  inside.matrixWorld.clone().invert().multiply(bone.matrixWorld).decompose(at, turn, new THREE.Vector3());
  return { at, turn };
}

export function follow(driver: Cast, figure: Figure, as: Follows): Cast {
  const model = copyOf(figure, as.tint), root = new THREE.Group(), size = as.height / figure.tall;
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
  const turned = [["body", trunk], ["crown", theirs("crown")]].flatMap(([name, by]) => {
    const bone = mine(name as string);
    return bone === null || by === null ? [] : [{ bone, by: by as THREE.Object3D, rest: standsOf(bone, root).turn }];
  });
  // Which of the two sides a name means is where its arm hangs, for a file may call the other hand `1` than the game does.
  const aside = (joint: THREE.Object3D | null, inside: THREE.Object3D | null): number => (joint === null || inside === null ? 0 : Math.sign(standsOf(joint, inside).at.x));
  const crossed = aside(mine("sleeve1"), model) * aside(theirs("sleeve1"), trunk) < 0 ? -1 : 1;
  const limbs = SIDES.flatMap((side) => LIMBS.flatMap(([a, b, c]) => {
    const [upper, lower, end] = [a, b, c].map((n) => mine(n + side)), by = [a, b, c].map((n) => theirs(n + side * crossed));
    if (!upper || !lower || !end || by.some((x) => x === null)) return [];
    const [p, q, r] = [upper, lower, end].map((bone) => standsOf(bone!, root)) as [Stands, Stands, Stands];
    const foot = c === "shoe", theirSole = foot ? soleOf(by[2]!, root) : 0;
    return [{ bones: [upper, lower, end] as const, rest: [p, q, r] as const, by: by as [THREE.Object3D, THREE.Object3D, THREE.Object3D], long: [p.at.distanceTo(q.at), q.at.distanceTo(r.at)] as const, foot, higher: foot ? r.at.y - as.ground - theirSole : 0 }];
  }));

  const above = new THREE.Quaternion();
  /** Turns a bone so that it stands in the figure as `turn` says. */
  function put(bone: THREE.Object3D, turn: THREE.Quaternion): void {
    above.copy(standsOf(bone.parent!, root).turn);
    bone.quaternion.copy(above.invert().multiply(turn));
    bone.updateMatrixWorld(true);
  }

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
      put(trunk, over.multiply(hips.turn));
    }
  }

  function pose(): void {
    settle(root);
    for (const { bone, by, rest } of turned) {
      const { at, turn } = standsOf(by, root);
      // The trunk hangs in the pose by its hips.
      if (by === trunk) bone.position.copy(bone.parent!.worldToLocal(root.localToWorld(at)));
      put(bone, turn.multiply(rest));
      if (by === trunk) lean(bone);
    }
    for (const limb of limbs) {
      const { bones: [upper, lower, end], rest: [p, q, r], by, long: [a, b], foot } = limb;
      const from = standsOf(upper, root).at, elbow = standsOf(by[1], root).at, their = goal(limb), to = their.at;
      const way = to.clone().sub(from), far = Math.min(way.length(), (a + b) * REACH), near = Math.max(far, Math.abs(a - b) * 1.02);
      const along = way.normalize(), rests = bendOf(p.at, q.at, r.at);
      // The middle joint: as far along as its two lengths have it, out to the side the pose's own stands on.
      const aside = bendOf(from, elbow, to).aside ?? sideOf(along, rests.aside), up = (a * a - b * b + near * near) / (2 * near), out = Math.sqrt(Math.max(0, a * a - up * up));
      const middle = from.clone().addScaledVector(along, up).addScaledVector(aside, out), last = from.clone().addScaledVector(along, near);
      const was = rests.aside ?? sideOf(rests.along, null);
      const turnBy = (y0: THREE.Vector3, y1: THREE.Vector3): THREE.Quaternion => frameOf(y1, aside).multiply(frameOf(y0, was).invert());
      put(upper, turnBy(q.at.clone().sub(p.at).normalize(), middle.clone().sub(from).normalize()).multiply(p.turn));
      const bent = turnBy(r.at.clone().sub(q.at).normalize(), last.clone().sub(middle).normalize());
      put(lower, bent.clone().multiply(q.turn));
      put(end, (foot ? their.turn.clone() : bent).multiply(r.turn));
    }
    for (const mesh of unseen) mesh.visible = false;
  }
  driver.animate(0, 0, 0, null, null);
  pose();
  const { muzzle: _, footing: __, gait: ___, falls: ____, ...rest } = driver;
  return {
    ...rest,
    root,
    animate(...told) {
      const went = driver.animate(...told);
      pose();
      return went;
    },
  };
}

/** Where a limb bends to that says nothing of it: the front. */
function sideOf(along: THREE.Vector3, rest: THREE.Vector3 | null): THREE.Vector3 {
  const to = (rest ?? new THREE.Vector3(0, 0, 1)).clone();
  to.addScaledVector(along, -to.dot(along));
  return to.lengthSq() < 1e-6 ? new THREE.Vector3(1, 0, 0) : to.normalize();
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
