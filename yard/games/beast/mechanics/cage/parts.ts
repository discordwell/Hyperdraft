// A nerve in parts (the Hard tuning, 2026-12-22; types.ts `ThingData.parts`): the Doorman Unlocked's "Past, present,
// future, all are one in me" (LN696) as a rule. His nerve is so many equal parts, and his cards' Fright takes at most one
// of them in a turn, so a drawing deck's one great turn does not run him in, and a deck that sees five cards a turn, which
// takes less than a part a turn, never meets the limit. A door's Fright (rules.ts `frightenShort`) is no card's and lands
// past it. Read by every way a card's Fright lands on nerve: rules.ts `frighten`, and Creeped Out's (ops/dread.ts `land`).

import type { CagePort, CageState, ThingView } from "../types.ts";
import { key } from "../types.ts";

/** One part of a thing's nerve, rounded up; all of it for a thing whose nerve is whole. */
export const partOf = (th: Pick<ThingView, "nerve" | "parts">): number => (th.parts === undefined ? th.nerve : Math.ceil(th.nerve / th.parts));

/** The Fright his cards may still land on a loose thing's nerve this turn; no limit for a thing whose nerve is whole. */
export const partLeft = (s: CageState, th: ThingView): number => (th.parts === undefined ? Number.POSITIVE_INFINITY : Math.max(0, partOf(th) - (s.given?.[key(th.uid)] ?? 0)));

/** What of a card's `n` Fright lands on a thing now: counted against its part, and said once a turn, as the part goes. */
export function withinPart(s: CageState, port: CagePort, th: ThingView, n: number): number {
  if (th.parts === undefined || th.left <= 0) return n;
  const room = partLeft(s, th);
  const lands = Math.min(n, room);
  (s.given ??= {})[key(th.uid)] = (s.given[key(th.uid)] ?? 0) + lands;
  if (room > 0 && lands === room && th.left > lands) port.emit("part", lands, th.uid);
  return lands;
}
