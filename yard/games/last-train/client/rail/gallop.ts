// A dog's gallop, in the px of its painting: how its back bends and where its four legs stand at each moment of a bound.
// runner.ts lays the cut painting (art/runners.py) on it. Hind paws, flight, fore paws, flight: 0 is the moment the first
// hind paw comes down.

export type Leg = "farFore" | "nearFore" | "farHind" | "nearHind";
export type To = { x: number; y: number };
export type Move = (x: number, y: number, to: To) => void;

/** One bound, in ms of `Travel.stride`. */
export const BOUND_MS = 380;
/** How fast the ground passes at the cruise, in px of the painting for each ms of `stride`. */
export const GROUND = 1.27;

type Step = {
  /** Its joints as painted: the shoulder or hip, the elbow or hock, and the paw. */
  readonly hip: readonly [number, number];
  readonly knee: readonly [number, number];
  readonly paw: readonly [number, number];
  /** When it comes down, how long it carries, and where it comes down. */
  readonly down: number;
  readonly holds: number;
  readonly front: number;
  /** How much lower than painted it stands, and how high it is lifted as it comes forward. */
  readonly drop: number;
  readonly lift: number;
};
/** Paws stand on two lines, the far pair's a little up the ground. */
export const LEGS: Readonly<Record<Leg, Step>> = {
  farHind: { hip: [805, 425], knee: [800, 525], paw: [735, 572], down: 0, holds: 0.26, front: 685, drop: 0, lift: 72 },
  nearHind: { hip: [880, 385], knee: [975, 485], paw: [975, 575], down: 0.05, holds: 0.26, front: 782, drop: 4, lift: 66 },
  farFore: { hip: [452, 420], knee: [400, 492], paw: [335, 540], down: 0.46, holds: 0.24, front: 340, drop: 26, lift: 66 },
  nearFore: { hip: [622, 388], knee: [598, 508], paw: [545, 582], down: 0.55, holds: 0.24, front: 515, drop: 0, lift: 62 },
};
/** The body's middle, which it pitches about. */
const MIDDLE = [650, 430] as const;
const DEG = Math.PI / 180;

const frac = (u: number): number => u - Math.floor(u);
const smooth = (u: number): number => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
/** A hill that is 0 at `a` and at `b`, round the bound. */
const hill = (u: number, a: number, b: number): number => {
  const t = frac(u - a) / (b - a);
  return t >= 1 ? 0 : Math.sin(t * Math.PI);
};
/** A soft hill, no corner at its feet. */
const swell = (u: number, a: number, b: number): number => hill(u, a, b) ** 2;

/** Where in its bound a dog is, in bounds; `stride` itself runs quicker with the train. Each has its own step. */
export const beatOf = (stride: number, salt: number): number => stride / (BOUND_MS * (0.97 + 0.06 * frac(salt * 7.31))) + frac(salt * 0.73);

/** How high the body flies: over the stretch, and higher over the gather. */
export const flies = (u: number, rush = 0): number => (42 * hill(u, 0.31, 0.46) + 60 * hill(u, 0.8, 1)) * (1 + 0.2 * rush);

/** 1 where the back is arched and the paws are gathered under it, -1 where it is stretched out. */
export const gather = (u: number): number => Math.cos((frac(u) - 0.93) * 2 * Math.PI);

/** The body at `u`: bent, pitched and sunk under its weight, as a map of the painting. */
export function body(u: number, rush = 0): Move {
  const g = gather(u) * (1 + 0.15 * rush);
  // Nose up as the hind legs push off, down as the fore legs take the weight.
  const pitch = (7 * swell(u, 0.06, 0.46) - 6 * swell(u, 0.46, 0.9)) * DEG;
  const sink = 14 * swell(u, 0, 0.32) + 12 * swell(u, 0.46, 0.8);
  const cos = Math.cos(pitch);
  const sin = Math.sin(pitch);
  const late = gather(u - 0.1);
  return (x, y, to) => {
    let px = x;
    let py = y;
    // Ears lie back as he stretches; the boot and the tag swing after.
    const head = smooth((560 - x) / 130) * smooth((430 - y) / 120);
    if (y < 200) [px, py] = turned(px, py, 430, 200, 9 * DEG * -late * smooth((200 - y) / 120) * smooth((x - 300) / 60));
    if (x < 340) [px, py] = turned(px, py, 345, 290, 6 * DEG * gather(u - 0.22) * smooth((340 - x) / 70));
    const tag = smooth((x - 445) / 10) * smooth((505 - x) / 10) * smooth((y - 412) / 30) * smooth((505 - y) / 6);
    if (tag > 0) [px, py] = turned(px, py, 474, 415, 8 * DEG * gather(u - 0.3) * tag);
    // The back: arched and short, or long and a little hollow, one curve from the shoulder to the tail.
    const along = (px - MIDDLE[0]) * (1 - 0.065 * g);
    const rear = smooth((px - 560) / 380);
    const arch = Math.sin(Math.PI * Math.min(1, Math.max(0, (px - 520) / 430)));
    px = MIDDLE[0] + along - 26 * Math.max(0, g) * rear - 10 * g * -head * 1.2;
    py += -(g > 0 ? 36 : 10) * g * arch + 12 * g * rear + 6 * -g * head;
    // The head takes half of the pitch back.
    const own = -0.5 * pitch * head;
    if (head > 0) [px, py] = turned(px, py, 520, 330, own);
    const dx = px - MIDDLE[0];
    const dy = py - MIDDLE[1];
    to.x = MIDDLE[0] + dx * cos - dy * sin;
    to.y = MIDDLE[1] + dx * sin + dy * cos + sink;
  };
}

function turned(x: number, y: number, cx: number, cy: number, by: number): [number, number] {
  const c = Math.cos(by);
  const s = Math.sin(by);
  return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
}

export type Foot = To & { stands: boolean; folds: number };
/** Where a paw is at `u`: on the ground it goes back with it, and in the air it folds and comes forward again, faster. */
export function foot(leg: Leg, u: number, rush = 0): Foot {
  const { down, holds, front, paw, drop, lift } = LEGS[leg];
  // At a highball the ground outruns any leg: it carries for less of the bound, and reaches further.
  const hold = holds - 0.09 * rush;
  const far = GROUND * BOUND_MS * holds * (1 + 0.12 * rush);
  const from = front - 0.06 * rush * far;
  const at = frac(u - down);
  const ground = paw[1] + drop;
  if (at < hold) return { x: from + (far * at) / hold, y: ground, stands: true, folds: 0 };
  const t = (at - hold) / (1 - hold);
  // It leaves and meets the ground at the ground's own speed, or as near as looks well.
  const v = 2.1 * far;
  const [a, b, c, d] = [2 * t ** 3 - 3 * t * t + 1, t ** 3 - 2 * t * t + t, -2 * t ** 3 + 3 * t * t, t ** 3 - t * t];
  const folds = Math.sin(Math.PI * t);
  return { x: a * (from + far) + b * v + c * from + d * v, y: ground - lift * folds ** 0.9, stands: false, folds };
}

/** A leg at `u`: how far hip, knee and paw are turned from the painting, and where the bent back has taken the hip. */
export function pose(leg: Leg, u: number, rush: number, back: Move): { hip: To; turns: readonly [number, number, number] } {
  const { hip: h, knee: k, paw: p } = LEGS[leg];
  const hip = { x: 0, y: 0 };
  back(h[0], h[1], hip);
  const at = foot(leg, u, rush);
  const upper = Math.hypot(k[0] - h[0], k[1] - h[1]);
  const lower = Math.hypot(p[0] - k[0], p[1] - k[1]);
  let dx = at.x - hip.x;
  let dy = at.y - hip.y;
  const reach = Math.hypot(dx, dy);
  const d = Math.min(0.985 * (upper + lower), Math.max(0.68 * (upper + lower), reach));
  dx *= d / reach;
  dy *= d / reach;
  // It folds the way it is painted.
  const side = Math.sign((k[0] - h[0]) * (p[1] - h[1]) - (k[1] - h[1]) * (p[0] - h[0]));
  const inner = Math.acos(Math.max(-1, Math.min(1, (upper * upper + d * d - lower * lower) / (2 * upper * d))));
  const upperNow = Math.atan2(dy, dx) - side * inner;
  const kx = upper * Math.cos(upperNow);
  const ky = upper * Math.sin(upperNow);
  const lowerNow = Math.atan2(dy - ky, dx - kx);
  const near = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));
  const one = near(upperNow - Math.atan2(k[1] - h[1], k[0] - h[0]));
  const two = near(lowerNow - Math.atan2(p[1] - k[1], p[0] - k[0]) - one);
  // A paw that carries lies nearly flat; one in the air hangs.
  return { hip, turns: [one, two, -(one + two) * (at.stands ? 0.8 : 0.8 - 0.5 * at.folds) - 26 * DEG * at.folds] };
}

/** Half the length over which the paint bends at each joint, and where the paw begins to turn. */
const REACH = { knee: 24, ankle: 14 } as const;
/** Where the paint bends at a knee, and which way the leg goes on from it: a haunch's underside stays with the haunch. */
const BENDS: Readonly<Partial<Record<Leg, readonly [x: number, y: number, dx: number, dy: number]>>> = { nearHind: [962, 494, 0.6, 0.8], farHind: [775, 526, -0.05, 1] };
export const ANKLES: Readonly<Record<Leg, readonly [number, number]>> = { farFore: [368, 524], nearFore: [572, 556], farHind: [768, 552], nearHind: [985, 548] };

/** A leg's paint: turned at the hip, bent at the knee and at the ankle, each joint carrying all that hangs on it. */
export function limb(leg: Leg, u: number, rush: number, back: Move): Move {
  const { hip: h, knee: k, paw: p } = LEGS[leg];
  const { hip, turns } = pose(leg, u, rush, back);
  const joints = [[k, p, turns[1], REACH.knee], [ANKLES[leg], p, turns[2], REACH.ankle]] as const;
  const c0 = Math.cos(turns[0]);
  const s0 = Math.sin(turns[0]);
  return (x, y, to) => {
    let px = x;
    let py = y;
    // From the paw up, so that each joint is still where it is painted when it bends.
    for (let i = 1; i >= 0; --i) {
      const [j, next, by, reach] = joints[i]!;
      const from = i === 0 ? h : k;
      const at = i === 0 ? BENDS[leg] : undefined;
      // Across the joint: the line between the bone above it and the bone below.
      const ax = (j[0] - from[0]) / Math.hypot(j[0] - from[0], j[1] - from[1]) + (next[0] - j[0]) / Math.hypot(next[0] - j[0], next[1] - j[1]);
      const ay = (j[1] - from[1]) / Math.hypot(j[0] - from[0], j[1] - from[1]) + (next[1] - j[1]) / Math.hypot(next[0] - j[0], next[1] - j[1]);
      const n = Math.hypot(ax, ay);
      const past = at ? (x - at[0]) * at[2] + (y - at[1]) * at[3] : ((x - j[0]) * ax + (y - j[1]) * ay) / n;
      const w = smooth((past + reach) / (2 * reach));
      if (w > 0) [px, py] = turned(px, py, j[0], j[1], by * w);
    }
    const dx = px - h[0];
    const dy = py - h[1];
    to.x = hip.x + dx * c0 - dy * s0;
    to.y = hip.y + dx * s0 + dy * c0;
  };
}
