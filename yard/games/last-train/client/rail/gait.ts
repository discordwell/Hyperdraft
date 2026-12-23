// The heeler's foot paths and bound timing. This module has no Pixi imports so
// the same points can be checked by node and drawn without the stage.

export type Point = { x: number; y: number };
export type FootState = Point & { contact: boolean; folded: number };
export type FootSpec = {
  readonly phase: number;
  readonly front: number;
  readonly back: number;
  readonly ground: number;
  readonly lift: number;
  readonly stance: number;
};
export type BoundPose = { readonly lift: number; readonly pitch: number };
export type LegName = "farFore" | "nearFore" | "farHind" | "nearHind";
export type LegRest = {
  readonly name: LegName;
  readonly hip: readonly [number, number];
  readonly knee: readonly [number, number];
  readonly foot: readonly [number, number];
  readonly side: number;
  readonly path: FootSpec;
};
export type LegPose = {
  readonly hip: Point;
  readonly knee: Point;
  readonly foot: FootState;
  readonly hipTurn: number;
  readonly stifleTurn: number;
  readonly pawTurn: number;
};

const TAU = Math.PI * 2;
const DEG = Math.PI / 180;
const frac = (u: number): number => u - Math.floor(u);
const smooth = (u: number): number => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const wrap = (a: number): number => {
  let v = a;
  while (v <= -Math.PI) v += TAU;
  while (v > Math.PI) v -= TAU;
  return v;
};

// These starts and durations are read from the 20 px close-ups. Hind pair,
// flight, fore pair, flight are .00-.27/.05-.32, .32-.46, .46-.72/.56-.80, .80-1.
export const HEELER_FEET: readonly FootSpec[] = [
  { phase: 0.46, front: 325, back: 395, ground: 560, lift: 62, stance: 0.26 }, // far fore
  { phase: 0.56, front: 525, back: 560, ground: 590, lift: 64, stance: 0.24 }, // near fore
  { phase: 0.00, front: 735, back: 800, ground: 570, lift: 62, stance: 0.27 }, // far hind
  { phase: 0.05, front: 935, back: 995, ground: 580, lift: 64, stance: 0.27 }, // near hind
];

export const HEELER_LEGS: readonly LegRest[] = [
  { name: "farFore", hip: [350, 455], knee: [333, 510], foot: [355, 560], side: -1, path: HEELER_FEET[0]! },
  { name: "nearFore", hip: [560, 430], knee: [530, 525], foot: [535, 590], side: 1, path: HEELER_FEET[1]! },
  { name: "farHind", hip: [740, 455], knee: [765, 525], foot: [745, 570], side: -1, path: HEELER_FEET[2]! },
  { name: "nearHind", hip: [900, 430], knee: [945, 510], foot: [965, 580], side: 1, path: HEELER_FEET[3]! },
];

const PROBE: FootState = { x: 0, y: 0, contact: false, folded: 0 };

/** Contact carries straight backward at one height. Swing folds under and comes forward quickly. */
export function footInto(out: FootState, u: number, foot: FootSpec, rush = 0): FootState {
  const q = frac(u - foot.phase);
  const stance = foot.stance;
  if (q < stance) {
    const t = q / stance;
    out.x = foot.front + (foot.back - foot.front) * t;
    out.y = foot.ground;
    out.contact = true;
    out.folded = 0;
    return out;
  }
  const t = (q - stance) / (1 - stance);
  const eased = smooth(t);
  out.x = foot.back + (foot.front - foot.back) * eased;
  out.y = foot.ground - foot.lift * (1 + 0.12 * rush) * Math.sin(Math.PI * t);
  out.contact = false;
  out.folded = Math.sin(Math.PI * t);
  return out;
}

function flightLift(u: number, rush: number): number {
  const q = frac(u);
  const first = q >= 0.32 && q < 0.46 ? Math.sin(Math.PI * (q - 0.32) / 0.14) : 0;
  const second = q >= 0.80 ? Math.sin(Math.PI * (q - 0.80) / 0.20) : 0;
  return Math.max(first, second) * (22 + 8 * rush);
}

/** Height and nose-up pitch shared by the rig and Ride.foe. */
export function boundPose(u: number, rush = 0): BoundPose {
  const q = frac(u);
  const lift = flightLift(q, rush);
  const push = q < 0.32 ? Math.sin(Math.PI * q / 0.32) : 0;
  return { lift, pitch: (3 + 2 * rush) * DEG * push };
}

export function bodyLift(u: number, feet: readonly FootSpec[] = HEELER_FEET, rush = 0): number {
  let down = 0;
  for (const foot of feet) if (footInto(PROBE, u, foot, rush).contact) down++;
  return down === 0 ? flightLift(u, rush) : 0;
}

export function cycleLift(u: number, rush = 0, _slow = false, _id?: string): number {
  return bodyLift(u, HEELER_FEET, rush);
}

export function feetFor(_id = "heeler"): readonly FootSpec[] {
  return HEELER_FEET;
}
export function periodOf(_id = "heeler"): number { return 330; }
export function periodFor(_id = "heeler", salt = 0): number { return 330 * (0.97 + 0.06 * phaseOf(salt, 0.31)); }
export function phaseOf(salt: number, offset = 0): number { return frac(salt * 0.73 + offset); }
/** Where in its bound a dog is, in bounds. `stride` runs quicker with the train by itself: a period that changed with the rush would throw every leg about each time the pace did. */
export function beatOf(stride: number, period: number, salt: number): number {
  return stride / period + phaseOf(salt);
}

function distance(a: readonly [number, number], b: readonly [number, number]): number {
  return Math.hypot(b[0] - a[0], b[1] - a[1]);
}

/** Two-bone inverse kinematics, always on the requested side of the reach. */
export function solveTwoBoneInto(out: Point, hip: Point | readonly [number, number], foot: Point | readonly [number, number], upper: number, lower: number, bendSide = 1): Point {
  const hx = "x" in hip ? hip.x : hip[0];
  const hy = "y" in hip ? hip.y : hip[1];
  const fx = "x" in foot ? foot.x : foot[0];
  const fy = "y" in foot ? foot.y : foot[1];
  const dx = fx - hx;
  const dy = fy - hy;
  const d0 = Math.max(0.001, Math.hypot(dx, dy));
  const d = Math.max(Math.abs(upper - lower) + 0.001, Math.min(upper + lower - 0.001, d0));
  const along = (upper * upper - lower * lower + d * d) / (2 * d);
  const across = Math.sqrt(Math.max(0, upper * upper - along * along)) * bendSide;
  const nx = -dy / d0;
  const ny = dx / d0;
  out.x = hx + dx * (along / d) + nx * across;
  out.y = hy + dy * (along / d) + ny * across;
  return out;
}

export function solveTwoBone(hip: Point | readonly [number, number], foot: Point | readonly [number, number], upper: number, lower: number, bendSide = 1): Point {
  return solveTwoBoneInto({ x: 0, y: 0 }, hip, foot, upper, lower, bendSide);
}

function targetFor(leg: LegRest, u: number, rush: number): FootState {
  const out: FootState = { x: leg.foot[0], y: leg.foot[1], contact: false, folded: 0 };
  footInto(out, u, leg.path, rush);
  const h = leg.hip;
  const dx = out.x - h[0];
  const dy = out.y - h[1];
  const d = Math.max(0.001, Math.hypot(dx, dy));
  const length = distance(leg.hip, leg.knee) + distance(leg.knee, leg.foot);
  const min = length * 0.72;
  const max = length * 0.98;
  if (out.contact) {
    // A carrying paw stays on one horizontal rail. Clamp only its horizontal
    // reach so the level contact never turns into a small vertical slide.
    const vertical = Math.abs(dy);
    const lo = Math.sqrt(Math.max(0, min * min - vertical * vertical));
    const hi = Math.sqrt(Math.max(0, max * max - vertical * vertical));
    out.x = h[0] + Math.sign(dx || 1) * Math.max(lo, Math.min(hi, Math.abs(dx)));
    out.y = leg.path.ground;
  } else {
    const clamped = Math.max(min, Math.min(max, d));
    out.x = h[0] + dx * clamped / d;
    out.y = Math.max(h[1] + 4, h[1] + dy * clamped / d);
  }
  return out;
}

export function legPose(name: LegName, u: number, rush = 0): LegPose {
  const leg = HEELER_LEGS.find((x) => x.name === name)!;
  const foot = targetFor(leg, u, rush);
  const upper = distance(leg.hip, leg.knee);
  const lower = distance(leg.knee, leg.foot);
  const solved = solveTwoBone(leg.hip, foot, upper, lower, leg.side);
  const baseUpper = Math.atan2(leg.knee[1] - leg.hip[1], leg.knee[0] - leg.hip[0]);
  const baseLower = Math.atan2(leg.foot[1] - leg.knee[1], leg.foot[0] - leg.knee[0]);
  const upperNow = Math.atan2(solved.y - leg.hip[1], solved.x - leg.hip[0]);
  const lowerNow = Math.atan2(foot.y - solved.y, foot.x - solved.x);
  const rawHip = wrap(upperNow - baseUpper);
  const hipTurn = Math.max(-45 * DEG, Math.min(45 * DEG, rawHip));
  // The knee has one permitted folding side. Move the knee onto the clamped
  // upper bone before applying the lower-bone limit, instead of allowing IK to
  // choose the mirror solution when a short leg cannot reach a free target.
  const knee: Point = {
    x: leg.hip[0] + upper * Math.cos(baseUpper + hipTurn),
    y: leg.hip[1] + upper * Math.sin(baseUpper + hipTurn),
  };
  const lowerClamped = wrap(Math.atan2(foot.y - knee.y, foot.x - knee.x) - baseLower - hipTurn);
  const stifleTurn = Math.max(-70 * DEG, Math.min(30 * DEG, lowerClamped));
  // The paw's drawn angle follows the lower bone and stays within a small turn.
  const pawTurn = Math.max(-40 * DEG, Math.min(40 * DEG, stifleTurn));
  return { hip: { x: leg.hip[0], y: leg.hip[1] }, knee, foot, hipTurn, stifleTurn, pawTurn };
}

export function allLegPoses(u: number, rush = 0): Readonly<Record<LegName, LegPose>> {
  return {
    farFore: legPose("farFore", u, rush),
    nearFore: legPose("nearFore", u, rush),
    farHind: legPose("farHind", u, rush),
    nearHind: legPose("nearHind", u, rush),
  };
}

export const TWO_PI = TAU;
