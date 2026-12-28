import * as THREE from 'three';
import type { Build, Kit, Point } from './kit.ts';
import { man, toward, type Bones, type Foot, type Hold, type Pose } from './man.ts';
import { ruthIs, type Feels } from './body/ruth.ts';
import { room } from './fodder/coats.ts';
import { DESK_ROOM, RUTH_TALL, type RuthDoes, type RuthPose, ruthAt, ruthBehind, ruthWorks } from './room-acts.ts';
import { mouthOf } from './saying.ts';
import { hatchIs, thereNow } from './whole-now.ts';

// Ruth (25 December 2026): how she stands, hurries in, sits down at the computer, types, looks up at SCP-3125 and holds a
// finger over a key, for the body out of her painting (figures/foes/ruth.glb). All numbers are hundredths of her height
// (1.65 m, so 1 is 16.5 mm); +x is her left, y up, z ahead of her. She never poses and never runs.
const { sin, cos, max, min, abs, PI } = Math;
const mirrorPoint = (p: Point): Point => [-p[0], p[1], p[2]];
const mirrorFoot = (f: Foot): Foot => [-f[0], f[1], f[2], -f[3], f[4]];
const mirrorHold = (h: Hold): Hold => [-h[0], h[1], h[2], -h[3], h[4], h[5], -h[6], h[7], h[8]];
/** A pose alike on both sides, told by its left. */
const both = (p: Omit<Pose, 'feet' | 'knees' | 'hands' | 'elbows'>, foot: readonly number[], knee: Point, hand: readonly number[], elbow: Point): Pose => { const f = foot as unknown as Foot, h = hand as unknown as Hold; return { ...p, feet: [mirrorFoot(f), f], knees: [mirrorPoint(knee), knee], hands: [mirrorHold(h), h], elbows: [mirrorPoint(elbow), elbow] }; };
// ---- measured (rig/rest.py)
/** Her own measures, in hundredths of her height (1.65 m). */
export const RUTHS: Bones = { hip: [4.743, -1.897, 0], thigh: 21.19, shin: 21.49, ankle: 4.88, waist: 7, shoulder: [7.859, 19.634, -0.381], arm: 14.50, fore: 14.26, wrist: 4.6, neck: 25.04 };
/** How she stands in her file, as she was painted. */
export const RESTS: Pose = both({ hips: [0, 49.322, 0], pelvis: [0, 0, 0], chest: [-0.0704, 0, 0], head: [0.0704, 0, 0], tool: [0, 0, 20, 0, 0, 0], free: [1, 1] }, [5.285, -3.252, 0, 0.087, 0], [0.08, 0, 1], [14.549, -12.902, -0.771, 0.099, -0.995, -0.01, -0.795, -0.073, -0.603], [0.216, -0.039, -0.976]);
// ---- until here

const like = (pose: Pose, change: Partial<Pose>): Pose => ({ ...pose, ...change });
const smooth = (v: number): number => { const u = min(1, max(0, v)); return u * u * (3 - 2 * u); };
const during = (t: number, from: number, to: number): number => smooth((t - from) / (to - from));

// ---- a hand told by its place in the room ------------------------------------------------------------------------------
const turn = new THREE.Euler(0, 0, 0, 'YXZ'), at = new THREE.Vector3(), way = new THREE.Vector3(), palm = new THREE.Vector3(), HIPS = new THREE.Matrix4(), CHEST = new THREE.Matrix4(), Q1 = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), V1 = new THREE.Vector3(), ONE = new THREE.Vector3(1, 1, 1);
/** A hand somewhere in the room: its knuckles (across, up, ahead of her feet), the way its fingers go and the way its palm looks; however her chest is bent. */
export function there(p: Pose, place: Point, fingers: Point, looks: Point): Hold {
  HIPS.compose(V1.set(...p.hips), Q1.setFromEuler(turn.set(...p.pelvis)), ONE);
  CHEST.compose(V1.set(0, RUTHS.waist, 0), Q1.setFromEuler(turn.set(...p.chest)), ONE);
  HIPS.multiply(CHEST).invert();
  at.set(...place).applyMatrix4(HIPS); way.set(...fingers).transformDirection(HIPS); palm.set(...looks).transformDirection(HIPS);
  return [at.x, at.y, at.z, way.x, way.y, way.z, palm.x, palm.y, palm.z];
}
/** Turns her head so in the room, however her trunk is bent: `yaw` to her left, `bow` down, `tilt` to her left shoulder. */
export function looks(p: Pose, yaw: number, bow: number, tilt = 0): Pose {
  Q2.setFromEuler(turn.set(...p.pelvis)).multiply(Q1.setFromEuler(turn.set(...p.chest))).invert().multiply(Q1.setFromEuler(turn.set(bow, yaw, tilt)));
  turn.setFromQuaternion(Q2);
  return like(p, { head: [turn.x, turn.y, turn.z] });
}

// ---- her place at the computer -----------------------------------------------------------------------------------------
/** The seat's top, the tops of the keys, how far ahead of her hips the middle row of the keys is, and Enter from there (to her right, and towards her). Whoever builds her desk builds it to these, or tells her his. */
export const DESK = { seat: 25.6, keys: 42.5, ahead: 24, enter: [-9.4, 0.4] as Point | readonly [number, number] } as const;

/** How she is at a moment: how she stands, her face, and how far each finger is shut (Feels). */
export type Ruth = { readonly pose: Pose; readonly feels: Feels; /** How far she is turned the way she goes, as man.ts has it. */ readonly runs?: number };
const quiet: Feels = { face: {}, eyes: [0, 0], fingers: {} };
/** Every few seconds she blinks, 0 to 1. */
export const blinks = (t: number): number => { const u = (t + 0.6 * sin(t * 0.31)) % 4.3; return u < 0.17 ? sin((u / 0.17) * PI) : 0; };

/** She stands: weight a little on her back foot, small breath, her head turns before the rest; now and then a finger pushes the fringe off her eye. */
export function stands(t: number): Ruth {
  const breath = sin(t * 1.5), shifts = sin(t * 0.36), glance = 0.22 * sin(t * 0.47 + 1) + 0.1 * sin(t * 1.13) ** 3;
  let p = like(RESTS, {
    hips: [0.7 * shifts, RESTS.hips[1] - 0.25 * abs(shifts), -0.3], pelvis: [0.02, 0, -0.012 * shifts], chest: [RESTS.chest[0] + 0.05 + 0.008 * breath, 0.12 * glance, 0.016 * shifts],
    feet: [[-5.4, -4.4, 0, -0.16, 0], [5.2, -2.2, 0, 0.12, 0]], knees: [[-0.1, 0.1, 1], [0.12, 0.1, 1]],
    hands: [mirrorHold([13.9, -12.2, 0.6, 0.07, -0.99, 0.07, -0.88, -0.05, -0.47]), [13.7, -12.0, 1.3, 0.05, -0.99, 0.12, -0.86, -0.05, -0.50]], elbows: [[-0.4, 0, -1], [0.4, 0, -1]],
  });
  p = looks(p, glance, 0.04 - 0.01 * breath, 0.02 * shifts);
  const u = t % 9.5, up = during(u, 5.2, 5.7) * (1 - during(u, 6.2, 6.8));
  if (up > 0) {
    const e = at_eye(p), hand = there(p, [e[0] - 4.4 + 2.2 * during(u, 5.7, 6.1), e[1] - 0.4 + 0.6 * during(u, 5.7, 6.1), e[2] + 1.6], [0.52, 0.80, -0.30], [0.35, -0.05, -0.94]);
    p = like(p, { hands: [mixHold(p.hands[0], hand, up), p.hands[1]], elbows: [mixPoint(p.elbows[0], [-0.8, -0.9, 0.1], up), p.elbows[1]] });
  }
  return { pose: p, feels: { ...quiet, face: { blink: blinks(t) }, eyes: [0.9 * (0.22 * sin(t * 0.47 + 1.18) + 0.1 * sin(t * 1.13 + 0.2) ** 3 - glance), 0], fingers: { ...loose(0, 0.16), ...(up > 0 ? points(0, up) : {}), ...loose(1, 0.16) } } };
}
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
const mixPoint = (a: Point, b: Point, k: number): Point => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
/** From one hand's place to another, over the shorter way. */
const mixHold = (a: Hold, b: Hold, k: number): Hold => a.map((x, i) => mix(x, b[i]!, k)) as unknown as Hold;
/** Where her right eye is in the room as she stands in a pose (about). */
function at_eye(p: Pose): Point {
  HIPS.compose(V1.set(...p.hips), Q1.setFromEuler(turn.set(...p.pelvis)), ONE);
  CHEST.compose(V1.set(0, RUTHS.waist, 0), Q1.setFromEuler(turn.set(...p.chest)), ONE);
  HIPS.multiply(CHEST).multiply(CHEST.compose(V1.set(0, RUTHS.neck, 0), Q1.setFromEuler(turn.set(...p.head)), ONE));
  at.set(-2.6, 8.8, 7.4).applyMatrix4(HIPS);
  return [at.x, at.y, at.z];
}
// ---- fingers: how far each of a hand's joints is shut, 1 a fist ---------------------------------------------------------
const S = ['-1', '1'] as const;
/** A hand that hangs, or lies: a little more shut towards the small finger. */
export const loose = (k: 0 | 1, much = 0.12): Feels['fingers'] => Object.fromEntries([0, 1, 2, 3].flatMap((i) => ['a', 'b'].map((j) => [`curl${i}${j}${S[k]}`, much * (0.8 + 0.25 * i)])));
/** The forefinger out, the others drawn in loosely, the thumb off to the side. */
export const points = (k: 0 | 1, much = 1, bent = 0.12): Feels['fingers'] => Object.fromEntries([...['a', 'b'].map((j) => [`curl0${j}${S[k]}`, bent * much]), ...[1, 2, 3].flatMap((i) => ['a', 'b'].map((j) => [`curl${i}${j}${S[k]}`, much * (0.72 + 0.06 * i)])), [`thumb${S[k]}`, 0.2 * much]]);

/** How far a foot stands ahead of her, and then behind her, as she hurries: she goes six of these in a second. */
const STEP = 12.5;
/** Her legs as she hurries: short quick steps, soles low over the floor, three a second. `phase` goes round once in two steps. */
export function hurries(t: number, holds = true): Ruth {
  const phase = t * 3 * PI, leg = (k: 0 | 1): Foot => {
    // Half of the round a foot stands and goes back under her as fast as she goes forward, half of it swings, low.
    const u = (((phase + k * PI) / PI - 0.5) % 2 + 2) % 2, side = k === 0 ? -1 : 1, stands_ = u < 1, w = stands_ ? u : u - 1;
    const ahead = stands_ ? 1 - 2 * w : 2 * smooth(w) - 1, tipped = stands_ ? 0.36 * during(w, 0.66, 1) - 0.12 * (1 - during(w, 0, 0.2)) : 0.36 * (1 - during(w, 0, 0.45)) - 0.12 * during(w, 0.7, 1);
    return [side * 3.2, -2.6 + STEP * ahead, stands_ ? 0 : 2.8 * sin(PI * w), side * 0.06, tipped];
  }, swing = 0.10 * sin(phase);
  let p: Pose = like(RESTS, { hips: [0.5 * cos(phase), RESTS.hips[1] - 2.0 + 0.7 * abs(cos(phase)), 0.8], pelvis: [0.09, swing, 0.02 * cos(phase)], chest: [0.05, -1.7 * swing, 0], feet: [leg(0), leg(1)], knees: [[-0.08, 0.05, 1], [0.08, 0.05, 1]] });
  const arm = 6.5 * sin(phase);
  p = like(p, { hands: [holds ? [-0.8, 7.6, 11.0, 0.88, 0.40, 0.10, 0.08, 0.05, -1] : [-12.4, 2.5, 9 + arm, 0.2, -0.05, 1, 0.9, 0.1, 0], [12.2, 0.8, 11 - arm, -0.2, 0.02, 1, -0.9, 0.1, 0]], elbows: [[-0.9, -0.6, -0.6], [0.5, -0.7, -0.9]] });
  p = looks(p, 0, 0.05);
  const u = t % 1.9, side = during(u, 0.55, 0.7) * (1 - during(u, 1.0, 1.15));
  p = looks(p, 0.55 * side, 0.05 - 0.16 * side);
  return { pose: p, feels: { face: { worry: 0.8, wide: 0.5 * side, blink: blinks(t) }, eyes: [0.45 * side, 0.12 * side], fingers: { ...(holds ? shutHand(0, 0.55) : loose(0, 0.4)), ...loose(1, 0.42) } } };
}
/** A hand shut round something, 1 a fist. */
export const shutHand = (k: 0 | 1, much = 1): Feels['fingers'] => Object.fromEntries([...[0, 1, 2, 3].flatMap((i) => ['a', 'b'].map((j) => [`curl${i}${j}${S[k]}`, much])), [`thumb${S[k]}`, much]]);

/** On the front half of the seat, back straight, her feet side by side under it, heels a little up. `ahead`: how much nearer to the screen her head is. */
function seated(ahead = 0): Pose {
  const p: Pose = like(RESTS, { hips: [0, DESK.seat + 8.3, 0], pelvis: [0.05 + 0.05 * ahead, 0, 0], chest: [0.07 + 0.10 * ahead, 0, 0], feet: [[-3.6, 11.2, 0, -0.04, 0.24], [3.8, 9.6, 0, 0.05, 0.30]], knees: [[-0.16, 0.4, 1], [0.16, 0.4, 1]], elbows: [[-0.55, -0.8, -0.7], [0.55, -0.8, -0.7]] });
  return looks(p, 0, 0.13 + 0.02 * ahead);
}
/** Where a hand is over the keys: its knuckles, from the middle of the keyboard. */
const keysAt = (p: Pose, side: -1 | 1, across: number, up = 0, ahead = 0): Hold => there(p, [side * across, DESK.keys + 3.7 + up, DESK.ahead - 1.6 + ahead], [-side * 0.20, -0.10, 1], [-side * 0.05, -1, -0.10]);

/** She sits down without looking at the chair: `t` seconds since she stood before it; it takes 0.85. One hand finds the seat. */
export function sitsDown(t: number): Ruth {
  const from = stands(0).pose, to = like(seated(), {}), k = during(t, 0.08, 0.72), over = sin(PI * during(t, 0.05, 0.8));
  let p = toward(from, like(to, { hands: [keysAt(to, -1, 5.2), keysAt(to, 1, 5.2)] }), k);
  p = like(p, { hips: [0, mix(from.hips[1], to.hips[1], k), mix(from.hips[2], 0, k) + 1.5 * over * (1 - k)], pelvis: [p.pelvis[0] + 0.30 * over, 0, 0], chest: [p.chest[0] + 0.16 * over, 0, 0] });
  const seat = there(p, [-10.4, mix(p.hips[1] - 9, DESK.seat + 1.2, smooth(2 * k)), p.hips[2] - 3.5], [0.1, -0.75, -0.65], [0.1, 0.65, -0.75]), finds = during(t, 0.05, 0.3) * (1 - during(t, 0.52, 0.8)), hand = p.hands[0].map((x, i) => mix(x, seat[i]!, finds)) as unknown as Hold;
  p = like(p, { hands: [hand, p.hands[1]], elbows: [mixPoint(p.elbows[0], [-0.9, 0.1, -0.8], finds), p.elbows[1]] });
  return { pose: looks(p, 0, 0.06 + 0.08 * k), feels: { face: { worry: 0.6 * (1 - k), blink: blinks(t + 4.0) }, eyes: [0, -0.10 * k], fingers: { ...loose(0, 0.25), ...loose(1, 0.25) } } };
}
/** Whether, and how hard, a finger is down now as she types: bursts of 2.6 s, then she reads. */
const TAPS = [[1, 1], [0, 0], [1, 0], [0, 2], [1, 2], [0, 1], [1, 0], [0, 3], [1, 1], [0, 0], [1, 3], [0, 1]] as const;
/** She types, fast, all fingers, her eyes on the screen; in bursts, and between them she stops and reads, a finger's breadth nearer. */
export function types(t: number): Ruth {
  const u = t % 4.0, on = during(u, 0, 0.12) * (1 - during(u, 2.7, 2.8)), reads = during(u, 2.9, 3.2) * (1 - during(u, 3.75, 4.0)), rate = 9.5, n = Math.floor(t * rate), f = t * rate - n, press = sin(PI * min(1, f * 1.15)) ** 2 * on;
  const [hand, finger] = TAPS[n % TAPS.length]!, enter = during(u, 2.55, 2.66) * (1 - during(u, 2.74, 2.9));
  let p = seated(reads);
  const drift = (k: number): number => 0.35 * sin(t * 2.3 + k * 2) * on, dip = (k: number): number => (hand === k ? -0.25 * press : 0) + 0.12 * sin(t * 5 + k);
  p = like(p, { hands: [keysAt(p, -1, 5.0 + drift(0) + 1.7 * enter, dip(0) - 0.2 * enter), keysAt(p, 1, 5.0 + drift(1), dip(1))] });
  const fingers: Record<string, number> = {};
  for (const k of [0, 1] as const) {
    for (const i of [0, 1, 2, 3]) {
      const taps = hand === k && finger === i ? press : k === 0 && i === 3 ? 1.3 * enter : 0, lifts = hand === k && finger !== i ? 0.05 * press : 0;
      fingers[`curl${i}a${S[k]}`] = 0.30 + 0.34 * taps - lifts + 0.02 * i; fingers[`curl${i}b${S[k]}`] = 0.52 - 0.06 * taps;
    }
    fingers[`thumb${S[k]}`] = 0.2 + (n % 7 === 3 && k === 1 ? 0.35 * press : 0);
  }
  p = looks(p, 0.05 * sin(t * 0.8), 0.12 + 0.03 * reads, 0.03 * sin(t * 0.6));
  return { pose: p, feels: { face: { dry: 0.35 * on, brows: 0.4 * reads, blink: blinks(t) }, eyes: [0.16 * sin(t * 3.1) * on + 0.22 * reads * (((u - 2.9) * 2.2) % 1 - 0.5), -0.06], fingers } };
}
/**
 * She looks up at something the size of a building, `t` seconds since: the hands have stopped, then the eyes go up, then her
 * head, then her shoulders lean back, and her eyes go on from place to place after the head has stopped; one small step
 * back, one hand has closed round her card. At 1.7 something up there has turned to her: her eyes stop, and she swallows.
 */
export function looksUp(t: number): Ruth {
  const eyes = during(t, 0.12, 0.34), head = during(t, 0.28, 0.85), back = during(t, 0.5, 1.05), step = during(t, 0.62, 0.95), hand = during(t, 0.55, 1.0), found = during(t, 1.68, 1.76), swallows = during(t, 1.8, 1.95) * (1 - during(t, 2.0, 2.2));
  const from = stands(0).pose, arc = sin(PI * step), breath = 0.006 * sin(t * 5);
  let p = like(from, { hips: [0.6 * step, from.hips[1] - 0.6 * step, from.hips[2] - 3.6 * step], pelvis: [-0.03 * back, 0, 0], chest: [from.chest[0] - 0.13 * back + breath, 0.05 * back, 0], feet: [from.feet[0], [5.6, -2.2 - 8.4 * step, 1.6 * arc, 0.22, 0.10 * arc]] });
  const card: Hold = [-1.0, 7.6, 10.6, 0.80, 0.52, 0.10, 0.12, 0.05, -1];
  p = like(p, { hands: [mixHold(p.hands[0], card, hand), p.hands[1]], elbows: [mixPoint(p.elbows[0], [-0.9, -0.9, -0.3], hand), p.elbows[1]] });
  p = looks(p, 0.05 * sin(t * 1.3) * head, 0.04 - 0.62 * head + 0.05 * swallows, 0.04 * head);
  const n = Math.floor(max(0, t - 0.75) / 0.31), spots = [[-0.12, 0.26], [0.2, 0.34], [0.05, 0.2], [-0.26, 0.31]] as const, [x, y] = spots[n % 4]!, goes = t > 0.75 ? 1 : 0;
  return { pose: p, feels: { face: { awe: 0.4 * eyes + 0.6 * head - 0.5 * swallows, fear: 0.45 * found, mm: 0.8 * swallows, blink: 0 }, eyes: [mix(goes * x, 0, found), mix(mix(0.36 * eyes, y, goes), 0.24, found)], fingers: { ...loose(0, 0.12), ...shutHandBy(0, 0.7 * hand), ...loose(1, 0.12 + 0.2 * head) } } };
}
const shutHandBy = (k: 0 | 1, much: number): Feels['fingers'] => (much <= 0 ? {} : shutHand(k, much));
/** Where her knuckles are from the tip of her forefinger as she holds it over a key, with a finger's breadth of air under it. */
const OVER = [-0.6, 4.1, -2.5] as const;
/** Seated, her right forefinger over Enter and quite still; only the breath moves her shoulder. She reads the line to its end, a corner of her mouth goes up (from 1.1 s), and at `falls` seconds the finger comes down once, short, from the knuckle, and stays there a moment. */
export function overKey(t: number, falls = 2.2): Ruth {
  const breath = sin(t * 1.5), press = during(t, falls, falls + 0.07) * (1 - during(t, falls + 0.5, falls + 0.75)), wry = during(t, 1.1, 1.6), y = (DESK.enter as readonly number[]);
  let p = seated(0.5);
  p = like(p, { chest: [p.chest[0] + 0.006 * breath, -0.05, 0] });
  // Her finger's tip is a finger's breadth over the key, and on it as it falls.
  const over = there(p, [y[0]! + OVER[0], DESK.keys + OVER[1] - 0.72 * press + 0.05 * breath, DESK.ahead + y[1]! + OVER[2]], [-0.16, -0.20, 1], [-0.10, -1, -0.22]), flat = there(p, [12.6, DESK.keys + 0.4, DESK.ahead - 2], [-0.22, 0.02, 1], [-0.05, -1, 0.05]);
  p = looks(like(p, { hands: [over, flat] }), 0.04, 0.12, 0.03 * wry);
  const f = points(0, 1, 0.0) as Record<string, number>;
  f["curl0a-1"] = 0.30 + 0.13 * press; f["curl0b-1"] = 0.26;
  return { pose: p, feels: { face: { wry, blink: blinks(t + 2) }, eyes: [0.26 * (during(t, 0.1, 1.0) - 0.5) * (1 - during(t, 1.05, 1.2)), -0.07], fingers: { ...f, ...loose(1, 0.02) } } };
}

/** What she does, by its name: for whoever stages her, and for the pictures. */
export const DOES = { stands, hurries, sitsDown, types, looksUp, overKey } as const;

/** From how she is in one of them to how she is in another. */
function between(a: Ruth, b: Ruth, k: number): Ruth {
  if (k <= 0) return a;
  if (k >= 1) return b;
  const all = (x: Readonly<Record<string, number>>, y: Readonly<Record<string, number>>): Record<string, number> => Object.fromEntries([...new Set([...Object.keys(x), ...Object.keys(y)])].map((n) => [n, mix(x[n] ?? 0, y[n] ?? 0, k)]));
  return { pose: toward(a.pose, b.pose, k), runs: mix(a.runs ?? 0, b.runs ?? 0, k), feels: { face: all(a.feels.face, b.feels.face), eyes: [mix(a.feels.eyes[0], b.feels.eyes[0], k), mix(a.feels.eyes[1], b.feels.eyes[1], k)], fingers: all(a.feels.fingers, b.feels.fingers) } };
}
/** Over whatever she does: she looks up from it, `much` of the way, quickly, and nothing else of her stops being where it was. */
function glances(now: Ruth, much: number): Ruth {
  if (much <= 0) return now;
  const up = looks(now.pose, 0.25, -0.5);
  return { ...now, pose: toward(now.pose, up, much), feels: { ...now.feels, face: { ...now.feels.face, awe: 0.7 * much, wide: 0.5 * much, dry: 0 }, eyes: [0.1 * much, 0.34 * much] } };
}
/** How her mouth goes as she speaks, by the clock: from one to another some eight times a second. `open`: how far (saying.ts `mouthOf`); 0 for not at all. */
const SPEAKS = ['ah', 'ee', 'oh', 'mm', 'ee', 'ah', 'mm', 'oh'] as const;
function speaks(now: Ruth, t: number, open: number): Ruth {
  if (open <= 0) return now;
  const at_ = t * 7.6, n = Math.floor(at_), k = smooth(at_ - n), one = SPEAKS[n % SPEAKS.length]!, two = SPEAKS[(n + 1) % SPEAKS.length]!, much = 0.42 + 0.34 * open;
  const face = { ...now.feels.face, awe: 0.35 * (now.feels.face.awe ?? 0), [one]: 0 };
  face[one] = much * (1 - k); face[two] = (face[two] ?? 0) + much * k;
  return { ...now, feels: { ...now.feels, face: { ...face, brows: 0.35 } } };
}

/** Her body on the kit: `now` says every frame what she does. */
function herself(kit: Kit, now: (time: number) => Ruth) {
  const him = man(kit, 0, RUTHS);
  him.stand(RESTS);
  ruthIs(him, quiet);
  return { stage: him.stage, moves(time: number): void { const is = now(time); him.stand(is.pose, [null, null], is.runs ?? 0); ruthIs(him, is.feels); } };
}

/** What she does at a time, by its name. */
const doing = (does: RuthDoes, t: number, holds: boolean): Ruth => (does === 'hurries' ? hurries(t, holds) : DOES[does](t));

/**
 * Ruth in the room of SCP-3125: where she is there and what she does at any moment is room-acts.ts (`ruthAt`, `ruthWorks`), and here is
 * only the body that does it. She is drawn in the computer's own measure (`DESK_ROOM`), so its place and height on the stage are hers.
 */
export const ruthThere: Build = (kit) => {
  const { body, joint, move, mood, wears } = kit;
  room(joint(body), DESK_ROOM.low, DESK_ROOM.high);
  let is: RuthPose = ruthWorks(0, 0), since: number | null = null, sits = true;
  const her = herself(kit, (t) => {
    const { does, at: at_, from } = is;
    let now = doing(does, at_, true);
    if (from !== undefined) now = between(doing(from.does, from.at, true), now, from.k);
    return speaks(glances(now, is.looks), t, mouthOf('her', t));
  });
  her.stage.rotation.order = 'XYZ';
  move((t) => {
    // Behind him in another room; or in SCP-3125's: on her way in, on her feet while they talk, on her way to the stool, or at work.
    const talks = wears('talks', t) > .5;
    if (talks && sits) since = t;
    sits = !talks;
    is = wears('behind', t) > .5 ? ruthBehind(t) : mood.comes !== null ? ruthAt(mood.comes) : talks ? ruthAt('talks', (t - (since ?? t)) * 1000) : wears('over_key', t) > .5 ? ruthAt('over_key') : ruthWorks(t, thereNow().nth);
    hatchIs(is.hatch);
    her.stage.userData['is'] = is;
    her.stage.visible = is.here;
    her.stage.position.set(is.x, is.y, is.z);
    her.stage.scale.setScalar(is.size * RUTH_TALL / 100);
    her.moves(t);
    // man.ts turns whoever stands as the kit has it: she is turned as the room has her.
    her.stage.rotation.set(is.pitch, is.turn, 0);
    body.rotation.set(0, 0, 0);
  });
};

/**
 * Ruth anywhere else: a figure as any other, as tall as she is, on her feet, turned to whoever stands at the picture's left and half to us.
 * Her key is `enemy/beast_ruth`; with `+looks_up` behind it she looks up at something, and while a line of hers is said (saying.ts) she speaks.
 */
export const ruth: Build = (kit) => {
  room(kit.joint(kit.body), [-24, 0, 0], [24, 100, 0]);
  const her = herself(kit, (t) => { const up = kit.wears('looks_up', t); return speaks(up > 0 ? between(stands(t), looksUp(0.9 + (t % 0.8)), up) : stands(t), t, mouthOf('her', t)); });
  kit.turn(.72);
  kit.move((t) => her.moves(t));
};
