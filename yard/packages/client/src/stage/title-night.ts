// What happens on the title's street by itself, by the clock alone: one small thing at a time, with quiet between. A car
// goes by behind us and its lamps sweep the street, the marquee's bulbs run round once, birds cross far away, a bulb with a
// loose wire stutters. The wind and the lamp's breath go on under all of them.

/** Seconds from one car to the next, and what comes when. */
export const ROUND = 50;
const COMES = { car: { at: 6, lasts: 5.2 }, run: { at: 17, lasts: 6 }, birds: { at: 27, lasts: 12 }, loose: { at: 43, lasts: 1.7 } } as const;
export type Happens = keyof typeof COMES;

export const HAPPENINGS = Object.keys(COMES) as readonly Happens[];

/** How far into it the street is (0 to 1), or null while it is not on. */
export function into(what: Happens, t: number): number | null {
  const u = ((t % ROUND) - COMES[what].at) / COMES[what].lasts;
  return u >= 0 && u < 1 ? u : null;
}

/** Rises from 0 and falls back to it over a happening's first and last `edge` of its time. */
const comesAndGoes = (u: number, edge: number): number => {
  const k = Math.min(1, u / edge, (1 - u) / edge);
  return k * k * (3 - 2 * k);
};

/** The wind along the street: a light air, and now and then a gust that lifts his coat and lets it fall (radians, against the way he looks). */
export function windAt(t: number): number {
  const gust = Math.max(0, Math.sin(t * 0.43) * Math.sin(t * 0.171 + 1));
  return -(0.02 + 0.012 * Math.sin(t * 1.9) + gust * (0.1 + 0.03 * Math.sin(t * 6.1) + 0.016 * Math.sin(t * 9.7)));
}

/** How far the bell hangs off straight down (radians): it is heavy, so it follows the wind slowly and never far. */
export const bellAt = (t: number): number => 0.011 * Math.sin(t * 1.31) * (0.4 + 0.6 * Math.max(0, Math.sin(t * 0.171 + 1))) - 0.1 * windAt(t - 0.8);

/** How much brighter or darker than painted the marquee's light is. */
export const breathAt = (t: number): number => 0.05 * Math.sin(t * 0.8) + 0.02 * Math.sin(t * 2.3 + 1);

/** The headlights of a car going by behind us: where they are, which way they point (radians right of straight on) and how bright; null with none. */
export function carAt(t: number): { readonly x: number; readonly turn: number; readonly bright: number } | null {
  const u = into("car", t);
  return u === null ? null : { x: -14 + 10 * u, turn: 1.3 * u, bright: 0.62 * comesAndGoes(u, 0.24) };
}

/** The bulb with the loose wire. */
const LOOSE = 9;

/** How lit the marquee's `i`th bulb is, 0 to 1. */
export function bulbAt(i: number, t: number): number {
  const run = into("run", t);
  if (run !== null) {
    // Every third one is out, and the gap goes round.
    const gap = (((i - t * 5) % 3) + 3) % 3;
    return 1 - 0.85 * comesAndGoes(run, 0.12) * Math.max(0, 1 - Math.abs(gap - 1.5) * 1.4);
  }
  const loose = into("loose", t);
  return loose !== null && i === LOOSE ? (Math.sin(loose * 47) * Math.sin(loose * 29) > 0.1 ? 0.12 : 0.9) : 1;
}

/** Where the birds are on their way over: 0 as they come in, 1 as they are gone; null with none. */
export const birdsAt = (t: number): number | null => into("birds", t);
