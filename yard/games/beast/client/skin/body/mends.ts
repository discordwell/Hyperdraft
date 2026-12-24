// What a motion was made for a short thick troll and looks wrong on a tall slim man, motion by motion (motions.ts): put
// right here, on the man's own places, and not in the motion, which stays as it is. The motions themselves are right for
// both; what is not is where a hand is that touches something: his own face, which is a quarter as large and higher up, and
// the cage, which stands where it stood while his shoulders went up by a third of a height.
//
// Hands are from his hips, in his chest's own ways: x to the picture's right, y up, z to the front of him.

import * as THREE from "three";
import { smooth } from "../../../../../packages/shell/src/cinema/figure/limbs.ts";
import { LANDS, type MotionName } from "../motions.ts";
import type { Measure, Pose, Side } from "./pose.ts";

/** What of the act a mend may ask: how far through it he is, which way he faces, and where the drawn one has each hand, from the ground under him and as he is turned in the room. */
export type Moment = { readonly at: number; readonly face: 1 | -1; /** The stage's clock, seconds. */ readonly time: number; readonly drawn: readonly [THREE.Vector3, THREE.Vector3] };
export type Mend = (pose: Pose, m: Measure, now: Moment) => void;

const V = THREE.Vector3, Q = THREE.Quaternion, UP = new V(0, 1, 0);
const { max, min, sin, PI } = Math;
const mix = (a: number, b: number, w: number): number => a + (b - a) * w;
/** 0 before `from`, 1 at `to`, and out of it again from `back` to `gone`. */
const during = (t: number, from: number, to: number, back = 9, gone = 10): number => smooth((t - from) / (to - from)) * (1 - smooth((t - back) / (gone - back)));
/** The hand on the side of what he acts on, and the other. */
const nearOf = (face: 1 | -1): Side => (face > 0 ? 1 : 0), farOf = (face: 1 | -1): Side => (face > 0 ? 0 : 1);
const side = (i: Side): 1 | -1 => (i === 0 ? -1 : 1);

/** Has a hand go to a place on his own face: `x` out to its own side, `y` over his mouth, `z` before it, in his heights. */
function toFace(pose: Pose, m: Measure, i: Side, w: number, [x, y, z]: readonly [number, number, number], along: readonly [number, number, number], palm: readonly [number, number, number], shut?: Pose["hands"][0]["shut"]): void {
  if (w === 0) return;
  const hand = pose.hands[i], s = side(i), chest = pose.chest.clone().invert();
  // His head may be turned and bent from his chest: it is his face as he holds it now.
  const mouth = m.mouth.clone().add(new V(s * x, y, z).multiplyScalar(m.tall)).applyQuaternion(pose.head).applyQuaternion(chest).add(m.neck).sub(m.hips);
  hand.at.lerp(mouth, w);
  hand.along.lerp(new V(s * along[0], along[1], along[2]).normalize(), hand.own > 0 ? w : 1).normalize();
  hand.palm.lerp(new V(s * palm[0], palm[1], palm[2]).normalize(), hand.own > 0 ? w : 1);
  hand.own = max(hand.own, w);
  hand.bent *= 1 - w;
  if (shut !== undefined) for (let k = 0; k < 5; k++) hand.shut[k] = mix(hand.shut[k]!, shut[k]!, w);
}

/** Has a hand be as high and as far across in the room as the drawn one's: what it has hold of stands there. */
function toRoom(pose: Pose, m: Measure, i: Side, w: number, { drawn }: Moment, across = true): void {
  if (w === 0) return;
  const chest = pose.chest.clone().invert(), hand = pose.hands[i], now = hand.at.clone().applyQuaternion(pose.chest).add(pose.hips.at), to = drawn[i];
  hand.at.lerp(new V(across ? to.x : now.x, to.y, now.z).sub(pose.hips.at).applyQuaternion(chest), w);
  void m;
}

/** He loses: he sits down on the floor, his arms over his knees, as if nothing had happened. By `LANDS` he is on it, and by `SITS` he has made himself comfortable. */
const SITS = 0.42;
function sits(pose: Pose, m: Measure, { at, time }: Moment): void {
  const tall = m.tall, u = min(1, at / LANDS), down = u * u * (3 - 2 * u), eased = smooth((at - LANDS * 0.55) / (SITS - LANDS * 0.55)), yaw = 0.62;
  const plop = at > LANDS && at < LANDS * 1.6 ? sin(((at - LANDS) / (LANDS * 0.6)) * PI) : 0;
  Object.assign(pose.spot, { up: 0, roll: 0, pitch: 0 });
  const stand = new Q().setFromAxisAngle(UP, 0.12), sat = new Q().setFromAxisAngle(UP, yaw);
  const lean = (bow: number, aside: number): THREE.Quaternion => new Q().setFromEuler(new THREE.Euler(bow, 0, aside));
  pose.hips.turn.copy(stand).slerp(sat, down).multiply(lean(mix(0, -0.2, down), 0));
  // As he goes down he bends forward, and sits back out of it.
  const bow = mix(0.5 * sin(down * PI), 0.17, eased) + 0.05 * plop + 0.012 * eased * sin(time * 1.6);
  pose.chest.copy(stand).slerp(sat, 0.85 * down).multiply(lean(bow, -0.03 * eased));
  pose.head.copy(stand).slerp(sat, 0.32 * down).multiply(lean(mix(0.35 * sin(down * PI), 0.02, eased) - 0.05 * plop, (0.07 + 0.02 * sin(time * 0.9)) * eased));
  pose.hips.at.set(-0.1 * tall * down, mix(m.hips.y, 0.062 * tall, down) - 0.008 * tall * plop, -0.05 * tall * down);
  for (const i of [0, 1] as const) {
    const s = side(i), foot = pose.feet[i], out = s === 1 ? 0.3 : 0.25;
    foot.at.copy(new V(s * 0.068 * tall, m.ankle, 0).applyQuaternion(stand)).lerp(new V(s * 0.1 * tall, m.ankle, out * tall).applyQuaternion(sat).add(new V(pose.hips.at.x, 0, pose.hips.at.z)), down);
    foot.at.y = m.ankle + 0.02 * tall * sin(down * PI);
    foot.turn.copy(stand).slerp(sat, down).multiply(new Q().setFromAxisAngle(UP, s * 0.2));
    pose.knees[i].set(s * mix(0.25, 0.12, down), mix(0, 1, down), 1).applyQuaternion(sat);
    const hand = pose.hands[i];
    // First his hands go out to the floor beside him, then they hang over his knees.
    hand.at.set(s * 0.17 * tall, mix(m.shoulders[i].y - m.hips.y - 0.4 * tall, 0.03 * tall, down), 0.05 * tall).lerp(new V(s * 0.07 * tall, 0.175 * tall, (0.255 + (s === 1 ? 0.045 : 0)) * tall), eased);
    hand.along.set(-s * 0.35, -0.55, 0.75).normalize();
    hand.palm.set(-s * 0.35, -0.75, -0.4).normalize();
    hand.own = 0.75 * eased;
    hand.bent = 0;
    hand.shut.splice(0, 5, 0.2, 0.3, 0.4, 0.45, 0.5);
    pose.elbows[i].set(s * 1, -0.35, -0.2);
  }
  pose.shrug = [0.012 * tall * plop, 0.012 * tall * plop];
  pose.jaw = 0;
  pose.eyes = 1;
}

export const MENDS: Readonly<Partial<Record<MotionName, Mend>>> = {
  // His finger lay on the drawn one's chest where the man has his chin: it goes to his lips, upright, the others shut.
  hush: (pose, m, now) => toFace(pose, m, nearOf(now.face), during(now.at, 0.36, 0.48, 0.7, 0.9), [0.012, -0.062, 0.045], [-0.12, 1, 0.05], [-0.75, 0, -0.6], [1.1, 0, 1.45, 1.45, 1.45]),
  // The cloth went over the drawn one's brow, which is as high as the man's crown: across his own, from the far side to the near.
  wipes: (pose, m, now) => toFace(pose, m, farOf(now.face), during(now.at, 0.02, 0.15), [0.075 * smooth((now.at - 0.16) / 0.3) - 0.03, 0.095, 0.035], [-0.85, 0.35, 0.1], [0, 0.1, -1]),
  // His arm lies on the cage's top rail, which is as high as it was.
  leans: (pose, m, now) => { toRoom(pose, m, 1, during(now.at, 0.02, 0.15), now); pose.elbows[1].set(0.9, -0.2, -0.4); },
  // What he sets down stands on the floor, and what he leans on is a door.
  bars: (pose, m, now) => { for (const i of [0, 1] as const) toRoom(pose, m, i, during(now.at, 0.43, 0.5, 0.72, 0.9), now, false); },
  slam: (pose, m, now) => { for (const i of [0, 1] as const) toRoom(pose, m, i, 0.6 * during(now.at, 0.43, 0.5, 0.72, 0.9), now, false); },
  // Struck for the last time he went over on to his back; the host sits down.
  falls: sits,
};
