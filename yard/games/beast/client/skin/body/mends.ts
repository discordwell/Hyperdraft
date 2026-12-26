// What a motion does badly on the body out of the file, motion by motion (motions.ts): put right here, on his own places,
// and not in the motion, which stays as it is. Most of what they need is in how a place is taken over (pose.ts `placed`);
// what is left is where a finger touches his own face, and what stands in the room while his shoulders are higher up.
//
// Hands are from his hips, in his chest's own ways: x to the picture's right, y up, z to the front of him.

import * as THREE from "three";
import { smooth } from "../../../../../packages/shell/src/cinema/figure/limbs.ts";
import { HIS_BAR } from "../acts.ts";
import type { MotionName } from "../motions.ts";
import type { Measure, Pose, Side } from "./pose.ts";

/** What of the act a mend may ask: how far through it he is, which way he faces, and where the drawn one has each hand, from the ground under him and as he is turned in the room. */
export type Moment = { readonly at: number; readonly face: 1 | -1; /** The stage's clock, seconds. */ readonly time: number; readonly drawn: readonly [THREE.Vector3, THREE.Vector3] };
export type Mend = (pose: Pose, m: Measure, now: Moment) => void;

const V = THREE.Vector3, Q = THREE.Quaternion, UP = new V(0, 1, 0);
const { max, min, sin } = Math;
const mix = (a: number, b: number, w: number): number => a + (b - a) * w;
/** 0 before `from`, 1 at `to`, and out of it again from `back` to `gone`. */
const during = (t: number, from: number, to: number, back = 9, gone = 10): number => smooth((t - from) / (to - from)) * (1 - smooth((t - back) / (gone - back)));
/** The hand on the side of what he acts on, and the other. */
const nearOf = (face: 1 | -1): Side => (face > 0 ? 1 : 0), farOf = (face: 1 | -1): Side => (face > 0 ? 0 : 1);
const side = (i: Side): 1 | -1 => (i === 0 ? -1 : 1);

/** Has a hand go to a place on his own face: `x` out to its own side, `y` over his mouth, `z` before it, in the length of his hand from its wrist to the middle of its palm. */
function toFace(pose: Pose, m: Measure, i: Side, w: number, [x, y, z]: readonly [number, number, number], along: readonly [number, number, number], palm: readonly [number, number, number], shut?: Pose["hands"][0]["shut"]): void {
  if (w === 0) return;
  const hand = pose.hands[i], s = side(i), chest = pose.chest.clone().invert();
  // His head may be turned and bent from his chest: it is his face as he holds it now.
  const mouth = m.mouth.clone().add(new V(s * x, y, z).multiplyScalar(m.arm[2])).applyQuaternion(pose.head).applyQuaternion(chest).add(m.neck).sub(m.hips);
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

/** The bar he has a paw round as he sits in his cell and the lock on it, from the ground under him, in his own heights: across and up. As the page draws them (../acts.ts `HIS_BAR`): its heights are longer than his, and he sits a little left of its middle (measured, on a desk and on a phone). */
const own = (across: number, up: number): readonly [number, number] => [across / 0.856 + 0.065, up / 0.856 - 0.07];
export const IN_HIS_CELL = { bar: own(HIS_BAR.across, HIS_BAR.paw), lock: own(HIS_BAR.across, HIS_BAR.lock) } as const;
/** He sits in his cell with a paw round one of its bars. */
function locked(pose: Pose, m: Measure, now: Moment): void {
  sits(pose, m, now);
  const hand = pose.hands[1], chest = pose.chest.clone().invert(), long = m.arm[0] + m.arm[1] + m.arm[2];
  // Its fingers are before the bar, its palm beside it.
  hand.at.set(IN_HIS_CELL.bar[0] + 0.3 * m.arm[2] + 0.045, IN_HIS_CELL.bar[1], m.trunk.front + 0.14 * long).sub(new V(pose.hips.at.x, pose.hips.at.y, pose.hips.at.z)).applyQuaternion(chest);
  hand.along.set(-0.95, 0.3, 0.12).normalize().applyQuaternion(chest);
  hand.palm.set(0.1, 0.12, 1).normalize().applyQuaternion(chest);
  hand.own = 1;
  hand.shut.splice(0, 5, 0.7, 1.2, 1.25, 1.25, 1.3);
  pose.elbows[1].set(0.9, -0.5, 0.1);
}
/** The same asleep, its chin down. */
function dozes(pose: Pose, m: Measure, now: Moment): void {
  sits(pose, m, now);
  pose.head.multiply(new Q().setFromEuler(new THREE.Euler(0.42 + 0.02 * sin(now.time * 1.6), 0, 0.12)));
  pose.nape = -0.02 * m.tall;
}
/** He sits on the floor, his legs out before him and a paw on each knee, as a bear sits. */
function sits(pose: Pose, m: Measure, { time }: Moment): void {
  const { tall, leg } = m, sat = new Q().setFromAxisAngle(UP, 0.34);
  const lean = (bow: number, aside: number): THREE.Quaternion => new Q().setFromEuler(new THREE.Euler(bow, 0, aside));
  Object.assign(pose.spot, { up: 0, squash: 0, roll: 0, pitch: 0 });
  const breath = sin(time * 1.6);
  pose.hips.turn.copy(sat).multiply(lean(-0.12, 0));
  pose.chest.copy(sat).multiply(lean(0.1 + 0.012 * breath, -0.02));
  pose.head.copy(new Q().setFromAxisAngle(UP, 0.12)).multiply(lean(0.04, 0.05 + 0.02 * sin(time * 0.9)));
  pose.nape = 0;
  // What he sits on is his own seat: so far over the floor are his hips.
  pose.hips.at.set(0, 0.52 * m.trunk.back + 0.3 * m.ankle, -0.1 * tall);
  for (const i of [0, 1] as const) {
    const s = side(i), foot = pose.feet[i];
    foot.at.set(s * 0.62 * leg, m.ankle * 0.95, 0.94 * leg).applyQuaternion(sat).add(new V(pose.hips.at.x, 0, pose.hips.at.z));
    // On its heel, the sole to us and a little out.
    foot.turn.copy(sat).multiply(new Q().setFromEuler(new THREE.Euler(-0.62, s * 0.42, 0, "YXZ")));
    pose.knees[i].set(s * 0.5, 1, 0.4).applyQuaternion(sat);
    const hand = pose.hands[i];
    hand.at.set(s * 0.72 * leg, 0.3 * leg + 0.05 * tall, 0.66 * leg);
    hand.along.set(-s * 0.2, -0.45, 0.85).normalize();
    hand.palm.set(-s * 0.1, -0.85, -0.45).normalize();
    hand.own = 0.85;
    hand.bent = 0;
    hand.large = 1;
    hand.shut.splice(0, 5, 0.2, 0.3, 0.36, 0.42, 0.5);
    pose.elbows[i].set(s, -0.2, -0.3);
  }
  pose.shrug = [0, 0];
  pose.jaw = 0.1;
  pose.eyes = 1;
}

/** How far he is turned from us as he goes over, so that he comes down on his back with his belly up; and how far over that is (motions.ts). */
const ON_BACK = 1.32, OVER = 1.5;
/** Over on to his back like a tree, his belly a hill, his legs up as he lands and then down. */
function falls(pose: Pose, m: Measure): void {
  const { spot } = pose, down = max(0, min(1, spot.roll / OVER)), yaws = new THREE.Euler();
  for (const turn of [pose.chest, pose.hips.turn, pose.head]) turn.premultiply(new Q().setFromAxisAngle(UP, down * (ON_BACK - yaws.setFromQuaternion(turn, "YXZ").y)));
  for (const i of [0, 1] as const) {
    const s = side(i), hand = pose.hands[i], foot = pose.feet[i], long = m.arm[0] + m.arm[1] + m.arm[2];
    // His feet are turned with him.
    const ahead = Math.hypot(foot.at.x, foot.at.z) < 1e-6 ? 0 : foot.at.clone().applyQuaternion(new Q().setFromAxisAngle(UP, -yaws.setFromQuaternion(foot.turn, "YXZ").y + s * 0.24)).z;
    foot.at.lerp(new V(s * 1.15 * Math.abs(m.thighs[i].x - m.hips.x), foot.at.y, ahead).applyAxisAngle(UP, ON_BACK), down);
    foot.turn.slerp(new Q().setFromEuler(new THREE.Euler(0.25, ON_BACK + s * 0.35, 0, "YXZ")), down);
    pose.knees[i].lerp(new V(s * 0.4, 0, 1).applyAxisAngle(UP, ON_BACK), down);
    // The paw behind him over his head, the one before him out on the floor beside his belly: it lay over his face (2026-12-24).
    hand.at.lerp(new V(s * (i === 0 ? 0.6 : 0.2), i === 0 ? -0.62 : 0.86, 0.02).multiplyScalar(long).add(m.shoulders[i]).sub(m.hips), down);
    for (let k = 0; k < 5; k++) hand.shut[k] = mix(hand.shut[k]!, 0.18 + 0.05 * k, down);
  }
  // On his back, and not half in the floor or over it: as he lies, his back is under his middle.
  spot.up += (m.trunk.back - 0.44 * m.tall + 0.2) * down;
  // And all of him in the window: he goes over away from the foes, and his face lay past its edge (2026-12-24).
  spot.x += 0.24 * m.tall * down;
}

/** His thumb is beside his face and not on his own jumper, whose blue would hide it. */
function thumb(pose: Pose, m: Measure, now: Moment): void {
  const i = nearOf(now.face), s = side(i), long = m.arm[0] + m.arm[1] + m.arm[2], hand = pose.hands[i], w = during(now.at, 0.02, 0.16);
  hand.at.lerp(new V(s * 0.42, 0.12, 0.62).multiplyScalar(long).add(m.shoulders[i]).sub(m.hips), w);
}

export const MENDS: Readonly<Partial<Record<MotionName, Mend>>> = {
  // A finger at his lips, upright, the others shut; the paw that presses it all down is clear of it, over the floor.
  hush: (pose, m, now) => {
    const w = during(now.at, 0.36, 0.48, 0.7, 0.9), far = farOf(now.face), other = pose.hands[far];
    toFace(pose, m, nearOf(now.face), w, [0, -1.05, 0.55], [-0.2, 1, 0.1], [-0.75, 0, -0.6], [1.1, 0, 1.45, 1.45, 1.45]);
    other.at.lerp(new V(side(far) * (m.trunk.wide + 0.06 * m.tall), m.shoulders[far].y - m.hips.y - 0.5 * (m.arm[0] + m.arm[1]), m.trunk.front + 0.05 * m.tall), w);
    other.palm.lerp(new V(0, -1, 0.1), w).normalize();
    other.along.lerp(new V(side(far) * 0.35, 0.05, 1).normalize(), w).normalize();
    other.own = max(other.own, w);
    other.bent *= 1 - w;
  },
  // The cloth across his own brow, from the far side to the near.
  wipes: (pose, m, now) => toFace(pose, m, farOf(now.face), during(now.at, 0.02, 0.15), [1.1 * smooth((now.at - 0.16) / 0.3) - 0.3, (m.eyes.y - m.mouth.y) / m.arm[2] + 1.15, 0.6], [-0.85, 0.35, 0.1], [0, 0.1, -1]),
  // His arm lies on the cage's top rail, which is as high as it was.
  leans: (pose, m, now) => { toRoom(pose, m, 1, during(now.at, 0.02, 0.15), now); pose.elbows[1].set(0.9, -0.2, -0.4); },
  // What he sets down stands on the floor, and what he leans on is a door.
  bars: (pose, m, now) => { for (const i of [0, 1] as const) toRoom(pose, m, i, during(now.at, 0.43, 0.5, 0.72, 0.9), now, false); },
  // Only while the door is under them: held on to it as he turned home, his arm went through his own chest (2026-12-24).
  slam: (pose, m, now) => { for (const i of [0, 1] as const) toRoom(pose, m, i, 0.6 * during(now.at, 0.43, 0.5, 0.54, 0.62), now, false); },
  falls,
  sits: locked,
  dozes,
  thumb,
};
