// Where the three things of a cove stand on the glass, for the page that asks and for the scene that is asked about: the
// bed, the lantern with Pip by it, and the bench, each over its board. In the glass's units: five high, 0 in the middle.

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
  3: { sits: { by: "lamp", x: -0.1, y: -0.07, size: 0.93 }, sleeps: { by: "bed", x: -0.46, y: 0.06, size: 0.68 }, works: { by: "bench", x: -0.65, y: 0.35, size: 0.71 } },
};

/** One of them on the glass, `half` to each side. */
export function seatOn(place: string, half: number, does: "sits" | "sleeps" | "works"): { readonly x: number; readonly y: number; readonly size: number } {
  const act = Number(place.at(-1)) as 1 | 2 | 3, seat = SEATS[act][does];
  return { x: planOf(half, act)[seat.by] + seat.x, y: seat.y, size: seat.size };
}
