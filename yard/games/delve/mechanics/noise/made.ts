// What a Work's events add to the fight's noise, one after another. The rules sum it as the Work ends (index.ts `hear`),
// and the page as each comes (client/heard.ts), so a mark lights for the swing that made it.

import type { NoiseTuningAll } from "./tuning.ts";

/** What of a Work's noise the dark does not hear: so many digs yet (Mossy Cairn), so much of it, in units, and whether its rings (Rings of Felt). */
export type Deaf = { readonly digs: number; readonly less: number; readonly rings: boolean };
export const HEARS_ALL: Deaf = { digs: 0, less: 0, rings: false };

/** The course's events that add to the noise or take from it. */
export const SOUNDING = ["dug", "rang", "hushed"] as const;
export type Sounding = { readonly ev: string; readonly n: number };

/** The noise of `events` so far, in units, and the rings' share of it. */
export function made(t: Pick<NoiseTuningAll, "unit" | "ore" | "ring">, events: readonly Sounding[], deaf: Deaf): { readonly units: number; readonly rings: number } {
  let units = 0, rings = 0, quiet = deaf.digs;
  for (const ev of events) {
    if (ev.ev === "dug" && ev.n > 0 && quiet > 0) quiet -= 1;
    else if (ev.ev === "dug") units += ev.n * t.ore;
    else if (ev.ev === "rang" && !deaf.rings) rings += ev.n * t.ring;
    else if (ev.ev === "hushed") units -= ev.n * t.unit;
  }
  const all = units + rings;
  return { units: Math.max(Math.min(0, all), all - deaf.less), rings };
}
