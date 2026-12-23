// The heeler's bound. This module has no Pixi imports. Body bend, foot contact,
// and the shared lift are pure painting-space functions used by runner.ts and Ride.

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
  readonly upper: number;
  readonly lower: number;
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
export const GROUND = 1.27;
export const BOUND_MS = 380;
const frac = (u: number): number => u - Math.floor(u);
const smooth = (u: number): number => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const wrap = (a: number): number => {
  let v = a;
  while (v <= -Math.PI) v += TAU;
  while (v > Math.PI) v -= TAU;
  return v;
};
const parabola = (u: number, a: number, b: number): number => u <= a || u >= b ? 0 : Math.sin(Math.PI * (u - a) / (b - a));
const rushEase = (rush: number): number => smooth(Math.max(0, Math.min(1, rush)));

// At rest the stance is exactly the supplied .00-.27/.05-.32 and
// .46-.72/.56-.80. Rush shortens each stance to .16 and lengthens its reach.
export const HEELER_FEET: readonly FootSpec[] = [
  { phase: 0.46, front: 235, back: 360, ground: 584, lift: 82, stance: 0.26 },
  { phase: 0.56, front: 300, back: 421, ground: 598, lift: 84, stance: 0.26 },
  { phase: 0.00, front: 570, back: 695, ground: 584, lift: 82, stance: 0.27 },
  { phase: 0.05, front: 640, back: 765, ground: 598, lift: 84, stance: 0.27 },
];

// These are the painted roots and directions. The lengths include the hidden
// shoulder or haunch that is carried behind the body at the cut.
export const HEELER_LEGS: readonly LegRest[] = [
  { name: "farFore", hip: [380, 430], knee: [330, 505], foot: [350, 560], upper: 110, lower: 105, side: -1, path: HEELER_FEET[0]! },
  { name: "nearFore", hip: [610, 410], knee: [535, 500], foot: [520, 590], upper: 195, lower: 175, side: -1, path: HEELER_FEET[1]! },
  { name: "farHind", hip: [760, 400], knee: [745, 500], foot: [750, 580], upper: 151, lower: 120, side: -1, path: HEELER_FEET[2]! },
  { name: "nearHind", hip: [880, 370], knee: [920, 480], foot: [980, 590], upper: 182, lower: 165, side: -1, path: HEELER_FEET[3]! },
];

const PROBE: FootState = { x: 0, y: 0, contact: false, folded: 0 };

export function stanceOf(foot: FootSpec, rush: number): number {
  return foot.stance + (0.16 - foot.stance) * rushEase(rush);
}
export function reachOf(foot: FootSpec, rush: number): readonly [number, number] {
  const centre = (foot.front + foot.back) / 2;
  const half = (foot.back - foot.front) * (1 + 0.2 * rushEase(rush)) / 2;
  return [centre - half, centre + half];
}

/** A carrying paw travels straight back at one height. The swing folds under. */
export function footInto(out: FootState, u: number, foot: FootSpec, rush = 0): FootState {
  const q = frac(u - foot.phase);
  const stance = stanceOf(foot, rush);
  const [front, back] = reachOf(foot, rush);
  if (q < stance) {
    const t = q / stance;
    out.x = front + (back - front) * t;
    out.y = foot.ground;
    out.contact = true;
    out.folded = 0;
    return out;
  }
  const t = (q - stance) / (1 - stance);
  const eased = smooth(t);
  out.x = back + (front - back) * eased;
  // The fetlock hangs behind and down while the knee folds, then reaches forward.
  out.y = foot.ground - foot.lift * Math.sin(Math.PI * t) + 10 * Math.sin(Math.PI * t) ** 2;
  out.contact = false;
  out.folded = Math.sin(Math.PI * t);
  return out;
}

function stanceSink(u: number, rush: number): number {
  let sink = 0;
  for (const foot of HEELER_FEET) {
    const q = frac(u - foot.phase);
    const stance = stanceOf(foot, rush);
    if (q < stance) sink = Math.min(sink, -14 * Math.sin(Math.PI * q / stance));
  }
  return sink;
}

/** The height is shared by the stage and rig. The two flight peaks are 34 and 52 px. */
export function bodyLift(u: number, _feet: readonly FootSpec[] = HEELER_FEET, rush = 0): number {
  const q = frac(u);
  const stretched = 34 * parabola(q, 0.32, 0.46);
  const gathered = 52 * (q >= 0.80 ? Math.sin(Math.PI * (q - 0.80) / 0.20) : 0);
  return Math.max(stretched, gathered) + stanceSink(q, rush);
}

export function boundPose(u: number, rush = 0): BoundPose {
  const q = frac(u);
  const hindPush = parabola(q, 0.08, 0.37);
  const foreLoad = parabola(q, 0.47, 0.74);
  return { lift: bodyLift(q, HEELER_FEET, rush), pitch: (5 * hindPush - 4 * foreLoad) * DEG };
}

/** Bend a painting-space point through the gathered or stretched spine. */
export function bendPoint(out: Point, x: number, y: number, u: number, rush = 0): Point {
  const q = frac(u);
  const stretched = parabola(q, 0.32, 0.46);
  const gathered = q >= 0.80 ? Math.sin(Math.PI * (q - 0.80) / 0.20) : 0;
  const body = stretched - gathered;
  const scale = 1 + 0.06 * body;
  const tail = smooth((x - 720) / 220);
  const head = 1 - smooth((x - 500) / 180);
  const archGather = -26 * gathered * Math.exp(-((x - 720) ** 2) / 38000);
  const hollowStretch = 8 * stretched * Math.exp(-((x - 720) ** 2) / 52000);
  out.x = 620 + (x - 620) * scale + (30 * body) * tail + 16 * stretched * head;
  out.y = y + archGather + hollowStretch + 30 * gathered * tail + 8 * stretched * head;
  return out;
}

export function cycleLift(u: number, rush = 0, _slow = false, _id?: string): number {
  return boundPose(u, rush).lift;
}
export function feetFor(_id = "heeler"): readonly FootSpec[] { return HEELER_FEET; }
export function periodOf(_id = "heeler"): number { return BOUND_MS; }
export function periodFor(_id = "heeler", salt = 0): number { return BOUND_MS * (0.97 + 0.06 * phaseOf(salt, 0.31)); }
export function phaseOf(salt: number, offset = 0): number { return frac(salt * 0.73 + offset); }
export function beatOf(stride: number, period: number, salt: number): number { return stride / period + phaseOf(salt); }

function distance(a: readonly [number, number], b: readonly [number, number]): number { return Math.hypot(b[0] - a[0], b[1] - a[1]); }

/** Two-bone inverse kinematics on the requested side of the reach. */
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
export function solveTwoBone(hip: Point | readonly [number, number], foot: Point | readonly [number, number], upper: number, lower: number, bendSide = 1): Point { return solveTwoBoneInto({ x: 0, y: 0 }, hip, foot, upper, lower, bendSide); }

function targetFor(leg: LegRest, u: number, rush: number): FootState {
  const out: FootState = { x: leg.foot[0], y: leg.foot[1], contact: false, folded: 0 };
  footInto(out, u, leg.path, rush);
  const h = leg.hip;
  const dx = out.x - h[0];
  const dy = out.y - h[1];
  const length = leg.upper + leg.lower;
  const min = length * 0.72;
  const max = length * 0.98;
  // Clamp every target to the painted limb's reachable annulus while retaining
  // the measured height. The stance endpoints are chosen so this never moves
  // a carrying paw off its measured ground path.
  const vertical = Math.abs(dy);
  const hi = Math.sqrt(Math.max(0, max * max - vertical * vertical));
  // Every heeler leg reaches to the running-left side of its hip. Keeping that
  // side fixed avoids an angle wrap when a folded target passes directly under
  // the hip at highball.
  if (out.contact) {
    const lo = Math.sqrt(Math.max(0, min * min - vertical * vertical));
    out.x = h[0] - Math.max(lo, Math.min(hi, Math.abs(dx)));
    out.y = leg.path.ground;
  } else {
    const d = Math.max(0.001, Math.hypot(dx, dy));
    const reach = Math.max(min, Math.min(max, d));
    out.x = h[0] + (dx * reach) / d;
    out.y = Math.max(h[1] + 4, h[1] + (dy * reach) / d);
  }
  return out;
}

export function legPose(name: LegName, u: number, rush = 0): LegPose {
  const base = HEELER_LEGS.find((x) => x.name === name)!;
  const hip = { x: 0, y: 0 };
  const baseKnee = { x: 0, y: 0 };
  const baseFoot = { x: 0, y: 0 };
  bendPoint(hip, base.hip[0], base.hip[1], u, rush);
  bendPoint(baseKnee, base.knee[0], base.knee[1], u, rush);
  bendPoint(baseFoot, base.foot[0], base.foot[1], u, rush);
  const foot = targetFor({ ...base, hip: [hip.x, hip.y], knee: [baseKnee.x, baseKnee.y], foot: [baseFoot.x, baseFoot.y] }, u, rush);
  const upper = base.upper;
  const lower = base.lower;
  const solved = solveTwoBone(hip, foot, upper, lower, base.side);
  const baseUpper = Math.atan2(baseKnee.y - hip.y, baseKnee.x - hip.x);
  const baseLower = Math.atan2(baseFoot.y - baseKnee.y, baseFoot.x - baseKnee.x);
  const rawHip = wrap(Math.atan2(solved.y - hip.y, solved.x - hip.x) - baseUpper);
  const hipTurn = Math.max(-45 * DEG, Math.min(45 * DEG, rawHip));
  const knee = { x: hip.x + upper * Math.cos(baseUpper + hipTurn), y: hip.y + upper * Math.sin(baseUpper + hipTurn) };
  const lowerRaw = wrap(Math.atan2(foot.y - knee.y, foot.x - knee.x) - baseLower - hipTurn);
  const stifleTurn = Math.max(-70 * DEG, Math.min(30 * DEG, lowerRaw));
  return { hip, knee, foot, hipTurn, stifleTurn, pawTurn: Math.max(-40 * DEG, Math.min(40 * DEG, stifleTurn)) };
}
export function allLegPoses(u: number, rush = 0): Readonly<Record<LegName, LegPose>> {
  return { farFore: legPose("farFore", u, rush), nearFore: legPose("nearFore", u, rush), farHind: legPose("farHind", u, rush), nearHind: legPose("nearHind", u, rush) };
}
export const TWO_PI = TAU;
