import * as THREE from 'three';
import { shaking } from './fear.ts';
import { saysNo } from './no.ts';
import { walkMs, type Act } from '../../../../packages/shell/src/stage/director.ts';
import type { Sight } from '../../../../packages/shell/src/cinema/sight.ts';
import type { Kit, Motion as Move, Piece } from './kit.ts';
import { chalk, cream, grape, ink, lilac, navy, plum, pool, sides, steel, teal, white } from './kit.ts';
import type { CardAct } from './acts.ts';
import { actNamed, goesTo, stays } from './acts.ts';
import type { Loose, Motion, Spot, Stance } from './motions.ts';
import { MOTIONS, READY } from './motions.ts';
import { BACK, FAR_UP, ROOM, meets, placeFor, type Place, type Room } from './places.ts';
import { HEAD_WORN, LETTERED, PAIRED, buildProp, type PropName } from './props.ts';
import { LIT_Z, isDark, makeFlies } from './flies.ts';
import { mouthOf } from './saying.ts';
import { SIGNS, marks, type Built, type Drawn } from './body/pose.ts';
import type { Heeds, Man } from './body/man.ts';
import { since, type Place as Spotted } from './body/aims.ts';

/** How far each step takes him as he walks, in his own heights. */
const STEPS_FAR = .285;

// The Beast: Codex's figure of beast-v0.5 (LN367) as he stood in cast.ts, with legs that step and hair that swings
// (2026-12-22), and the acts he plays for his cards (acts.ts has the table, motions.ts the motions). At rest he is the
// same figure, joint for joint.
//
// An act is a walk there, a blow on its own frame, and a walk home. The stage says how far through it he is: 0 as it
// begins, 0.5 on the frame the blow's number shows, 1 home again (`Act`). Each frame is worked out from that alone, but
// for where he was standing when it began: an act cut short by the next card goes on from there, and one cut short by
// nothing walks him home.

const { sin, cos, PI, abs, min, max, sign, round } = Math;
const clamp = (v: number, low = 0, high = 1): number => min(high, max(low, v));
const by = (far: number | undefined, place: Place): Place => (far === undefined ? place : { ...place, x: place.x + far });
/** 0 at `from`, 1 at `to`, slow at both ends. */
const over = (from: number, to: number, v: number): number => { const u = clamp((v - from) / (to - from)); return u * u * (3 - 2 * u); };
/** 0 at `from`, 1 at `to`, fast and then slow. */
const out = (from: number, to: number, v: number): number => 1 - (1 - clamp((v - from) / (to - from))) ** 3;
const mix = (a: number, b: number, w: number): number => a + (b - a) * w;

const NUMBERS = ['yaw', 'lean', 'bow', 'twist', 'nod', 'turn', 'tilt', 'jaw', 'eyes', 'crouch', 'up', 'roll', 'pitch', 'curl', 'stepNear', 'stepFar', 'liftNear', 'liftFar', 'wide', 'empty'] as const;
const SPOTS = ['near', 'far', 'held'] as const;
const blend = (a: Stance, b: Stance, w: number): Loose => {
  const s = {} as Loose;
  for (const key of NUMBERS) s[key] = mix(a[key], b[key], w);
  for (const key of SPOTS) s[key] = [mix(a[key][0], b[key][0], w), mix(a[key][1], b[key][1], w), mix(a[key][2], b[key][2], w)];
  return s;
};
const loose = (s: Stance): Loose => blend(s, s, 0);
/** A stance with what he acts on to his left: his near hand is his other one, and every turn goes the other way. */
const mirrored = (s: Loose): Loose => ({
  ...s, yaw: -s.yaw, lean: -s.lean, twist: -s.twist, turn: -s.turn, tilt: -s.tilt, roll: -s.roll,
  near: [-s.far[0], s.far[1], s.far[2]], far: [-s.near[0], s.near[1], s.near[2]],
  stepNear: s.stepFar, stepFar: s.stepNear, liftNear: s.liftFar, liftFar: s.liftNear,
});

/** How he runs: into it, arms pumping, by his step's phase. */
const running = (phase: number, creeps: boolean): Loose => {
  const w = sin(phase), c = cos(phase);
  const s = loose(READY);
  Object.assign(s, creeps
    ? { yaw: 1.05, bow: 0.3, lean: 0.06, nod: -0.16, jaw: 0, eyes: 1.2, crouch: 0.35, curl: 1.1, near: [24, 20 + 5 * w, 34], far: [-24, 20 - 5 * w, 34], stepNear: 0.6 * w, stepFar: -0.6 * w, liftNear: 15 * max(0, c), liftFar: 15 * max(0, -c), up: 0 }
    : { yaw: 1.15, bow: 0.34, lean: -0.05, nod: -0.2, jaw: 0.35, eyes: 1, crouch: 0.05, curl: 0.9, near: [32, -4 - 10 * w, 6 - 30 * w], far: [-32, -4 + 10 * w, 6 + 30 * w], stepNear: 1.05 * w, stepFar: -1.05 * w, liftNear: 13 * max(0, c), liftFar: 13 * max(0, -c), up: 0.07 * abs(w) });
  return s;
};

/** How he walks when nothing hurries him: upright, his weight over each foot in turn, his arms hanging. */
const walking = (phase: number): Loose => {
  const w = sin(phase), c = cos(phase);
  const s = loose(READY);
  Object.assign(s, { yaw: 1.2, bow: .1, lean: .05 * w, nod: .1, tilt: -.04 * w, jaw: .05, eyes: .9, crouch: .06 + .1 * abs(w), curl: .5, near: [31, -24, 6 - 13 * w], far: [-31, -24, 6 + 13 * w], stepNear: .62 * w, stepFar: -.62 * w, liftNear: 7 * max(0, c), liftFar: 7 * max(0, -c) });
  return s;
};

/** How high he may leap with his head still in the picture. */
const HEADROOM = 0.34;

/**
 * After his last blow the stage gives him a walk home (director.ts `act`: what is left of the hit, then `walkMs`), three
 * times his way there where the thing stands far off. He runs it, in about the time he took to get there (ms).
 */
const HIT_LEFT = 220, RUNS_HOME = 360;
function throughOf(act: Act, room: Room): number {
  if (act.at <= .5 || act.to === null || act.blows.of === 0) return clamp(act.at);
  const given = HIT_LEFT + max(200, walkMs(act.to.across, room.wide));
  return clamp(.5 + (act.at - .5) * max(1, given / RUNS_HOME));
}

type Placed = { x: number; up: number; z: number; squash: number; roll: number; pitch: number };
const HOME: Placed = { x: 0, up: 0, z: 0, squash: 0, roll: 0, pitch: 0 };

/** The arm's two lengths and how they lie at rest (his build below): shoulder to elbow, elbow to palm. */
const UPPER = new THREE.Vector3(21, -7, 4), FORE = new THREE.Vector3(0, 24, 3);
/** What he wears was built round the drawn one's head, which is half as large again as his body's: what covers all of his is larger than what sits on it. */
const COVERS: Readonly<Partial<Record<PropName, number>>> = { ghost: 1.6, bed_sheet: 1.5, blanket: 1.5, pumpkin: 1.35, mask: 1.2, nightcap: 1.15, headband: 1.12 };
/** What is all box and has no handle: his own paw, as thick as the drawn one's was flat, would come out through the side of it, so it is held before his palm, by so much of his height; and a door he runs with stays clear of his belly, and so does the string of his popper. */
const BEFORE: Readonly<Partial<Record<PropName, number>>> = { camera: .13, door: .14, popper: .12 };
/**
 * What he holds he takes from behind his back, in its full size and with his paw round it, and it goes back there: when his
 * hand is there for it and when it is out with it, in shares of the act, and the same of what is left after the blow.
 * Regression (seen, 2026-12-24): it grew out of his belly with both his paws at his sides.
 */
export const TAKES = { there: .07, out: .21, back: [.34, .56], empty: .72 } as const;
/** How far he is behind his back with it, and whether it is in his hand. `goes`: whether it goes back there after the blow. */
export function takesAt(t: number, o: number, goes: boolean): { readonly behind: number; readonly has: boolean } {
  if (t < TAKES.there) return { behind: over(0, TAKES.there, t), has: false };
  if (o <= 0 || !goes) return { behind: 1 - over(TAKES.there, TAKES.out, t), has: true };
  const [from, to] = TAKES.back;
  return o < to ? { behind: over(from, to, o), has: true } : { behind: 1 - over(to, TAKES.empty, o), has: false };
}
/** How far what he holds is turned edge on as it comes round his side, radians. */
const EDGE_ON = 1.35;
/** The way of what he wears from behind his back over his head, in the lengths of the drawn one's. */
const OVER_HIS_HEAD = new THREE.Vector3(0, 72, -40), AT_HIS_BACK = new THREE.Vector3(0, -58, -62);
/** How large his hands are against the kit's. */
const HAND = 1.14;
const UPPER_LONG = UPPER.length(), FORE_LONG = FORE.length();

export type Hero = {
  /** As he stands between cards, and as the shell's own blow and a hit lean him. */
  readonly rest: Move;
  /** Plays an act over it, or with none walks him home; how far he is from his place then, across and up. */
  readonly act: (time: number, act: Act | null, room?: Room, shell?: Shell) => readonly [number, number];
  /** Whether he has an act of his own for this one. */
  readonly plays: (act: Act | null) => boolean;
  /** How far the act he plays has his eyes in the lens (motions.ts `lens`), 0 to 1. */
  readonly lens: () => number;
  /**
   * Stands him in a stance no act has, for a card's picture (staged.ts), with what he holds in his hand, until he is next
   * animated. `palms`: how each hand is turned on its arm, the one to the right first, where the stance's `curl` does not do.
   */
  readonly poses: (stance: Stance, held?: Held, palms?: readonly [Spot, Spot]) => void;
  /** Has his body out of the file go where these joints say from here on, and what is drawn of them unseen (body/man.ts). */
  readonly dress: (man: Man, built: Built) => void;
};
/** What the shell does to him besides: how far a blow on him has him out of his stance, 0 to 1. */
export type Shell = { readonly hit: number };
const ALONE: Shell = { hit: 0 };
export type Held = { readonly name: PropName; readonly size?: number; readonly grip?: Motion['grip'] };
/** The shell's question: `goes` for every act of his, for each carries him there and back by itself. */
export const actGoes = (name: string): false | 'goes' => (actNamed(name) === null ? false : 'goes');

/**
 * Builds him on `kit`: `root` holds what flies and what he has let go of, `mover` carries him about, `close` keeps his
 * raised hand in by his head. `finish` closes a piece's shape in his own gloss.
 */
export function buildHero(kit: Pick<Kit, 'body' | 'joint' | 'hand'> & { readonly eyes: (...at: Parameters<Kit['eyes']>) => Piece; readonly root: THREE.Group; readonly mover: THREE.Group; readonly close: boolean; readonly finish: (piece: Piece) => void; /** What he sees now. */ readonly sight: () => Sight; /** What the page tells his face. */ readonly heeds?: () => Heeds | null; /** How afraid he is, 0 to 1. */ readonly fear?: () => number; /** How far his eyes are on what he keeps still, and how far he looks away from it, each 0 to 1. */ readonly gaze?: () => number; readonly away?: () => number }): Hero {
  const { body, joint, hand, root, mover, close } = kit;
  const legs: Piece[] = [], feet: Piece[] = [];
  // What the joints below do not say of a pose, for the body that stands by them (body/pose.ts): it goes from one to the next as they do.
  const says = marks();
  let man: Man | null = null, built: Built = { unit: 1, across: 0 }, shell = ALONE;
  for (const side of sides) {
    const leg = joint(body, 15 * side, -22, 0);
    leg.ball(grape, 0, -12, 0, 11, 13, 11);
    leg.ball(teal, -side, -2, 0, 13, 14, 13);
    leg.ring(pool, 0, -10, 0, 10.5, 1, PI / 2);
    const foot = joint(leg, side, -21, 4);
    foot.ball(plum, 0, 0, 0, 14, 7, 16);
    for (const toe of [-1, 0, 1]) foot.ball(lilac, toe * 6, -2, 13 - toe ** 2 * 2, 3.7, 3, 4);
    legs.push(leg);
    feet.push(foot);
  }
  const suit = joint(body, 0, -9, 0);
  suit.ball(teal, 0, 6, 0, 30, 27, 22);
  suit.ball(0x10938a, 0, 1, 4, 27, 21, 20);
  suit.cord(navy, 1.2, [0, 14, 19], [0, 0, 24], [0, -15, 17]);
  for (let index = 0; index < 4; index++) suit.ball(steel, 0, 6 - index * 5, 24 - .65 * (index - 1) ** 2, 1.25);
  suit.box(cream, -12, 3, 22, 13, 7, 2, .12);
  for (const offset of [-4, -1.5, 1, 3.5]) suit.box(chalk, -12 + offset, 3, 23.3, 1.65, 6, .9, -.18);
  suit.box(chalk, -12, 3, 24, 14, 1.7, 1, .32);
  const head = joint(suit, 0, 31, 5);
  head.name = 'head';
  head.ball(grape, 0, 0, 0, 29, 23, 21);
  // His ruff and his fringe hang on joints of their own, so they swing on when he stops.
  const ruff = joint(head), fringe = joint(head, 0, 10, 12);
  for (let index = 0; index < 25; index++) {
    const angle = index * 2 * PI / 25;
    ruff.tuft(index % 3 ? plum : 0x934387, sin(angle) * 26, cos(angle) * 20, 4, 5.6, 12 + 3 * sin(index * 5), -angle - .46);
  }
  head.ball(plum, 0, 0, 4, 27, 21, 18);
  for (let index = -4; index <= 4; index++) {
    fringe.tuft(index % 2 ? plum : 0x934387, index * 5.1, 6 - .36 * index ** 2, 5 - .32 * index ** 2, 5.3, 15, PI + .44 + .22 * sin(index));
  }
  head.box(chalk, -25, 14, 12, 5, 20, 5, .51);
  head.ball(0xff9ede, -29.5, 22.5, 12, 2.4, 1.3, 2.5, .51);
  const eyes = kit.eyes(head, 6, 21, 7.2, 4.1);
  // His grin is a joint of its own, as his jaw is: afraid, he shuts both, and what is left is a small crooked mouth.
  const grin = joint(head), lips = joint(head, 0, -8, 0);
  grin.ball(ink, 0, -6, 19, 22, 10, 5);
  lips.ball(grape, 0, 0, 17, 15, 7, 5.5);
  lips.cord(lilac, 1.5, [-10, -3.2, 20.4], [-5, .6, 22.2], [0, -.6, 23], [5, 1, 22.2], [10, -3.2, 20.4]);
  const jaw = joint(head, 0, -11, 20);
  jaw.ball(grape, 0, -2, -3, 18, 7, 6);
  jaw.ball(ink, 0, 1, 0, 17, 6, 4);
  jaw.ball(0xb64c80, 0, .4, 4, 8, 2, 1);
  for (let tooth = -3; tooth <= 3; tooth++) {
    grin.box(white, tooth * 5.55, -4 + tooth ** 2 * .46, 24 - tooth ** 2 * .29, 5.35, 6.6, 3.1, tooth * .15);
    jaw.box(cream, tooth * 5, -.3 + tooth ** 2 * .45, 4.6 - tooth ** 2 * .25, 4.8, 4.1, 2.7, tooth * .15);
  }
  const arms = sides.map((side) => {
    const wave = side < 0;
    const arm = joint(suit, side * 23, 9, 1);
    arm.ball(teal, side * 6, -2, 0, 12, 13, 13);
    arm.ball(0x14aaa0, side * 12, -4, 2, 6, 11, 12, -side * .22);
    arm.cord(grape, 8, [side * 11, -4, 2], [side * 18, -7, 2], [side * 22, -7, 4]);
    const elbow = joint(arm, side * 21, -7, 4);
    elbow.ball(plum, 0, 9, 1, 9, 17, 10);
    for (const edge of sides) elbow.tuft(grape, edge * 6, 8, 4, 4, 14, edge * .64 + PI);
    const palm = hand(elbow, [0, 24, 3], HAND, plum, -side, 4, wave);
    return { side, wave, arm, elbow, palm };
  });

  /** Shuts his grin by so much: gone at a half, and his small mouth there from then on. */
  const shuts = (f: number): void => {
    const open = max(.001, 1 - 2 * f), small = max(.001, 2 * f - 1);
    // Shut, they are a point and no longer a line: teeth of no height are two white lines across his face still.
    const wide = open > .001 ? 1 : .001;
    grin.scale.set(wide, open, wide);
    jaw.scale.set(wide, open, wide);
    lips.scale.set(small, small, 1);
  };

  /** As he stands between cards, and as the shell's own blow leans him: the figure's first motions, unchanged; and afraid. */
  const rest: Move = (time, attack, hit) => {
    suit.position.y = -9;
    suit.rotation.set(0, 0, .035 * sin(time * 2) - .29 * attack + .26 * hit);
    head.rotation.set(.12 * attack - .17 * hit, -.17 + .31 * attack, .07 * cos(time * 2.6) + hit * .2);
    head.position.y = 31 + sin(time * 3) - 3 * hit;
    jaw.position.y = -11 - .7 * sin(time * 4) - 5 * attack + 1.5 * hit - 6.5 * mouthOf('him', time);
    ruff.rotation.set(0, 0, 0);
    fringe.rotation.set(0, 0, 0);
    legs.forEach((leg, k) => { leg.position.set(15 * sides[k]!, -22, 0); leg.rotation.set(0, 0, 0); feet[k]!.rotation.set(0, 0, 0); });
    for (const { side, wave, arm, elbow, palm } of arms) {
      arm.rotation.set(0, -side * (wave ? (close ? .75 : 0) * (1 - attack) + 1.21 * attack : .22 + .5 * attack), side * (.07 * sin(time * 2) + hit * .52));
      elbow.rotation.set(.16 + .32 * attack, 0, (wave ? (close ? 0 : .18) : -1.14) + (wave ? -1.77 : -.46) * attack);
      palm.rotation.set(.95 * attack, 0, (wave ? .33 * sin(time * 5) : .27) * (1 - attack));
      arm.position.y = 9;
    }
    says.stands.position.set(1, 0, 0);
    says.face.position.set(.3, .1 + mouthOf('him', time), 1);
    // The hand he waves with is up on the title alone: in a fight he has better to do with it, and only an arm of the drawn one's is so short that nobody minds.
    says.hands.position.set(max(attack, .7 * hit, close ? 0 : 1), max(attack, .7 * hit), 0);
    // Under a quarter of his health (asked for so, 2026-12-23): "his mouth shuts, his shoulders sink, he breathes fast"; and he trembles.
    const f = (kit.fear?.() ?? 0) * (1 - attack);
    const no = saysNo(performance.now()) * (1 - attack);
    shuts(max(f, no));
    eyes.scale.x = 1 + .14 * f;
    if (f === 0) eyes.scale.y = min(1, eyes.scale.y);
    else cowers(f, time);
    look(kit.sight(), time);
    watches(kit.gaze?.() ?? 0, kit.away?.() ?? 0);
    if (no > 0) refuses(no);
    for (const key of ['x', 'y'] as const) says.hands.position[key] = max(says.hands.position[key], no);
    says.fear.position.set(f * (1 - no), no, 0);
    says.face.position.y = mix(says.face.position.y, -1, max(f, no));
    // His body blinks by itself (body/faces.ts).
    says.face.position.z = 1 + .2 * f;
  };
  /** On what stands still while he looks at it: his head goes out to it and is still too (`on`), and turns off it (`off`). */
  function watches(on: number, off: number): void {
    head.rotation.set(mix(head.rotation.x, .04, on), mix(head.rotation.y, .42, on) - .75 * off, mix(head.rotation.z, -.09, on));
    head.position.x = 4 * on;
    head.position.y = mix(head.position.y, 31, on);
    eyes.scale.y *= 1 + .12 * on;
  }
  /** His No by `f` (no.ts): his empty palms out to the lens on both sides of him, his shoulders up and his head on one side. */
  function refuses(f: number): void {
    suit.position.y += 2 * f;
    head.position.y -= 3 * f;
    head.rotation.z += .16 * f;
    for (const { side, arm, elbow, palm } of arms) {
      arm.position.y += 4 * f;
      arm.rotation.y = mix(arm.rotation.y, 0, f);
      arm.rotation.z = mix(arm.rotation.z, side * -.12, f);
      elbow.rotation.set(mix(elbow.rotation.x, .1, f), 0, mix(elbow.rotation.z, side * -.62, f));
      palm.rotation.set(0, 0, mix(palm.rotation.z, side * -.3, f));
    }
  }
  /** Afraid by `f`, over how he stands. */
  function cowers(f: number, time: number): void {
    // Wide, and he blinks twice as often.
    eyes.scale.y = (1 + .2 * f) * (1 - .95 * max(0, sin(time * 3.3)) ** 130);
    const breath = sin(time * 9.5);
    suit.position.y -= f * (3.5 - 1.3 * breath);
    suit.rotation.x += .13 * f;
    head.position.y -= f * (5 + .8 * breath);
    head.rotation.x += .06 * f;
    // He trembles, and the bars with him.
    const shiver = f * shaking();
    suit.rotation.z += .055 * shiver;
    head.rotation.z -= .13 * shiver;
    for (const { side, wave, arm, elbow, palm } of arms) {
      arm.position.y -= f * (5 - 1.6 * breath);
      // His hands come in: the one he waves with to his mouth, the other before his belly.
      arm.rotation.z = mix(arm.rotation.z, side * -.34, f) + side * .09 * shiver;
      arm.rotation.y = mix(arm.rotation.y, -side * (wave ? 1.05 : .95), f);
      elbow.rotation.z = mix(elbow.rotation.z, side * (wave ? .5 : 1.25), f);
      palm.rotation.z = mix(palm.rotation.z, 0, f) + .3 * shiver;
    }
  }
  /**
   * At his own business he watches the door he is there to shut, on the title behind his raised hand. Then straight into the
   * lens with his head and his eyes (cast.ts `eyes`), and the hand he waves with out at what he shows.
   */
  function look({ lens, away, taps, points, x, y }: Sight, time: number): void {
    head.rotation.y -= away * (.3 + .07 * sin(time * .7));
    // The camera looks along the world's own depth, so a head that faces it is turned by nothing in the world.
    if (lens > 0) head.quaternion.slerp(suit.getWorldQuaternion(straight).invert(), lens);
    const { arm, elbow, palm } = arms[0]!;
    palm.scale.set(HAND * (1 - .34 * points), HAND * (1 + .12 * points), HAND);
    const w = max(points * points * (3 - 2 * points), min(1, taps));
    if (w === 0) return;
    says.hands.position.x = max(says.hands.position.x, w);
    says.hands.position.z = taps;
    const was = [arm, elbow, palm].map((j) => j.quaternion.clone());
    if (taps > 0) {
      // Flat against the glass. The stage has no nearer and farther, so a hand there is a larger one, and larger still as it
      // knocks.
      palm.scale.setScalar(HAND * (1 + .5 * min(1, taps) + .22 * max(0, taps - 1)));
      reach(0, [-30, 22, 36], 0);
      palm.quaternion.copy(elbow.getWorldQuaternion(straight).invert());
      [arm, elbow, palm].forEach((j, k) => { j.quaternion.slerp(was[k]!, 1 - w); });
      return;
    }
    // From his shoulder on the straight way there, as long as his arm is; a height of his is about a hundred and fifteen.
    way.set(x * 115 - arm.position.x, y * 115 - arm.position.y, 0).normalize().setZ(.3).normalize().multiplyScalar(UPPER_LONG + FORE_LONG - 2).add(arm.position);
    reach(0, [way.x, way.y, way.z], 0);
    [arm, elbow, palm].forEach((j, k) => { j.quaternion.slerp(was[k]!, 1 - w); });
  }

  const hisOwn = (name: PropName | undefined): boolean => man !== null && name !== undefined && SIGNS[name] !== undefined;

  // ---- what he holds, and what flies ------------------------------------------------------------------------------------
  const holder = new THREE.Group();
  holder.visible = false;
  /** The second of a pair (two pompoms, two maracas), in his other hand. */
  const twin = new THREE.Group();
  twin.visible = false;
  suit.add(holder, twin);
  const props = new Map<PropName, Piece>();
  const flies = makeFlies(root);
  let held: Piece | null = null;
  function take(name: PropName | undefined): void {
    if (held !== null) held.visible = false;
    held = null;
    holder.visible = name !== undefined;
    twin.visible = name !== undefined && PAIRED.has(name);
    twin.clear();
    if (name === undefined) return;
    held = props.get(name) ?? null;
    if (held === null) {
      held = buildProp(name);
      held.traverse((node) => { if (node instanceof THREE.Group) kit.finish(node as Piece); });
      props.set(name, held);
      holder.add(held);
    }
    held.visible = true;
    if (twin.visible) twin.add(held.clone());
  }

  // ---- a stance on his joints -------------------------------------------------------------------------------------------
  const joints: readonly THREE.Group[] = [body, suit, head, jaw, grin, lips, eyes, ruff, fringe, ...legs, ...feet, ...arms.flatMap((a) => [a.arm, a.elbow, a.palm]), says.stands, says.face, says.hands, says.fear];
  type Still = { readonly p: THREE.Vector3; readonly q: THREE.Quaternion; readonly s: THREE.Vector3 }[];
  const still = (): Still => joints.map(() => ({ p: new THREE.Vector3(), q: new THREE.Quaternion(), s: new THREE.Vector3() }));
  const last = still(), from = still(), idle = still();
  const keep = (into: Still): void => joints.forEach((j, k) => { into[k]!.p.copy(j.position); into[k]!.q.copy(j.quaternion); into[k]!.s.copy(j.scale); });
  const toward = (one: Still, w: number): void => { if (w > 0) joints.forEach((j, k) => { j.position.lerp(one[k]!.p, w); j.quaternion.slerp(one[k]!.q, w); j.scale.lerp(one[k]!.s, w); }); };

  const straight = new THREE.Quaternion(), shoulder = new THREE.Vector3(), aim = new THREE.Vector3(), pole = new THREE.Vector3(), elbowAt = new THREE.Vector3(), rest0 = new THREE.Vector3(), way = new THREE.Vector3();
  const back = new THREE.Quaternion(), turned = new THREE.Quaternion(), euler = new THREE.Euler();
  const palms = [new THREE.Vector3(), new THREE.Vector3()];
  /** Puts a palm at a spot by the two bones of its arm, its elbow out and down; one out of reach goes as far as it can. */
  function reach(index: number, spot: Spot, curl: number): void {
    const { side, arm, elbow, palm } = arms[index]!;
    shoulder.copy(arm.position);
    aim.set(...spot).sub(shoulder);
    const long = clamp(aim.length(), 8, UPPER_LONG + FORE_LONG - .6);
    aim.normalize();
    palms[index]!.copy(shoulder).addScaledVector(aim, long);
    pole.set(side, -.75, -.35).addScaledVector(aim, -pole.dot(aim)).normalize();
    const lean = clamp((UPPER_LONG ** 2 + long ** 2 - FORE_LONG ** 2) / (2 * UPPER_LONG * long), -1, 1);
    elbowAt.copy(aim).multiplyScalar(UPPER_LONG * lean).addScaledVector(pole, UPPER_LONG * Math.sqrt(1 - lean ** 2));
    arm.quaternion.setFromUnitVectors(rest0.set(side * UPPER.x, UPPER.y, UPPER.z).normalize(), way.copy(elbowAt).normalize());
    way.copy(aim).multiplyScalar(long).sub(elbowAt).normalize().applyQuaternion(back.copy(arm.quaternion).invert());
    elbow.quaternion.setFromUnitVectors(rest0.copy(FORE).normalize(), way);
    palm.rotation.set(curl, 0, 0);
  }

  let swing = 0;
  function stand(s: Loose, at: Placed): void {
    const low = max(0, s.crouch);
    body.rotation.set(0, s.yaw, 0);
    suit.position.y = -9 - 9 * low + 4 * max(0, -s.crouch);
    suit.rotation.set(s.bow, s.twist, s.lean);
    head.rotation.set(s.nod, s.turn, s.tilt);
    head.position.y = 31 - 3 * low;
    jaw.position.y = -10.5 - 7 * s.jaw;
    eyes.scale.set(1, max(.05, s.eyes), 1);
    shuts(0);
    ruff.rotation.z = swing * .5;
    fringe.rotation.z = swing;
    legs.forEach((leg, k) => {
      const near = k === 1, step = near ? s.stepNear : s.stepFar;
      leg.position.set((15 + 7 * s.wide) * sides[k]!, -22 + (near ? s.liftNear : s.liftFar), 0);
      leg.rotation.set(-step, 0, sides[k]! * .4 * s.wide);
      feet[k]!.rotation.set(step * .55, 0, -sides[k]! * .4 * s.wide);
    });
    reach(1, s.near, s.curl);
    reach(0, s.far, s.curl);
    says.stands.position.set(0, s.crouch, s.wide);
    says.face.position.set(s.curl, s.jaw, s.eyes);
    says.hands.position.set(1, 1, 0);
    says.fear.position.set(0, s.empty, 0);
    at.squash = .13 * s.crouch;
    at.up += s.up;
    at.roll = s.roll;
    at.pitch = s.pitch;
  }
  /** Moves the whole of him, his feet staying on the floor as he squashes. */
  function carry(at: Placed): void {
    mover.position.set(at.x, at.up - at.squash / 2, at.z);
    mover.scale.set(1 + at.squash * .5, 1 - at.squash, 1 + at.squash * .5);
    mover.rotation.set(at.pitch, 0, at.roll);
  }

  // ---- the body that stands by them ----------------------------------------------------------------------------------------
  /** What each hand of his has hold of, and how far it has. */
  type Has = { name: PropName | undefined; grip: Motion['grip']; much: number; /** How far the hand he takes it with is behind him. */ behind?: number };
  /** Where what stands still for his eyes is, more or less: to his right, as high as they are. */
  const AT_IT: Spotted = { across: 1.6, up: .75 };
  const NOTHING_HELD: Has = { name: undefined, grip: 'near', much: 0 };
  function mans(time: number, at: Placed, face: 1 | -1, has: Has, plays: Drawn['plays'], act: Act | null = null, held = false): void {
    if (man === null) return;
    const near = face > 0 ? 1 : 0, name = has.name !== undefined && !HEAD_WORN.has(has.name) && has.much > 0 ? has.name : null;
    const heeds = held || time === 0 ? null : kit.heeds?.() ?? null;
    const away = kit.away?.() ?? 0, sight = kit.sight(), stares = act === null && (kit.gaze?.() ?? 0) > .5;
    const both = name !== null && (has.grip === 'both' || PAIRED.has(name)), one = has.grip === 'far' ? 1 - near : near;
    man.stands({ body, suit, head, arms, legs, marks: says, spot: at, plays, face, holds: [both || one === 0 ? name : null, both || one === 1 ? name : null], grips: has.much, ...(has.behind === undefined || has.behind === 0 ? {} : { behind: behinds(has, near) }), time }, built, { time, hit: shell.hit, no: held ? 0 : saysNo(performance.now()), at: aims(act) ?? (stares ? AT_IT : null), sight: away > 0 ? { ...sight, away: max(sight.away, away) } : sight, stares, held, aim: heeds?.aim ?? null, startled: ago(heeds?.starts?.at, time), start: heeds?.starts?.where ?? null, winks: ago(heeds?.winks, time) });
    // What he holds is held from here on where his own palms are.
    suit.updateWorldMatrix(true, false);
    for (const k of [0, 1] as const) suit.worldToLocal(man.palm(k, palms[k]!));
  }
  /** Which of his hands goes behind him for what he holds, and how far: the one it is in, and of both the near one. */
  const behinds = ({ name, grip, behind = 0 }: Has, near: 0 | 1): readonly [number, number] => {
    if (name === undefined || hisOwn(name)) return [0, 0];
    if (PAIRED.has(name)) return [behind, behind];
    return (grip === 'far' ? 1 - near : near) === 0 ? [behind, 0] : [0, behind];
  };
  /** What of what he acts on he looks at: the middle of a thing's face, or of what he does where he stands. */
  const aims = (act: Act | null): Spotted | null => {
    if (act === null || playing === null) return null;
    const stand = playing.row.stand ?? playing.motion.stand;
    if (act.to !== null && (goesTo(playing.row) || playing.row.motion === 'chase')) return { across: act.to.across, up: act.to.tall * .72 };
    return stand === 'cage' || stand === 'door' ? { across: goal.x, up: .55 } : null;
  };
  /** When something befell him, on the clock he is drawn by. */
  const ago = (at: number | null | undefined, time: number): number | null => {
    const s = since(at ?? null, performance.now());
    return s === null ? null : time - s;
  };
  const dress: Hero['dress'] = (it, as) => {
    [man, built] = [it, as];
    body.traverse((node) => { if (node instanceof THREE.Mesh) node.visible = false; });
    mans(0, { ...HOME }, 1, NOTHING_HELD, null);
  };

  // ---- an act -------------------------------------------------------------------------------------------------------------
  const spot = { ...HOME }, left = { ...HOME };
  let playing: { readonly name: string; readonly began: number; readonly row: CardAct; readonly motion: Motion } | null = null;
  let let_go = false, away = false, before = 0, seen = 0;
  /** Where he struck last, for an act whose next blow is on another thing: he goes from the one to the other. */
  let struck: { readonly landed: number; x: number; at: number } = { landed: 0, x: 0, at: 0 };
  /** Where this act stands him by each it goes to: chosen once, so he holds his place as the room changes round him. */
  const places = new Map<string, Place>();
  const thrown = new THREE.Vector3(), goal = new THREE.Vector3(), mouth = new THREE.Vector3();

  function begin(act: Act): boolean {
    const row = actNamed(act.name);
    if (row === null) return false;
    playing = { name: act.name, began: act.began, row, motion: MOTIONS[row.motion] };
    joints.forEach((_, k) => { from[k]!.p.copy(last[k]!.p); from[k]!.q.copy(last[k]!.q); from[k]!.s.copy(last[k]!.s); });
    Object.assign(left, spot);
    let_go = false;
    suit.add(holder);
    take(row.hand);
    before = spot.x;
    struck = { landed: 0, x: 0, at: 0 };
    places.clear();
    return true;
  }

  function play(act: Act, room: Room, time: number): void {
    const { row, motion } = playing!;
    const t = throughOf(act, room), o = clamp((t - .5) * 2), waits = stays(act.name);
    const chases = row.motion === 'chase', lets = row.lets ?? motion.lets;
    const dark = isDark(row.fly ?? motion.fly), to = act.to?.who ?? '';
    // One that stays as it leaves him keeps the place it began in, whatever becomes of the room behind a page.
    const place = (to === '' && motion.lies !== true ? undefined : places.get(to)) ?? by(motion.by, placeFor(row.stand ?? motion.stand, act, room, row.motion === 'selfie', dark));
    places.set(to, place);
    const far = abs(place.x - left.x), leaps = motion.go === 'leap', creeps = motion.go === 'creep';
    // The way there: a step for a step's room, two to five for more, one bound for a leap.
    const arrive = far < .06 ? .12 : leaps ? .45 : far < .6 ? .3 : .39;
    const gone = far < .06 ? 1 : leaps ? clamp((t - .06) / (arrive - .06)) : over(.04, arrive, t);
    const home = waits ? 0 : abs(place.x) < .06 ? 1 : motion.lies === true ? 0 : over(.34, .94, o);
    // The blow comes down in the last moment before its frame, faster and faster; each blow after the first, the same.
    const snap = lets === 'throws' ? .15 : row.motion === 'stomp' ? .09 : .055;
    const { landed, of, next } = act.blows;
    const again = t === .5 && landed > 0 && landed < of;
    if (landed !== struck.landed) struck = { landed, x: struck.at, at: place.x };
    else struck.at = place.x;
    const strikesAt = again && landed > 0 ? mix(struck.x, place.x, over(.05, .7, next)) : place.x;
    const k = again ? (next < .3 ? 1 - .85 * out(0, .3, next) : next > .82 ? .15 + .85 * ((next - .82) / .18) ** 2 : .15) : clamp((t - .5 + snap) / snap) ** 2;
    const wound = over(arrive * .5, arrive + .04, t);
    let s = blend(READY, motion.wind, wound * (1 + .1 * over(arrive, .5, t)));
    if (row.hand === undefined || motion.grip === 'head') { if (wound < 1) s.jaw *= wound; }
    if (t < .5 || again) s = blend(s, motion.hit, k);
    else s = blend(motion.hit, motion.hold, out(.06, .42, o));
    if (again && landed % 2 === 1) { const hand = s.near; s.near = [-s.far[0], s.far[1], s.far[2]]; s.far = [-hand[0], hand[1], hand[2]]; }
    motion.more?.(s, { t, k, o, landed });
    // While he waits for it to run he hops with glee.
    if (waits && o > .3) s.up += .05 * abs(sin(act.at * 40));
    if (place.face < 0) s = mirrored(s);

    // Where he is on the way, and his legs under it.
    Object.assign(spot, HOME);
    const goes = t < .5 || again;
    const way = goes ? sign(place.x - left.x) || 1 : -(sign(place.x) || 1);
    const u = goes ? gone : home, length = goes ? far : abs(place.x);
    spot.x = goes ? mix(left.x, strikesAt, gone) : mix(place.x, 0, home);
    // Before the dark where nobody stands behind him there; else behind them all, from his first steps to his last.
    if (dark) spot.z = room.others?.some((b) => meets(spot.x, b)) === true ? BACK : LIT_Z;
    else spot.z = goes ? mix(left.z, place.z, over(0, .12, gone)) : mix(place.z, 0, over(.88, 1, abs(place.x) < .06 ? o : home));
    const steps = creeps && goes ? max(4, round(length / .3)) : clamp(round(length / .55), 2, 6);
    const moving = length < .06 ? 0 : (goes ? over(.02, .1, u) : over(0, .12, u)) * (1 - over(.86, 1, u));
    if (chases) {
      // Behind the thing as it runs, never ahead of it, and no further than the cage's door: he looks on while it goes in
      // alone, and walks home round the back of the cage (as asked, 2026-12-25). From home he only cheers it in.
      const door = min(left.x, placeFor('door', act, room, false).x), walks = over(.42, .92, t), there = far < .06 ? 0 : 1;
      const behind = act.to === null ? door : clamp(act.to.across + .5 * act.to.tall + .35, door, max(door, left.x));
      spot.x = mix(behind, 0, walks);
      spot.z = mix(left.z, mix(left.z, BACK, there), over(0, .06, t)) * (1 - over(.92, 1, t));
      // Further back on the floor than those in the cage stand, so nobody sees him pass between them and its bars.
      spot.up = .12 * there * over(.42, .57, t) * (1 - over(.81, .95, t));
      s = blend(s, mirrored(s), there * over(0, .05, t) * (1 - over(.88, .96, t)));
      const run = left.x - door < .06 ? 0 : (left.x - behind) / (left.x - door), legs = over(.01, .08, run) * (1 - over(.9, 1, run));
      if (legs > 0) s = blend(s, Object.assign(mirrored(running((left.x - behind) / .55 * PI, false)), { near: [...s.near], far: [...s.far] }), legs);
      s = blend(s, mirrored(walking(walks * door / STEPS_FAR * PI)), there * over(.4, .46, t) * (1 - over(.88, .96, t)));
    } else if (moving > 0 && !(leaps && goes)) {
      let run = running(u * steps * PI, creeps && goes);
      if (way < 0) run = mirrored(run);
      if ((row.hand !== undefined && motion.grip !== 'head' && goes)) { run.near = [...s.near]; run.far = [...s.far]; }
      s = blend(s, run, moving);
    } else if (leaps && goes && length > .06) {
      s.up += min(HEADROOM, .2 + .08 * length) * 4 * gone * (1 - gone);
      s.stepNear += .7 * sin(gone * PI); s.stepFar -= .7 * sin(gone * PI);
    }
    // A jolt as it lands.
    if (o > 0 && o < .3 && motion.lies !== true) spot.x += .018 * sin(o * 120) * (1 - o / .3);
    // His hair swings on behind the way he goes.
    const speed = clamp((spot.x - before) * 6, -.8, .8);
    before = spot.x;
    swing = mix(swing, speed, .45);
    stand(s, spot);
    const rested = waits || motion.lies === true ? 0 : over(length > .06 || (chases && far > .06) ? .82 : .55, 1, o);
    toward(idle, rested);
    if (motion.lens === true) head.quaternion.copy(suit.getWorldQuaternion(straight).invert()).multiply(back.setFromEuler(euler.set(s.nod, 0, s.tilt)));
    const fresh = 1 - over(0, .13, t);
    toward(from, fresh);
    for (const key of ['up', 'squash', 'roll', 'pitch'] as const) spot[key] = mix(mix(spot[key], 0, rested), left[key], fresh);
    carry(spot);
    const released = let_go || (row.lets ?? motion.lets) !== undefined && t >= .5, takes = takesAt(t, waits || motion.lies === true ? 0 : o, !released);
    const has: Has = { name: released ? undefined : row.hand, grip: motion.grip, much: man === null ? out(.02, .14, t) * (1 - over(.62, .82, waits || motion.lies === true ? 0 : o)) : takes.has || takes.behind > 0 ? 1 : 0, behind: released ? 0 : takes.behind };
    mans(time, spot, place.face, has, { motion: row.motion, at: t }, act);
    hold(act, t, o, s, place, motion, row, room);
  }

  /** What he acts on: the cage or its door from beside them, the thing he went to, or what is before him where he stands. */
  function aimed(act: Act, place: Place, row: CardAct, motion: Motion, room: Room): void {
    const stands = row.stand ?? motion.stand;
    if (stands === 'cage') goal.set(max(room.cage[0], place.x + .36), .04, .4);
    else if (stands === 'door') goal.set(room.cage[1] - .04, .06, .4);
    else if (stands === 'home' || act.to === null) goal.set(place.x + place.face * ((row.lets ?? motion.lets) === 'throws' ? .3 : .55), .1, .4);
    else goal.set(act.to.across, -.5 + (act.to.up > FAR_UP ? act.to.up : 0) + act.to.tall * .55, .4);
  }

  /** What he holds, `size` large: in his hand and turned as the stance turns it, or on his head. `behind`: how far he has it behind his back. */
  function grasp(name: PropName | undefined, grip: Motion['grip'], face: 1 | -1, s: Loose, size: number, behind = 0): void {
    const near = face > 0 ? 1 : 0, worn = name !== undefined && HEAD_WORN.has(name);
    const skull = man?.hat ?? head;
    if (worn) { if (holder.parent !== skull) skull.add(holder); holder.position.set(0, 0, 0).addScaledVector(OVER_HIS_HEAD, 2 * behind * (1 - behind)).addScaledVector(AT_HIS_BACK, behind ** 2); holder.quaternion.identity(); }
    else {
      if (grip === 'both' && !twin.visible) holder.position.copy(palms[0]!).add(palms[1]!).multiplyScalar(.5);
      else holder.position.copy(palms[grip === 'far' ? 1 - near : near]!);
      // One paw brings it, and the other is there for it before him.
      if (grip === 'both') holder.position.lerp(palms[near]!, over(0, .45, behind));
      if (man !== null && name !== undefined) holder.position.z += (BEFORE[name] ?? 0) * (1 - behind) / built.unit;
      // Turned in the picture: what his body and his suit turn it by is taken off again.
      turned.copy(body.quaternion).multiply(suit.quaternion).invert();
      // What hangs off its near end goes behind him.
      const edge = -EDGE_ON * over(0, .5, behind) * face;
      holder.quaternion.copy(turned).multiply(back.setFromEuler(euler.set(s.held[0], s.held[1] * face + edge, s.held[2] * face)));
    }
    // His own hand, which the drawn one holds up as a thing, his body makes with its own fingers.
    if (hisOwn(name)) size = 0;
    else if (man !== null && worn) size *= COVERS[name!] ?? 1;
    else if (man !== null && name === 'hanky') size *= .55;
    holder.scale.set(max(.001, size) * (worn || (name !== undefined && LETTERED.has(name)) ? 1 : face), max(.001, size), max(.001, size));
    if (twin.visible) {
      twin.position.copy(palms[grip === 'far' ? near : 1 - near]!);
      twin.quaternion.copy(turned).multiply(back.setFromEuler(euler.set(s.held[0], -s.held[1] * face, -s.held[2] * face)));
      twin.scale.copy(holder.scale);
    }
  }

  /** What he holds as an act goes on: in his hand, thrown so that it lands on the blow, or left where the blow put it. */
  function hold(act: Act, t: number, o: number, s: Loose, place: Place, motion: Motion, row: CardAct, room: Room): void {
    const size = row.size ?? 1, lets = row.lets ?? motion.lets;
    const worn = row.hand !== undefined && HEAD_WORN.has(row.hand);
    // The door he slammed is the cage's own from then on.
    const door = (row.stand ?? motion.stand) === 'door';
    // His own thumb is there as he is, and stays with him (`thumb`).
    // In his body's paw it is there in its full size, or not at all; what he has let go of goes as it did.
    const takes = man === null || let_go ? null : takesAt(t, motion.lies === true || stays(act.name) ? 0 : o, lets === undefined);
    // What he has put up is the cage's from then on, and goes into its post.
    const put = let_go && lets === 'leaves' && (row.stand ?? motion.stand) === 'cage' ? over(.3, .56, o) : 0;
    const shown = takes !== null ? Number(takes.has) : put > 0 ? Number(put < 1) : motion.lies === true ? out(.1, .18, t) : out(.02, .14, t) * (1 - over(worn ? .7 : door ? .06 : .62, worn ? .9 : door ? .2 : .82, o));
    if (!let_go) {
      grasp(row.hand, motion.grip, place.face, s, shown * size, takes?.behind ?? 0);
      if (row.hand !== undefined && ((lets === 'throws' && t >= .41) || (lets !== undefined && t >= .5))) {
        root.updateWorldMatrix(true, true);
        root.attach(holder);
        thrown.copy(holder.position);
        let_go = true;
        kept.copy(holder.scale).divideScalar(max(.001, shown));
      }
    }
    if (let_go) {
      if (lets === 'throws') {
        const f = clamp((t - .41) / .09), { to } = act;
        aimed(act, place, row, motion, room);
        // Down by its feet on his side of it, never in its face.
        goal.y = -.36;
        if (to !== null && goesTo(row)) goal.x += .5 * to.tall * sign(place.x - to.across);
        holder.position.lerpVectors(thrown, goal, f);
        holder.position.y += .5 * 4 * f * (1 - f) * .4 + (o > 0 ? .16 * abs(sin(o * PI * 3)) * max(0, 1 - 1.6 * o) : 0);
        holder.rotation.z = -place.face * 2 * PI * f;
      }
      if (lets === 'drops') {
        const floor = min(thrown.y, -.42), fell = clamp(o / .22);
        holder.position.y = mix(thrown.y, floor, fell ** 2) + (fell < 1 ? 0 : .09 * abs(sin((o - .22) * 14)) * max(0, 1 - 2 * o));
        holder.rotation.z = -place.face * 1.4 * fell;
      }
      holder.scale.copy(kept).multiplyScalar(max(.001, shown));
      if (put > 0) {
        holder.position.x = mix(thrown.x, max(room.cage[0] + .03, thrown.x), put);
        holder.scale.x *= max(.04, 1 - put);
      }
    }
    // From his mouth or from what he holds, to what he aims at.
    if (holder.visible && !worn && !hisOwn(row.hand)) holder.getWorldPosition(mouth); else if (man !== null) man.mouth(mouth); else head.getWorldPosition(mouth);
    root.worldToLocal(mouth);
    aimed(act, place, row, motion, room);
    flies.show(row.fly ?? motion.fly, t, mouth, goal, spot, place.face, act.to !== null && act.to.up > FAR_UP ? act.to.tall : 1);
  }
  const kept = new THREE.Vector3();

  const act: Hero['act'] = (time, act, room = ROOM, so = ALONE) => {
    shell = so;
    if (act !== null && (playing === null || playing.name !== act.name || playing.began !== act.began) && !begin(act)) act = null;
    if (act !== null) {
      keep(idle);
      play(act, room, time);
      away = true;
    } else {
      if (playing !== null) { playing = null; take(undefined); suit.add(holder); flies.none(); keepLast(); seen = time; }
      if (away) {
        // Cut short with nothing after it: he goes home from where he stands. On a held page, at once.
        const w = time === 0 ? 1 : over(0, .26, time - seen);
        toward(from, 1 - w);
        for (const key of ['x', 'z', 'up', 'squash', 'roll', 'pitch'] as const) spot[key] = left[key] * (1 - w);
        carry(spot);
        away = w < 1;
      }
      mans(time, away ? spot : HOME, 1, NOTHING_HELD, null);
    }
    keep(last);
    return [spot.x, spot.up];
  };
  function keepLast(): void {
    joints.forEach((_, k) => { from[k]!.p.copy(last[k]!.p); from[k]!.q.copy(last[k]!.q); from[k]!.s.copy(last[k]!.s); });
    Object.assign(left, spot);
  }
  const poses: Hero['poses'] = (stance, held, turns) => {
    playing = null;
    let_go = false;
    flies.none();
    suit.add(holder);
    take(held?.name);
    const s = loose(stance), at = { ...HOME };
    stand(s, at);
    if (turns !== undefined) turns.forEach((turn, k) => arms[1 - k]!.palm.rotation.set(...turn));
    carry(at);
    mans(1, at, 1, { name: held?.name, grip: held?.grip ?? 'near', much: 1 }, null, null, true);
    if (held !== undefined) grasp(held.name, held.grip ?? 'near', 1, s, held.size ?? 1);
    // The next act or none finds him somewhere he did not walk to, and brings him home at once.
    away = true;
  };
  return { rest, act, poses, dress, lens: () => (playing?.motion.lens === true ? 1 : 0), plays: (one) => one !== null && actNamed(one.name) !== null };
}
