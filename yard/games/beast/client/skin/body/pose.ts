// Where the Beast's body stands and has his hands, worked out of his own drawn figure as his acts pose it (hero.ts): that
// one is posed as ever, unseen, and the body that comes out of a file goes by this (bones.ts, one.ts). 2026-12-24.
//
// Both are of one build: as wide as high, long arms, short legs, a head without a neck. But the drawn one's head is as
// large as his trunk, and his belly is a ball. So a place is taken over by what it lies at (`placed`): what is at his mouth
// is at the other's mouth, what is before his belly before the other's, and an arm that is stretched is stretched.
//
// Lengths are the drawn one's heights (the stage's own unit), y is up from the ground, z to the one who plays, and side -1 is
// the picture's left.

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
  /** Its mouth, the tip of its nose and the middle between its eyes, from its neck. */
  readonly mouth: THREE.Vector3;
  readonly nose: THREE.Vector3;
  readonly eyes: THREE.Vector3;
  /** Half how wide its trunk is, and how far that stands out before and behind its hips. */
  readonly trunk: { readonly wide: number; readonly front: number; readonly back: number };
  /** Half how wide its head is, and how high over its neck its hair ends. */
  readonly head: { readonly wide: number; readonly high: number };
  /** How many fingers it has beside its thumb; 0 for a hand that stays as it is painted. */
  readonly fingers: number;
};

/** What the acts hand on that no joint of the drawn one says (hero.ts): numbers that go over from pose to pose as his joints do. */
export type Marks = {
  /** How far he only stands there, 0 in an act to 1; how deep in his knees, below 0 on his toes; how wide he stands. */
  readonly stands: THREE.Group;
  /** How far his fingers are shut, how far his mouth is open, how wide his eyes are, 1 as they are. */
  readonly face: THREE.Group;
  /** How far each hand is where the drawn one has it, of 1, while he only stands there; and how far the first lies flat on the lens. */
  readonly hands: THREE.Group;
  /** How afraid he is while he only stands there, and how far he says no, each 0 to 1. */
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
  /** Where the act has him, in his heights: across, off the ground, before or behind, how far squashed, and turned over in the picture and to us. */
  readonly spot: { readonly x: number; readonly up: number; readonly z: number; readonly squash: number; readonly roll: number; readonly pitch: number };
  /** The motion he plays and how far through it he is, 0 to 1. */
  readonly plays: { readonly motion: MotionName; readonly at: number } | null;
  /** What each of his hands has hold of, the left one first. */
  readonly holds: readonly [PropName | null, PropName | null];
  /** How far it has, 0 to 1. */
  readonly grips: number;
  /** How far each is behind his back with it, 0 to 1 (hero.ts `TAKES`), the left one first; absent: neither. */
  readonly behind?: readonly [number, number];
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
  /** How far his head is up out of his shoulders, below 0 down between them. */
  nape: number;
  /** How far his shoulders are up, and which way each elbow stands out; nought: where it does by itself. */
  shrug: [number, number];
  readonly elbows: readonly [THREE.Vector3, THREE.Vector3];
  readonly hands: readonly [Hand, Hand];
  /** His ankles, and which way each knee bends. */
  readonly feet: readonly [Stood, Stood];
  readonly knees: readonly [THREE.Vector3, THREE.Vector3];
  /** Where all of him stands. */
  readonly spot: { x: number; up: number; z: number; squash: number; roll: number; pitch: number };
  jaw: number;
  eyes: number;
};
const stood = (): Stood => ({ at: new V(), turn: new Q() });
const hand = (): Hand => ({ at: new V(), along: new V(0, -1, 0), palm: new V(0, 0, 1), own: 0, bent: 0, shut: [0, 0, 0, 0, 0], large: 1 });
export const poseOf = (): Pose => ({ hips: stood(), chest: new Q(), head: new Q(), nape: 0, shrug: [0, 0], elbows: [new V(), new V()], hands: [hand(), hand()], feet: [stood(), stood()], knees: [new V(), new V()], spot: { x: 0, up: 0, z: 0, squash: 0, roll: 0, pitch: 0 }, jaw: 0, eyes: 1 });

/** The drawn one's arm: shoulder to elbow, elbow to palm (hero.ts), and how long that is stretched. */
const DRAWN_ARM = { upper: [21, -7, 4], fore: [0, 24, 3], long: Math.hypot(21, 7, 4) + Math.hypot(24, 3), shoulder: [23, 9, 1] } as const;
/** Where his hip is, how low his suit hangs as he stands, and how high his head is over that. */
const DRAWN = { hip: -22, suit: -9, head: 31 } as const;
/** What lies how high on him, from the middle of his suit: the floor, his hips, his shoulders, his mouth, his eyes, the ends of his hair (motions.ts); and how far his belly and his teeth stand out. */
const DRAWN_HIGH = [-40, -13, 9, 22, 37, 54] as const, DRAWN_OUT = { belly: 22, teeth: 28, from: 15 } as const;

/** How high the drawn one's middle is over his feet, in his heights. */
const HALF = 0.5;

/** How much of a lean of the drawn one's is his: his head weighs more than that one's. */
const LEANS = 0.92;
/** How far he goes down in his knees at the most, how far up on his toes, in his own legs' length, and how far his seat goes back as he leans. */
const SINKS = 0.5, RISES = 0.09, BACK = 0.3;
/** How much of the drawn one's squash is his: he has knees for the rest. */
const SQUASH = 0.45;
/** How far a leg swings of what the drawn one's does, and how much of a foot's height off the ground. */
const SWINGS = 0.8, LIFTS = 1.1;
/** How much further apart his feet stand than his hips are, and that at the widest, as shares. */
const STANCE = 1.06, WIDER = 0.55;
/** How far his toes point out. */
const TOES = 0.24;
/** How much of the drawn one's turn to the foes is left as he only stands there: he knows where his camera is. */
const TO_US = 0.45;
/** A straight limb has no knee: it is never stretched further than so much of itself. */
const STRETCH = 0.985;

/**
 * His hands as he only stands there: the one at his back open to whoever watches, as one who shows something, the other
 * hanging heavy beside his belly. Its pads look at us: held flat with its fingers to us it was a brown lump (2026-12-24). From his shoulder, in his arm's length: out to its side, up, to the front.
 */
const AT_REST = [
  { at: [0.5, -0.42, 0.55], along: [-0.8, 0.45, 0.4], palm: [0.2, 0.5, 0.85], own: 1, shut: [0, 0.05, 0.1, 0.15, 0.2] },
  { at: [0.3, -0.84, 0.2], along: [0.06, -0.97, 0.22], palm: [-0.85, -0.1, -0.5], own: 0.6, shut: [0.25, 0.4, 0.45, 0.5, 0.55] },
] as const;

/** The same as he is afraid (hero.ts `cowers`): both his fists under his chin, the one at his mouth, his elbows held in. From his mouth, in his heights. */
const AFRAID = [[-0.07, -0.065, 0.08], [0.085, -0.115, 0.06]] as const;
/** The same as he says no (hero.ts `refuses`): both empty palms to whoever pressed, beside his shoulders. From his shoulder, in his arm's length. */
const REFUSES = { at: [0.34, -0.06, 0.5], along: [0.62, 0.78, 0.05], palm: [-0.1, 0.05, 1] } as const;

/** What is no thing in his hand but his own hand as the drawn one makes it: his own fingers do it, the thumb's first; which way they and his palm look (across to his own side, up, to us). */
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

/** A value taken over from one row of places to another, by what lies either side of it. */
function across(v: number, from: readonly number[], to: readonly number[], past: number): number {
  const last = from.length - 1;
  if (v <= from[0]!) return to[0]! + (v - from[0]!) * past;
  if (v >= from[last]!) return to[last]! + (v - from[last]!) * past;
  const k = from.findIndex((f) => v < f), a0 = from[k - 1]!, b0 = to[k - 1]!;
  return b0 + ((v - a0) / (from[k]! - a0)) * (to[k]! - b0);
}

type Heights = readonly number[];
const heights = new WeakMap<Measure, Heights>();
/** How high over his hips the same six lie on a body: each at the least a little over the one before. */
function heightsOf(m: Measure): Heights {
  const had = heights.get(m);
  if (had !== undefined) return had;
  const neck = m.neck.y - m.hips.y, all = [-m.hips.y, 0, (m.shoulders[0].y + m.shoulders[1].y) / 2 - m.hips.y, neck + m.mouth.y, neck + m.eyes.y, neck + m.head.high];
  for (let k = 1; k < all.length; k++) all[k] = max(all[k]!, all[k - 1]! + 0.02 * m.tall);
  heights.set(m, all);
  return all;
}

/** Where a palm the drawn one has at `at` (from the middle of his suit) is on a body, from its hips, both in their chest's own ways. */
function placed(at: THREE.Vector3, m: Measure, i: Side, into: THREE.Vector3): THREE.Vector3 {
  const side = sideOf(i), long = m.arm[0] + m.arm[1] + m.arm[2], of = long / DRAWN_ARM.long, shoulder = m.shoulders[i];
  const out = across(abs(at.x), [0, DRAWN_ARM.shoulder[0]], [0, abs(shoulder.x - m.hips.x)], of);
  const high = across(at.y, DRAWN_HIGH, heightsOf(m), of);
  const face = smooth((at.y - DRAWN_OUT.from) / 7), before = mix(DRAWN_OUT.belly, DRAWN_OUT.teeth, face), his = mix(m.trunk.front, m.neck.z - m.hips.z + m.mouth.z, face);
  const to = at.z <= 0 ? at.z * of : at.z < before ? (at.z * his) / before : his + (at.z - before) * of;
  into.set((at.x < 0 ? -1 : 1) * out, high, to);
  // How far the arm is stretched is what one sees of it: the nearer to all of its length, the more it goes by that alone.
  a.copy(at).sub(b.set(side * DRAWN_ARM.shoulder[0], DRAWN_ARM.shoulder[1], DRAWN_ARM.shoulder[2]));
  const reaches = min(1, a.length() / DRAWN_ARM.long), stretched = smooth((reaches - 0.72) / 0.28);
  return into.lerp(a.normalize().multiplyScalar(reaches * long).add(b.copy(shoulder).sub(m.hips)), stretched);
}

/** Works out how a body of `m` stands that does what the drawn one does, into `out`. */
export function posed(him: Drawn, { unit, across: middle }: Built, m: Measure, out: Pose): Pose {
  const { body, suit, head, arms, legs, marks: { stands, face, hands: ruled, fear } } = him, afraid = fear.position.x, no = fear.position.y;
  const tall = m.tall, rest = stands.position.x, crouch = stands.position.y, wide = stands.position.z, low = max(0, crouch), toes = max(0, -crouch);

  // ---- all of him, and his trunk: turned to us as he stands, to the foes as he acts
  const was = yawOf(body.quaternion), yaw = was * mix(1, TO_US, rest);
  yaws.setFromAxisAngle(UP, yaw);
  back.setFromAxisAngle(UP, -was);
  // How his body and his suit lean, seen from the way he is turned.
  const leans = back.clone().multiply(body.quaternion).multiply(suit.quaternion);
  out.chest.copy(yaws).multiply(q.identity().slerp(leans, LEANS));
  out.hips.turn.copy(yaws).multiply(q.identity().slerp(leans, 0.4));
  // Where the drawn one looks, he looks; what he is turned less, his head is as well.
  out.head.copy(yaws).multiply(leans).multiply(head.quaternion);
  out.nape = (head.position.y - DRAWN.head + 3 * low) * unit * 0.7;

  // ---- his feet, on the ground
  const breath = (suit.position.y - DRAWN.suit + 9 * low - 4 * toes) * unit;
  out.hips.at.set(0, m.hips.y - SINKS * m.leg * min(1.2, low) + RISES * m.leg * min(1, toes) + 0.4 * breath, 0);
  c.copy(m.neck).sub(m.hips);
  a.copy(c).applyQuaternion(out.chest).sub(c);
  out.hips.at.x -= BACK * a.x;
  out.hips.at.z -= BACK * a.z;
  const apart = (abs(m.thighs[0].x - m.hips.x) + abs(m.thighs[1].x - m.hips.x)) / 2;
  for (const i of BOTH) {
    const side = sideOf(i), leg = legs[i]!, foot = out.feet[i];
    const swung = -euler.setFromQuaternion(leg.quaternion, "XYZ").x, lift = max(0, leg.position.y - DRAWN.hip) * unit * LIFTS;
    const ahead = m.leg * sin(SWINGS * swung), off = lift + m.leg * 0.12 * max(0, abs(swung) - 1);
    // A foot behind him that stands is on its ball; one in the air hangs from its ankle.
    const heel = max(0, -ahead / m.leg - 0.2) * 1.1 * (1 - smooth(off / (0.05 * tall))) + 0.35 * min(1, toes);
    const hangs = heel + 0.6 * smooth(off / (0.14 * tall)) - 0.18 * smooth(ahead / (0.3 * m.leg)) * (1 - smooth(off / (0.03 * tall)));
    foot.at.set(side * apart * (STANCE + WIDER * wide + 0.12 * low), 0, ahead + 0.02 * tall * -side * rest).applyQuaternion(yaws);
    foot.at.y = m.ankle + off + sin(max(0, heel)) * m.ankle * 1.2;
    foot.turn.copy(yaws).multiply(q.setFromEuler(euler.set(hangs, side * TOES, 0, "YXZ")));
    out.knees[i].set(side * (0.32 + 0.5 * low), 0, 1).applyQuaternion(yaws);
  }
  settles(out, m);

  // ---- his hands
  const long = m.arm[0] + m.arm[1] + m.arm[2];
  for (const i of BOTH) {
    const side = sideOf(i), { arm, elbow, palm } = arms[i]!, hand = out.hands[i], own = AT_REST[i], shoulder = m.shoulders[i];
    out.shrug[i] = (arm.position.y - DRAWN_ARM.shoulder[1]) * unit * 0.7;
    // The drawn one's palm, in his suit; as he only stands there his hands are his own, and at his mouth as he is afraid.
    way.fromArray(DRAWN_ARM.fore).applyQuaternion(elbow.quaternion).add(b.set(side * DRAWN_ARM.upper[0], DRAWN_ARM.upper[1], DRAWN_ARM.upper[2])).applyQuaternion(arm.quaternion).add(arm.position);
    const his = max(1 - rest, i === 0 ? ruled.position.x : ruled.position.y);
    placed(way, m, i, hand.at);
    c.set(side * own.at[0], own.at[1], own.at[2]).multiplyScalar(long).add(shoulder).sub(m.hips);
    c.y += 0.006 * tall * sin(him.time * 2 + i * 1.4);
    c.lerp(way.fromArray(AFRAID[i]).multiplyScalar(tall).add(m.neck).add(m.mouth).sub(m.hips), afraid);
    hand.at.lerp(c, 1 - his);
    // Not before his arm is down again: a hand told to point down on a forearm that points up turns over in one picture.
    hand.own = own.own * smooth((0.45 - his) / 0.45) * (1 - afraid);
    hand.along.fromArray(own.along).normalize();
    hand.palm.fromArray(own.palm).normalize();
    hand.large = 1;
    // A paw with nothing in it is a claw and no fist: what it holds shuts it (`signs`).
    const curl = face.position.x, open = curl > 1.05 ? min(1.35, curl * 0.95) : max(0, curl * 0.5);
    for (let k = 0; k < 5; k++) hand.shut[k] = mix(mix(own.shut[k]!, 0.95, afraid), open * (k === 0 ? 0.7 : 1), his);
    hand.bent = his * max(-1.2, min(0.5, 0.3 * curl));
    // A hand the picture itself turns on its arm (staged.ts `palms`) is bent so.
    const turned = euler.setFromQuaternion(palm.quaternion, "XYZ").x;
    if (turned < -0.5) hand.bent = mix(hand.bent, max(-1.35, turned), his);
    out.elbows[i].set(0, 0, 0);
    if (no > 0) {
      hand.at.lerp(c.set(side * REFUSES.at[0], REFUSES.at[1], REFUSES.at[2]).multiplyScalar(long).add(shoulder).sub(m.hips), no);
      hand.along.lerp(c.set(side * REFUSES.along[0], REFUSES.along[1], REFUSES.along[2]).normalize(), no).normalize();
      hand.palm.lerp(c.set(side * REFUSES.palm[0], REFUSES.palm[1], REFUSES.palm[2]).normalize(), no).normalize();
      hand.own = mix(hand.own, 1, no);
      hand.bent *= 1 - no;
      for (let k = 0; k < 5; k++) hand.shut[k] = mix(hand.shut[k]!, 0.08, no);
    }
    signs(hand, him.holds[i], side, him.grips);
  }
  Object.assign(out.spot, { x: middle + him.spot.x, up: him.spot.up, z: him.spot.z, squash: SQUASH * him.spot.squash, roll: him.spot.roll, pitch: him.spot.pitch });
  out.jaw = face.position.y;
  out.eyes = face.position.z;
  // What a motion does badly on him is put right here, by its name, while his hands are still reckoned from his hips, in his chest's own ways.
  const mend = him.plays === null ? undefined : MENDS[him.plays.motion];
  if (mend !== undefined) mend(out, m, { at: him.plays!.at, face: him.face, time: him.time, drawn: [inRoom(him, 0, unit), inRoom(him, 1, unit)] });
  for (const i of BOTH) flat(out, m, i, ruled.position.z);
  for (const i of BOTH) {
    const { at, along, palm } = out.hands[i], away = him.behind?.[i] ?? 0;
    clears(at, m);
    if (away > 0) reachesBack(out, m, i, away);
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

/** Has a hand go behind him, `w` of the way: round his side and never through him, to where all of him is before what it holds, whichever way he is turned. */
function reachesBack(out: Pose, m: Measure, i: Side, w: number): void {
  const hand = out.hands[i], { at } = hand, side = sideOf(i), paw = PAW * m.tall, high = 0.45 * (m.neck.y - m.hips.y);
  back.copy(out.chest).invert();
  // Behind him in the picture, by whichever of his sides is turned from us; and beside him on the way there.
  const there = new V(side * 0.35 * m.trunk.wide, high, -(max(m.trunk.back, 0.8 * m.trunk.wide) + 1.4 * paw)).applyQuaternion(back);
  const by = new V(side * (m.trunk.wide + 2.6 * paw), 0.8 * high, -0.5 * paw).applyQuaternion(back);
  const k = 1 - w;
  at.multiplyScalar(k * k).addScaledVector(by, 2 * k * w).addScaledVector(there, w * w);
  // It goes on as his arm does, and shut round what it has.
  hand.own *= k;
  hand.bent *= k;
  for (let n = 0; n < 5; n++) hand.shut[n] = max(hand.shut[n]!, w * (n === 0 ? 0.8 : 1.05));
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
  hand.at.lerp(a.copy(m.shoulders[0]).sub(m.hips).add(b.set(-0.12, 0.16, 0.6).multiplyScalar(m.arm[0] + m.arm[1] + m.arm[2])), w);
  hand.large = mix(1, 1.3 + 0.2 * max(0, much - 1), w);
  for (let k = 0; k < 5; k++) hand.shut[k] = mix(hand.shut[k]!, 0, w);
}

/** How thick his hand is about its middle, in his heights: it lies on his belly and not in it. */
const PAW = 0.055;
/** Brings a hand out of his trunk and his head to the front of it. */
function clears(at: THREE.Vector3, m: Measure): void {
  const paw = PAW * m.tall, neck = m.neck.y - m.hips.y, high = (at.y + 0.3 * m.leg) / (neck + 0.3 * m.leg), up = smooth(high / 0.12) * (1 - smooth((high - 0.9) / 0.14));
  if (up > 0) {
    const wide = m.trunk.wide + paw, thick = m.trunk.front + paw, inside = 1 - min(1, (at.x / wide) ** 2 + (min(0, at.z) / (m.trunk.back + paw)) ** 2);
    if (inside > 0) at.z = max(at.z, mix(at.z, sqrt(inside) * thick, up));
  }
  // Nor through his face: a hand at his mouth lies before it.
  const from = at.y - neck, head = smooth(from / (0.02 * m.tall)) * (1 - smooth((from - m.head.high) / (0.04 * m.tall)));
  if (head === 0) return;
  const wide = m.head.wide + paw, inside = 1 - (at.x / wide) ** 2, thick = (m.neck.z - m.hips.z + m.nose.z + 0.6 * paw) * sqrt(max(0, inside));
  if (inside > 0 && at.z > -0.2 * m.head.wide) at.z = max(at.z, mix(at.z, thick, head));
}

/** How far his hips come down at the most for a foot he sets far from him, in his heights: on such short legs a running step would have him bob like a cork. The rest of the way the foot comes to him, off the ground. */
const BOBS = 0.035;
/** His hips are no higher than both his legs reach the ground from. */
function settles(out: Pose, m: Measure): void {
  const leg = m.leg * STRETCH, high = out.hips.at.y;
  const hip = (i: Side): THREE.Vector3 => a.copy(m.thighs[i]).sub(m.hips).applyQuaternion(out.hips.turn).add(out.hips.at);
  for (const i of BOTH) {
    const foot = out.feet[i].at, from = hip(i), flat = hypot(foot.x - from.x, foot.z - from.z);
    out.hips.at.y = max(high - BOBS * m.tall, min(out.hips.at.y, out.hips.at.y + foot.y - from.y + sqrt(max(0.05 * leg * leg, leg * leg - flat * flat))));
  }
  for (const i of BOTH) {
    const foot = out.feet[i].at, from = hip(i), far = foot.distanceTo(from);
    if (far > leg) foot.sub(from).multiplyScalar(leg / far).add(from);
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
  pose.nape = mix(pose.nape, to.nape, w);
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
  for (const key of ["x", "up", "z", "squash", "roll", "pitch"] as const) pose.spot[key] = mix(pose.spot[key], to.spot[key], w);
  pose.jaw = mix(pose.jaw, to.jaw, w);
  pose.eyes = mix(pose.eyes, to.eyes, w);
}
