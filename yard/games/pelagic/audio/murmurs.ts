// What is heard of a place she stops at while she does nothing (cues.ts `MURMURS`; patches.ts draws them): one small sound
// of what lives there, now and then of the sea beyond it.

import type { Murmur } from "./cues.ts";

/** Each kind of place, and what is heard there, as often as it stands here. */
export const HEARD_AT = {
  shop: ["place.picks", "place.nips", "place.picks", "place.jaw", "place.bubbles", "place.whale"],
  rest: ["place.sleeps", "place.bubbles", "place.sleeps", "place.hoop", "place.whale"],
  treasure: ["place.settles", "place.old", "place.bubbles", "place.settles", "place.whale"],
  unknown: ["place.bubbles", "place.whale", "place.bubbles"],
} as const satisfies Readonly<Record<string, readonly Murmur[]>>;
export type PlaceKind = keyof typeof HEARD_AT;

/** Between one and the next, in ms; the first comes sooner, so that who stays a moment hears where he is. */
export const APART = [8000, 15000] as const;
export const FIRST = [3500, 7000] as const;

export type Heard = { readonly sound: Murmur; readonly rate: number; /** How long after the one before it. */ readonly after: number };
/** What is heard at a place, one after another, no sound twice running and no gap like the last. `chance`: 0 to 1, anew each time. */
export function* murmurs(kind: PlaceKind, chance: () => number): Generator<Heard, never> {
  const of: readonly Murmur[] = HEARD_AT[kind];
  let last: Murmur | null = null;
  for (let [from, to]: readonly [number, number] = FIRST; ; [from, to] = APART) {
    const some = of.filter((s) => s !== last);
    last = some[Math.floor(chance() * some.length)]!;
    yield { sound: last, rate: 0.93 + 0.14 * chance(), after: from + (to - from) * chance() };
  }
}
