// Where the three things of a cove stand on the glass, for the page that asks and for the scene that is asked about: the
// bed, the lantern with Pip by it, and the bench, each over its board. In the glass's units: five high, 0 in the middle.

export type CovePlan = { readonly bed: number; readonly lamp: number; readonly bench: number };
/** By how wide the glass is to each side: a narrow desk, a wide one, a phone. */
const PLANS: readonly (readonly [half: number, plan: CovePlan])[] = [
  [4, { bed: -1.98, lamp: 0.08, bench: 2.13 }],
  [4.625, { bed: -2.29, lamp: 0.09, bench: 2.47 }],
  [5.41, { bed: -2.62, lamp: 0.45, bench: 3.45 }],
];
export function planOf(half: number): CovePlan {
  const n = PLANS.findIndex(([h]) => h >= half), [b, to] = PLANS[n < 0 ? PLANS.length - 1 : n]!, [a, from] = PLANS[Math.max(0, (n < 0 ? PLANS.length : n) - 1)]!, k = b === a ? 1 : (half - a) / (b - a), at = (x: keyof CovePlan) => from[x] + (to[x] - from[x]) * k;
  return n < 0 ? to : { bed: at("bed"), lamp: at("lamp"), bench: at("bench") };
}

/** Pip in it: his middle on the glass, across from the lantern, the bed or the bench, and how high; and his size, all of him. */
export type Seat = { readonly by: keyof CovePlan; readonly x: number; readonly y: number; readonly size: number };
export const SEATS: Readonly<Record<1 | 2 | 3, { readonly sits: Seat; readonly sleeps: Seat; readonly works: Seat }>> = {
  1: { sits: { by: "lamp", x: -0.16, y: -0.56, size: 1.12 }, sleeps: { by: "bed", x: -0.5, y: -0.35, size: 0.95 }, works: { by: "bench", x: -1.0, y: -0.42, size: 1.0 } },
  2: { sits: { by: "lamp", x: 0, y: -0.52, size: 0.95 }, sleeps: { by: "bed", x: -0.5, y: -0.35, size: 0.95 }, works: { by: "bench", x: -1.0, y: -0.42, size: 0.95 } },
  3: { sits: { by: "lamp", x: 0, y: -0.52, size: 0.95 }, sleeps: { by: "bed", x: -0.5, y: -0.35, size: 0.95 }, works: { by: "bench", x: -1.0, y: -0.42, size: 0.95 } },
};

/** One of them on the glass, `half` to each side. */
export function seatOn(place: string, half: number, does: "sits" | "sleeps" | "works"): { readonly x: number; readonly y: number; readonly size: number } {
  const seat = SEATS[Number(place.at(-1)) as 1 | 2 | 3][does];
  return { x: planOf(half)[seat.by] + seat.x, y: seat.y, size: seat.size };
}
