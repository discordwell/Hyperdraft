// Where a man stands and has his hands, worked out of the Beast's own drawn figure as his acts pose it (hero.ts): that one
// is posed as ever, unseen, and the bodies that come out of paintings go by this (bones.ts, two.ts). 2026-12-24.
//
// The drawn one is short and thick: his shoulders are at half his height, his hips at a quarter, his head is as large as his
// trunk and stands out before it. A tall slim man whose bones went where those joints are would have his hands at his knees.
// So nothing is copied but what a joint means: how far an arm is stretched and where to, of its own length; how a trunk
// leans; how deep he is in his knees, whose feet stay on the ground; where he looks.
//
// Lengths are the drawn one's heights (the stage's own unit), y is up from the ground, z to the one who plays, and side -1 is
// the picture's left. One pose is worked out for both bodies, on the measures of one of them, so their hands meet.

import * as THREE from "three";
import { smooth } from "../../../../../packages/shell/src/cinema/figure/limbs.ts";
import type { MotionName } from "../motions.ts";
import type { PropName } from "../props.ts";
import { MENDS } from "./mends.ts";

const { abs, max, min, sin, sqrt, hypot } = Math;
const V = THREE.Vector3, Q = THREE.Quaternion;
export type Side = 0 | 1;
/** -1 for the side at the picture's left, 1 for the other. */
export const sideOf = (i: Side): -1 | 1 => (i === 0 ? -1 : 1);
const BOTH: readonly Side[] = [0, 1];

/** What a body measures: its joints as its file has them, standing with its front to the one who plays. */
export type Measure = {
  readonly tall: number;
  readonly hips: THREE.Vector3;
  readonly neck: THREE.Vector3;
  readonly shoulders: readonly [THREE.Vector3, THREE.Vector3];
  /** Its shoulder to its elbow, that to its wrist, and that to the middle of its palm. */
  readonly arm: readonly [upper: number, fore: number, palm: number];
  readonly thighs: readonly [THREE.Vector3, THREE.Vector3];
  /** Hip to ankle, and how high the ankle is off the ground. */
  readonly leg: number;
  readonly ankle: number;
  /** Its mouth and the tip of its nose, from its neck. */
  readonly mouth: THREE.Vector3;
  readonly nose: THREE.Vector3;
};

/** What the acts hand on that no joint of the drawn one says (hero.ts): numbers that go over from pose to pose as his joints do. */
export type Marks = {
  /** How far he only stands there, 0 in an act to 1; how deep in his knees, below 0 on his toes; how wide he stands. */
  readonly stands: THREE.Group;
  /** How far his fingers are shut, how far his mouth is open, how wide his eyes are, 1 as they are. */
  readonly face: THREE.Group;
  /** How far each hand is where the drawn one has it, of 1, while he only stands there; and how far the first lies flat on the lens. */
  readonly hands: THREE.Group;
  /** How afraid he is while he only stands there, 0 to 1. */
  readonly fear: THREE.Group;
};
export const marks = (): Marks => ({ stands: new THREE.Group(), face: new THREE.Group(), hands: new THREE.Group(), fear: new THREE.Group() });

/** The drawn one, as he is posed now. */
export type Drawn = {
  readonly body: THREE.Object3D;
  readonly suit: THREE.Object3D;
  readonly head: THREE.Object3D;
  readonly arms: readonly { readonly arm: THREE.Object3D; readonly elbow: THREE.Object3D; readonly palm: THREE.Object3D }[];
  readonly legs: readonly THREE.Object3D[];
  readonly marks: Marks;
  /** Where the act has him, in his heights: across, off the ground, before or behind, and turned over in the picture and to us. */
  readonly spot: { readonly x: number; readonly up: number; readonly z: number; readonly roll: number; readonly pitch: number };
  /** The motion he plays and how far through it he is, 0 to 1. */
  readonly plays: { readonly motion: MotionName; readonly at: number } | null;
  /** What each of his hands has hold of, the left one first. */
  readonly holds: readonly [PropName | null, PropName | null];
  /** How far it has, 0 to 1. */
  readonly grips: number;
  /** Which way he faces in his act: 1 to the right. */
  readonly face: 1 | -1;
  /** The stage's clock, seconds: he breathes by it where he only sits. */
  readonly time: number;
};

/** What the unit of the drawn one is worth in his heights, and how far across he is built. */
export type Built = { readonly unit: number; readonly across: number };

export type Stood = { readonly at: THREE.Vector3; readonly turn: THREE.Quaternion };
export type Hand = {
  /** The middle of its palm. */
  readonly at: THREE.Vector3;
  /** Which way its fingers and its palm look, by itself (`own` 0: they go as its forearm does). */
  readonly along: THREE.Vector3;
  readonly palm: THREE.Vector3;
  own: number;
  /** How far its hand is bent to its palm's side at the wrist, radians. */
  bent: number;
  /** How far each finger is shut, 0 to 1.5: the thumb first, the little one last. */
  readonly shut: [number, number, number, number, number];
  /** How large it is drawn, 1 as it is. */
  large: number;
};
export type Pose = {
  readonly hips: Stood;
  readonly chest: THREE.Quaternion;
  readonly head: THREE.Quaternion;
  /** How far his shoulders are up, and which way each elbow stands out; nought: where a man's does by itself. */
  shrug: [number, number];
  readonly elbows: readonly [THREE.Vector3, THREE.Vector3];
  readonly hands: readonly [Hand, Hand];
  /** His ankles, and which way each knee bends. */
  readonly feet: readonly [Stood, Stood];
  readonly knees: readonly [THREE.Vector3, THREE.Vector3];
  /** Where all of him stands. */
  readonly spot: { x: number; up: number; z: number; roll: number; pitch: number };
  jaw: number;
  eyes: number;
};
const stood = (): Stood => ({ at: new V(), turn: new Q() });
const hand = (): Hand => ({ at: new V(), along: new V(0, -1, 0), palm: new V(0, 0, 1), own: 0, bent: 0, shut: [0, 0, 0, 0, 0], large: 1 });
export const poseOf = (): Pose => ({ hips: stood(), chest: new Q(), head: new Q(), shrug: [0, 0], elbows: [new V(), new V()], hands: [hand(), hand()], feet: [stood(), stood()], knees: [new V(), new V()], spot: { x: 0, up: 0, z: 0, roll: 0, pitch: 0 }, jaw: 0, eyes: 1 });

/** The drawn one's arm: shoulder to elbow, elbow to palm (hero.ts), and how long that is stretched. */
const DRAWN_ARM = { upper: [21, -7, 4], fore: [0, 24, 3], long: Math.hypot(21, 7, 4) + Math.hypot(24, 3), shoulder: [23, 9, 1] } as const;
/** Where his hip is, and how low his suit hangs as he stands. */
const DRAWN = { hip: -22, wide: 15, suit: -9 } as const;

/** How high the drawn one's middle is over his feet, in his heights. */
const HALF = 0.5;

/** How much of a lean of the drawn one's is a man's: from so high up it goes as far with less. */
const LEANS = 0.82;
/** How far he goes down in his knees at the most, how far up on his toes, how far his seat goes back as he leans, in his own heights and shares. */
const SINKS = 0.2, RISES = 0.022, BACK = 0.34;
/** How far a leg swings of what the drawn one's does, and how much of a foot's height off the ground. */
const SWINGS = 0.52, LIFTS = 1.25;
/** How far apart his feet stand, half of it, and how much further at the widest. */
const STANCE = 0.068, WIDER = 0.095;
/** How far his toes point out. */
const TOES = 0.2;
/** How much of the drawn one's turn to the foes is left as he only stands there: a host knows where his camera is. */
const TO_US = 0.3;
/** A straight limb has no knee: it is never stretched further than so much of itself. */
const STRETCH = 0.985;

/** His hands as he only stands there: the one at his back open to whoever watches, as a host's, the one at the foes' side hanging, heavy. From his shoulder, in his heights. */
const AT_REST = [
  { at: [-0.1, -0.215, 0.155], along: [-0.5, 0.12, 0.86], palm: [0.1, 0.96, 0.05], own: 1, shut: [0, 0.12, 0.16, 0.22, 0.3] },
  { at: [0.085, -0.375, 0.06], along: [0.1, -0.98, 0.16], palm: [-0.8, -0.1, -0.55], own: 0.7, shut: [0.25, 0.4, 0.45, 0.5, 0.55] },
] as const;

/** The same as he is afraid (hero.ts `cowers`): a fist at his mouth, and that arm held to him by the other. The drawn one's arms are too short to be crossed, and what they do has a man's elbows at his ears. */
const AFRAID = [[0.085, 0.035, 0.115], [-0.13, -0.2, 0.125]] as const;

/** What is no thing in his hand but his own hand as the drawn one makes it: the man's own fingers do it, the thumb's first; which way they and his palm look (across to his own side, up, to us). */
type Sign = { readonly shut: Hand["shut"]; readonly along: readonly [number, number, number]; readonly palm: readonly [number, number, number] };
export const SIGNS: Readonly<Partial<Record<PropName, Sign>>> = {
  thumb_up: { shut: [0, 1.5, 1.5, 1.5, 1.5], along: [0.1, 0.12, 1], palm: [-1, 0, 0.1] },
  finger: { shut: [1.1, 0, 1.5, 1.5, 1.5], along: [1, 0.12, 0.1], palm: [0, -0.2, 1] },
  up_2: { shut: [1.2, 0, 0, 1.5, 1.5], along: [0.1, 1, 0], palm: [0, 0, 1] },
  up_3: { shut: [1.2, 0, 0, 0, 1.5], along: [0.1, 1, 0], palm: [0, 0, 1] },
  up_4: { shut: [1.3, 0, 0, 0, 0], along: [0.1, 1, 0], palm: [0, 0, 1] },
  up_5: { shut: [0, 0, 0, 0, 0], along: [0.1, 1, 0], palm: [0, 0, 1] },
  flat_hand: { shut: [0.2, 0, 0, 0, 0], along: [0.55, 0.05, 0.8], palm: [0, -1, 0] },
};

const a = new V(), b = new V(), c = new V(), way = new V(), q = new Q(), yaws = new Q(), back = new Q(), euler = new THREE.Euler();
const UP = new V(0, 1, 0);

/** Which way he is turned about his upright. */
const yawOf = (turn: THREE.Quaternion): number => euler.setFromQuaternion(turn, "YXZ").y;
const mix = (from: number, to: number, w: number): number => from + (to - from) * w;

/** Works out how a man of `m` stands who does what the drawn one does, into `out`. */
export function posed(him: Drawn, { unit, across }: Built, m: Measure, out: Pose): Pose {
  const { body, suit, head, arms, legs, marks: { stands, face, hands: ruled, fear } } = him, afraid = fear.position.x;
  const tall = m.tall, rest = stands.position.x, crouch = stands.position.y, wide = stands.position.z, low = max(0, crouch), toes = max(0, -crouch);

  // ---- all of him, and his trunk: turned to us as he stands, to the foes as he acts
  const was = yawOf(body.quaternion), yaw = was * mix(1, TO_US, rest);
  yaws.setFromAxisAngle(UP, yaw);
  back.setFromAxisAngle(UP, -was);
  // How his body and his suit lean, seen from the way he is turned.
  const leans = back.clone().multiply(body.quaternion).multiply(suit.quaternion);
  out.chest.copy(yaws).multiply(q.identity().slerp(leans, LEANS));
  out.hips.turn.copy(yaws).multiply(q.identity().slerp(leans, 0.3));
  // Where the drawn one looks, the man looks; what he is turned less, his head is as well.
  out.head.copy(yaws).multiply(leans).multiply(head.quaternion);

  // ---- his feet, on the ground
  const breath = (suit.position.y - DRAWN.suit + 9 * low - 4 * toes) * unit;
  out.hips.at.set(0, m.hips.y - SINKS * tall * min(1.2, low) + RISES * tall * min(1, toes) + 0.4 * breath, 0);
  c.copy(m.neck).sub(m.hips);
  a.copy(c).applyQuaternion(out.chest).sub(c);
  out.hips.at.x -= BACK * a.x;
  out.hips.at.z -= BACK * a.z;
  for (const i of BOTH) {
    const side = sideOf(i), leg = legs[i]!, foot = out.feet[i];
    const swung = -euler.setFromQuaternion(leg.quaternion, "XYZ").x, lift = max(0, leg.position.y - DRAWN.hip) * unit * LIFTS;
    const ahead = m.leg * sin(SWINGS * swung), off = lift + m.leg * 0.1 * max(0, abs(swung) - 1);
    // A foot behind him that stands is on its ball; one in the air hangs from its ankle.
    const heel = max(0, -ahead / m.leg - 0.12) * 1.5 * (1 - smooth(off / (0.05 * tall))) + 0.35 * min(1, toes);
    const hangs = heel + 0.75 * smooth(off / (0.14 * tall)) - 0.18 * smooth(ahead / (0.3 * m.leg)) * (1 - smooth(off / (0.03 * tall)));
    foot.at.set(side * (STANCE + WIDER * wide) * tall, 0, ahead + 0.012 * tall * -side * rest).applyQuaternion(yaws);
    foot.at.y = m.ankle + off + sin(max(0, heel)) * 0.095 * tall;
    foot.turn.copy(yaws).multiply(q.setFromEuler(euler.set(hangs, side * TOES, 0, "YXZ")));
    out.knees[i].set(side * (0.22 + 0.4 * low), 0, 1).applyQuaternion(yaws);
  }
  settles(out, m);

  // ---- his hands: as far from his shoulder as the drawn one's are, of his own arm
  const long = m.arm[0] + m.arm[1] + m.arm[2], of = long / DRAWN_ARM.long;
  for (const i of BOTH) {
    const side = sideOf(i), { arm, elbow, palm } = arms[i]!, hand = out.hands[i], own = AT_REST[i], shoulder = m.shoulders[i];
    out.shrug[i] = (arm.position.y - DRAWN_ARM.shoulder[1]) * unit * 0.6;
    // The drawn one's palm, in his suit.
    a.fromArray(DRAWN_ARM.fore).applyQuaternion(elbow.quaternion).add(b.set(side * DRAWN_ARM.upper[0], DRAWN_ARM.upper[1], DRAWN_ARM.upper[2])).applyQuaternion(arm.quaternion);
    const x = a.x + arm.position.x;
    // His belly stands so far out that nothing hangs beside it; a man's hands come that much nearer.
    a.z -= 9 * smooth((38 - abs(x)) / 24) * smooth((a.z - 4) / 14);
    a.multiplyScalar(of);
    // As he only stands there his hands are a man's own.
    const his = max(1 - rest, i === 0 ? ruled.position.x : ruled.position.y);
    b.fromArray(own.at).lerp(c.fromArray(AFRAID[i]), afraid).multiplyScalar(tall);
    b.y += 0.006 * tall * sin(face.position.y * 9 + i);
    way.copy(b).lerp(a, his);
    hand.at.copy(way);
    // Not before his arm is down again: a hand told to point down on a forearm that points up turns over in one picture.
    hand.own = own.own * smooth((0.45 - his) / 0.45) * (1 - afraid);
    hand.along.fromArray(own.along).normalize();
    hand.palm.fromArray(own.palm).normalize();
    hand.bent = 0;
    hand.large = 1;
    const curl = face.position.x, open = max(0, min(1.35, curl * 0.95));
    for (let k = 0; k < 5; k++) hand.shut[k] = mix(mix(own.shut[k]!, 0.9, afraid), open * (k === 0 ? 0.7 : 1), his);
    hand.bent = his * max(-1.2, min(0.5, 0.3 * curl));
    // A hand the picture itself turns on its arm (staged.ts `palms`) is bent so.
    const turned = euler.setFromQuaternion(palm.quaternion, "XYZ").x;
    if (turned < -0.5) hand.bent = mix(hand.bent, max(-1.35, turned), his);
    out.elbows[i].set(0, 0, 0);
    signs(hand, him.holds[i], side, him.grips);
    // From his shoulder to where all of him stands.
    hand.at.add(b.copy(shoulder).sub(m.hips));
  }
  Object.assign(out.spot, { x: across + him.spot.x, up: him.spot.up, z: him.spot.z, roll: him.spot.roll, pitch: him.spot.pitch });
  out.jaw = face.position.y;
  out.eyes = face.position.z;
  // What a motion made for the short one does badly on a tall one is put right here, by its name, while his hands are still reckoned from his hips, in his chest's own ways.
  const mend = him.plays === null ? undefined : MENDS[him.plays.motion];
  if (mend !== undefined) mend(out, m, { at: him.plays!.at, face: him.face, time: him.time, drawn: [inRoom(him, 0, unit), inRoom(him, 1, unit)] });
  for (const i of BOTH) flat(out, m, i, ruled.position.z);
  for (const i of BOTH) {
    const { at, along, palm } = out.hands[i];
    clears(at, m, i);
    at.applyQuaternion(out.chest).add(out.hips.at);
    along.applyQuaternion(out.chest);
    palm.applyQuaternion(out.chest);
  }
  return out;
}

/** Where the drawn one has a palm in the room: from the ground under him, all his leaning in it. */
function inRoom({ body, suit, arms }: Drawn, i: Side, unit: number): THREE.Vector3 {
  const { arm, elbow } = arms[i]!, side = sideOf(i);
  const at = new V().fromArray(DRAWN_ARM.fore).applyQuaternion(elbow.quaternion).add(new V(side * DRAWN_ARM.upper[0], DRAWN_ARM.upper[1], DRAWN_ARM.upper[2])).applyQuaternion(arm.quaternion).add(arm.position);
  at.applyQuaternion(suit.quaternion).add(suit.position).applyQuaternion(body.quaternion).multiplyScalar(unit);
  at.y += HALF;
  return at;
}

/** What is a sign of his hand's, his own hand makes; round a thing it holds, it is shut. `w`: how far. */
function signs(hand: Hand, holds: PropName | null, side: -1 | 1, w: number): void {
  if (holds === null || w === 0) return;
  const sign = SIGNS[holds];
  hand.bent *= 1 - w;
  for (let k = 0; k < 5; k++) hand.shut[k] = mix(hand.shut[k]!, sign === undefined ? max(hand.shut[k]!, k === 0 ? 0.8 : 1.05) : sign.shut[k]!, w);
  if (sign === undefined) return;
  hand.along.lerp(a.set(side * sign.along[0], sign.along[1], sign.along[2]).normalize(), hand.own > 0 ? w : 1).normalize();
  hand.palm.lerp(a.set(side * sign.palm[0], sign.palm[1], sign.palm[2]).normalize(), hand.own > 0 ? w : 1);
  hand.own = max(hand.own, w);
}

/** The hand he knocks on the lens with lies flat on the glass, before his shoulder. */
function flat(out: Pose, m: Measure, i: Side, much: number): void {
  if (i === 1 || much === 0) return;
  const hand = out.hands[i], w = min(1, much);
  back.copy(out.chest).invert();
  hand.own = mix(hand.own, 1, w);
  hand.along.lerp(a.set(-0.12, 1, 0).applyQuaternion(back), w).normalize();
  hand.palm.lerp(a.set(0, 0, 1).applyQuaternion(back), w).normalize();
  hand.at.lerp(a.copy(m.neck).sub(m.hips).add(b.set(-0.17, 0.03, 0.2).multiplyScalar(m.tall)), w);
  hand.large = mix(1, 1.3 + 0.2 * max(0, much - 1), w);
  for (let k = 0; k < 5; k++) hand.shut[k] = mix(hand.shut[k]!, 0, w);
}

/** Half how wide and how thick a man's trunk is where a hand may not go, his hand's own thickness with it. */
const TRUNK = { wide: 0.108, thick: 0.098 } as const;
/** Brings a hand out of his trunk and his head to the front of it. */
function clears(at: THREE.Vector3, m: Measure, i: Side): void {
  const neck = m.neck.y - m.hips.y, high = at.y / m.tall, up = smooth((high + 0.04) / 0.06) * (1 - smooth((at.y - neck) / (0.05 * m.tall)));
  if (up > 0) {
    const [w, t] = [TRUNK.wide * m.tall, TRUNK.thick * m.tall], inside = 1 - min(1, (at.x / w) ** 2 + (min(0, at.z) / t) ** 2);
    if (inside > 0) at.z = max(at.z, mix(at.z, sqrt(inside) * t, up));
  }
  // Nor through his face: a hand at his mouth lies before it.
  const from = at.y - neck, head = smooth(from / (0.02 * m.tall)) * (1 - smooth((from - 0.17 * m.tall) / (0.04 * m.tall)));
  if (head > 0 && abs(at.x) < 0.075 * m.tall && at.z < m.mouth.z + 0.035 * m.tall) at.z = mix(at.z, m.mouth.z + 0.035 * m.tall, head * (1 - smooth((abs(at.x) - 0.05 * m.tall) / (0.025 * m.tall))));
  void i;
}

/** His hips are no higher than both his legs reach the ground from. */
export function settles(out: Pose, m: Measure): void {
  for (const i of BOTH) {
    a.copy(m.thighs[i]).sub(m.hips).applyQuaternion(out.hips.turn);
    const foot = out.feet[i].at, flat = hypot(foot.x - out.hips.at.x - a.x, foot.z - out.hips.at.z - a.z), leg = m.leg * STRETCH;
    out.hips.at.y = min(out.hips.at.y, foot.y - a.y + sqrt(max(0.05 * leg * leg, leg * leg - flat * flat)));
  }
}

/** The same pose, kept. */
export function copied(pose: Pose): Pose {
  const it = poseOf();
  toward(it, pose, 1);
  return it;
}
/** Takes a pose part of the way to another. */
export function toward(pose: Pose, to: Pose, w: number): void {
  const goes = (from: Stood, there: Stood): void => { from.at.lerp(there.at, w); from.turn.slerp(there.turn, w); };
  goes(pose.hips, to.hips);
  pose.chest.slerp(to.chest, w);
  pose.head.slerp(to.head, w);
  for (const i of BOTH) {
    pose.shrug[i] = mix(pose.shrug[i], to.shrug[i], w);
    pose.elbows[i].lerp(to.elbows[i], w);
    goes(pose.feet[i], to.feet[i]);
    pose.knees[i].lerp(to.knees[i], w);
    const hand = pose.hands[i], there = to.hands[i];
    for (const key of ["at", "along", "palm"] as const) hand[key].lerp(there[key], w);
    for (const key of ["own", "bent", "large"] as const) hand[key] = mix(hand[key], there[key], w);
    for (let k = 0; k < 5; k++) hand.shut[k] = mix(hand.shut[k]!, there.shut[k]!, w);
  }
  for (const key of ["x", "up", "z", "roll", "pitch"] as const) pose.spot[key] = mix(pose.spot[key], to.spot[key], w);
  pose.jaw = mix(pose.jaw, to.jaw, w);
  pose.eyes = mix(pose.eyes, to.eyes, w);
}
