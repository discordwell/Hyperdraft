// Where the three things of a cove stand on the glass, for the page that asks and for the scene that is asked about: the
// bed, the lantern with Pip by it, and the bench, each over its board. In the glass's units: five high, 0 in the middle.

import type { Friend } from "../../../content/road.ts";

export type CovePlan = { readonly bed: number; readonly lamp: number; readonly bench: number };
/** By how wide the glass is to each side: a narrow desk, a wide one, a phone. */
const PLANS: readonly (readonly [half: number, plan: CovePlan])[] = [
  [4, { bed: -1.98, lamp: 0.08, bench: 2.13 }],
  [4.625, { bed: -2.29, lamp: 0.09, bench: 2.47 }],
  [5.41, { bed: -2.62, lamp: 0.45, bench: 3.45 }],
];
export function planOf(half: number, act: 1 | 2 | 3): CovePlan {
  // In the last act they are close to one another, in the hole of the cliff, which is where road/cove.tsx has it.
  if (act === 3) { const x = half > 5 ? 0.45 : 0.62 - 0.62 * Math.min(1, Math.max(0, (half - 4) / 0.625)); return { bed: x - 0.98, lamp: x, bench: x + 0.98 }; }
  const n = PLANS.findIndex(([h]) => h >= half), [b, to] = PLANS[n < 0 ? PLANS.length - 1 : n]!, [a, from] = PLANS[Math.max(0, (n < 0 ? PLANS.length : n) - 1)]!, k = b === a ? 1 : (half - a) / (b - a), at = (x: keyof CovePlan) => from[x] + (to[x] - from[x]) * k;
  return n < 0 ? to : { bed: at("bed"), lamp: at("lamp"), bench: at("bench") };
}

/** Pip in it: his middle on the glass, across from the lantern, the bed or the bench, and how high; and his size, all of him. */
type Seat = { readonly by: keyof CovePlan; readonly x: number; readonly y: number; readonly size: number };
const SEATS: Readonly<Record<1 | 2 | 3, { readonly sits: Seat; readonly sleeps: Seat; readonly works: Seat }>> = {
  1: { sits: { by: "lamp", x: -0.16, y: -0.43, size: 1.14 }, sleeps: { by: "bed", x: -0.64, y: -0.4, size: 1.04 }, works: { by: "bench", x: -0.86, y: 0.24, size: 1.01 } },
  2: { sits: { by: "lamp", x: -0.16, y: -0.43, size: 1.14 }, sleeps: { by: "bed", x: -0.7, y: -0.38, size: 1.04 }, works: { by: "bench", x: -0.86, y: 0.24, size: 1.01 } },
  3: { sits: { by: "lamp", x: -0.1, y: -0.07, size: 0.93 }, sleeps: { by: "bed", x: -0.46, y: 0.06, size: 0.68 }, works: { by: "bench", x: -0.4, y: 0.35, size: 0.69 } },
};

/** One of them on the glass, `half` to each side. */
export function seatOn(act: 1 | 2 | 3, half: number, does: "sits" | "sleeps" | "works"): { readonly x: number; readonly y: number; readonly size: number } {
  const seat = SEATS[act][does];
  return { x: planOf(half, act)[seat.by] + seat.x, y: seat.y, size: seat.size };
}

/** Where the eye is over the middle of the glass (night.ts `HORIZON`), and how far before it. */
const EYE = { high: 0.3, away: 5 } as const;
/** Where on the glass a cove's water lies, and how deep in it the bed, the lantern and the bench stand. */
const STANDS: Readonly<Record<1 | 2 | 3, { readonly water: number } & Readonly<Record<keyof CovePlan, number>>>> = {
  1: { water: -1.24, bed: -0.5, lamp: -0.2, bench: -0.8 }, 2: { water: -1.24, bed: -0.5, lamp: -0.2, bench: -0.8 }, 3: { water: -1.06, bed: -0.9, lamp: -0.9, bench: -0.9 },
};
export const waterOf = (act: 1 | 2 | 3): number => STANDS[act].water;
/** Where one of the three is in the scene, across. */
export const groupAt = (act: 1 | 2 | 3, half: number, by: keyof CovePlan): number => (planOf(half, act)[by] * (EYE.away - STANDS[act][by])) / EYE.away;

/**
 * The place of a friend (company.ts): what it keeps to; its feet from there, over the water; how it is turned, which way
 * round, and how large; and in the same measure how broad and tall it is, and how high the middle of that. `aside`: so
 * much further across on a phone, where there is more between the three.
 */
export type Sits = { readonly by: keyof CovePlan; readonly at: readonly [x: number, y: number, z: number]; readonly turn: number; readonly turned?: true; readonly size: number; readonly wide: number; readonly tall: number; readonly up: number; readonly aside?: number };
const SITS: Readonly<Record<1 | 2 | 3, Readonly<Record<Friend, Sits>>>> = {
  1: {
    cat: { by: "bed", at: [0.9, 0.8, -0.4], turn: 0.12, turned: true, size: 0.52, wide: 1.1, tall: 0.62, up: 0.26 },
    jelly: { by: "lamp", at: [1.9, 0, -5.3], turn: 0, size: 0.62, wide: 1.5, tall: 1.1, up: 0.15, aside: 1 },
    moth: { by: "lamp", at: [-0.2, 1.77, -0.12], turn: 0, size: 0.21, wide: 0.7, tall: 0.66, up: 0 },
    moths: { by: "bench", at: [0.06, 2.13, -1.1], turn: 0, size: 1, wide: 2.3, tall: 0.62, up: 0.02 },
    crab: { by: "bench", at: [-0.82, 0.19, 0.05], turn: -0.25, size: 0.62, wide: 0.66, tall: 0.6, up: 0.2 },
    letter: { by: "bench", at: [-1.38, 0.865, -0.8], turn: 0, size: 0.5, wide: 0.5, tall: 0.6, up: 0.24 },
  },
  2: {
    cat: { by: "bed", at: [0.86, 0.82, -0.42], turn: 0.12, turned: true, size: 0.52, wide: 1.1, tall: 0.62, up: 0.26 },
    jelly: { by: "lamp", at: [1.8, 0, -5.0], turn: 0, size: 0.66, wide: 1.5, tall: 1.1, up: 0.15, aside: 1 },
    moth: { by: "lamp", at: [-0.2, 1.77, -0.12], turn: 0, size: 0.21, wide: 0.7, tall: 0.66, up: 0 },
    moths: { by: "bench", at: [0.06, 2.17, -1.1], turn: 0, size: 1, wide: 2.3, tall: 0.62, up: 0.02 },
    crab: { by: "bench", at: [-0.66, 0.2, -0.14], turn: -0.25, size: 0.62, wide: 0.66, tall: 0.6, up: 0.2 },
    letter: { by: "bench", at: [-1.38, 0.87, -0.8], turn: 0, size: 0.5, wide: 0.5, tall: 0.6, up: 0.24 },
  },
  3: {
    cat: { by: "bed", at: [0.05, 0.95, -1.5], turn: -0.12, size: 0.4, wide: 0.86, tall: 0.5, up: 0.2 },
    jelly: { by: "lamp", at: [-1.21, 0, -0.45], turn: 0, size: 0.52, wide: 1.12, tall: 0.76, up: 0.16 },
    moth: { by: "lamp", at: [-0.14, 1.72, -0.5], turn: 0, size: 0.21, wide: 0.7, tall: 0.66, up: 0 },
    moths: { by: "bench", at: [-0.18, 1.82, -1.5], turn: 0, size: 0.47, wide: 1.1, tall: 0.5, up: 0.02 },
    crab: { by: "lamp", at: [0.68, 0.53, -0.95], turn: -0.25, size: 0.5, wide: 0.56, tall: 0.56, up: 0.18 },
    letter: { by: "lamp", at: [-0.86, 0.52, -0.9], turn: 0, size: 0.4, wide: 0.44, tall: 0.5, up: 0.19 },
  },
};
export const sitsAt = (act: 1 | 2 | 3, who: Friend): Sits => SITS[act][who];
/** Where it is in the scene, across. */
export const sitsAcross = (act: 1 | 2 | 3, half: number, who: Friend): number => { const { by, at, aside = 0 } = SITS[act][who]; return groupAt(act, half, by) + at[0] + (half > 5 ? aside : 0); };
/** Where a friend is seen on a glass `half` wide to each side: its middle, and how large, for the page's button over it. */
export function friendOn(act: 1 | 2 | 3, half: number, who: Friend): { readonly x: number; readonly y: number; readonly w: number; readonly h: number } {
  const { at: [, y, z], wide, tall, up } = SITS[act][who], k = EYE.away / (EYE.away - z);
  return { x: sitsAcross(act, half, who) * k, y: EYE.high + (y + up + waterOf(act) - EYE.high) * k, w: wide * k, h: tall * k };
}
