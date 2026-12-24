// The joints of a figure out of a file as one that poses it needs them: where a bone stands in the figure and how it is put
// there, and a limb of two parts bent so that its end is where it is to be (follow.ts, strike.ts).

import * as THREE from "three";

/** A limb bent less than this share of its length has no side it bends to. */
const STRAIGHT = 0.02;
/** How far of its length a limb reaches. */
export const REACH = 0.998;

export type Bend = { readonly along: THREE.Vector3; readonly aside: THREE.Vector3 | null };
/** The way from a limb's first joint to its last, and the way its middle one stands out of that. */
export function bendOf(from: THREE.Vector3, middle: THREE.Vector3, to: THREE.Vector3): Bend {
  const along = to.clone().sub(from), long = along.length();
  along.divideScalar(long || 1);
  const out = middle.clone().sub(from);
  out.addScaledVector(along, -out.dot(along));
  return { along, aside: out.length() < STRAIGHT * long ? null : out.normalize() };
}
/** The turn that has Y along `y` and the limb's plane at `x`. */
export const frameOf = (y: THREE.Vector3, x: THREE.Vector3): THREE.Quaternion => {
  const across = x.clone().addScaledVector(y, -x.dot(y)).normalize();
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(across, y, across.clone().cross(y)));
};
/** Where a limb bends to that says nothing of it: the front. */
export function sideOf(along: THREE.Vector3, rest: THREE.Vector3 | null): THREE.Vector3 {
  const to = (rest ?? new THREE.Vector3(0, 0, 1)).clone();
  to.addScaledVector(along, -to.dot(along));
  return to.lengthSq() < 1e-6 ? new THREE.Vector3(1, 0, 0) : to.normalize();
}

/** How a bone stands in the figure it is part of. */
export type Stands = { readonly at: THREE.Vector3; readonly turn: THREE.Quaternion };
export function standsOf(bone: THREE.Object3D, inside: THREE.Object3D): Stands {
  const at = new THREE.Vector3(), turn = new THREE.Quaternion();
  inside.matrixWorld.clone().invert().multiply(bone.matrixWorld).decompose(at, turn, new THREE.Vector3());
  return { at, turn };
}
const NONE = new THREE.Quaternion();
/** Part of a turn. */
export const part = (turn: THREE.Quaternion, share: number): THREE.Quaternion => NONE.clone().slerp(turn, share);
/** The turn that brings a joint from how it stood to how it stands. */
export const since = (rest: Stands, now: Stands): THREE.Quaternion => now.turn.clone().multiply(rest.turn.clone().invert());
/** 0 to 1, slowly out of the one and into the other. */
export const smooth = (x: number): number => THREE.MathUtils.smoothstep(x, 0, 1);

/** Turns a bone so that it stands in the figure as `turn` says. */
export function put(bone: THREE.Object3D, turn: THREE.Quaternion, inside: THREE.Object3D): void {
  const above = standsOf(bone.parent!, inside).turn;
  bone.quaternion.copy(above.invert().multiply(turn));
  bone.updateMatrixWorld(true);
}
/** Moves a bone to where it stands at `at` in the figure. */
export function move(bone: THREE.Object3D, at: THREE.Vector3, inside: THREE.Object3D): void {
  bone.position.copy(bone.parent!.worldToLocal(inside.localToWorld(at.clone())));
  bone.updateMatrixWorld(true);
}

/** A limb of two parts as its file has it, in the figure: its joints as they rest, and how long each part is. */
export type Limb = { readonly bones: readonly [THREE.Object3D, THREE.Object3D, THREE.Object3D]; readonly rest: readonly [Stands, Stands, Stands]; readonly long: readonly [number, number] };
export function limbOf(bones: Limb["bones"], inside: THREE.Object3D): Limb {
  const [p, q, r] = bones.map((bone) => standsOf(bone, inside)) as [Stands, Stands, Stands];
  return { bones, rest: [p, q, r], long: [p.at.distanceTo(q.at), q.at.distanceTo(r.at)] };
}

/** Bends it so that its last joint is at `to`, or as far towards that as it reaches, its middle one out to the side of `middle`. Answers with how its lower part is turned from its rest. */
export function bends({ bones: [upper, lower], rest: [p, q, r], long: [a, b] }: Limb, to: THREE.Vector3, middle: THREE.Vector3, inside: THREE.Object3D): THREE.Quaternion {
  const from = standsOf(upper, inside).at, way = to.clone().sub(from), far = Math.min(way.length(), (a + b) * REACH), near = Math.max(far, Math.abs(a - b) * 1.02);
  const along = way.normalize(), rests = bendOf(p.at, q.at, r.at);
  // The middle joint: as far along as its two lengths have it, out to the side the pose's own stands on.
  const aside = bendOf(from, middle, to).aside ?? sideOf(along, rests.aside), up = (a * a - b * b + near * near) / (2 * near), out = Math.sqrt(Math.max(0, a * a - up * up));
  const knee = from.clone().addScaledVector(along, up).addScaledVector(aside, out), last = from.clone().addScaledVector(along, near);
  const was = rests.aside ?? sideOf(rests.along, null);
  const turnBy = (y0: THREE.Vector3, y1: THREE.Vector3): THREE.Quaternion => frameOf(y1, aside).multiply(frameOf(y0, was).invert());
  put(upper, turnBy(q.at.clone().sub(p.at).normalize(), knee.clone().sub(from).normalize()).multiply(p.turn), inside);
  const bent = turnBy(r.at.clone().sub(q.at).normalize(), last.clone().sub(knee).normalize());
  put(lower, bent.clone().multiply(q.turn), inside);
  return bent;
}
