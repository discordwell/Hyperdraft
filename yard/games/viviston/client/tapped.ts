// What a finger's tap on the map means.

/** So long, ms, the sheet of a stop stands there before a press sets out: nobody has read it sooner, and a tap too many comes within half of that. Whoever knows the way was refused at 580 (2026-12-27). */
export const UNREAD = 400;
/**
 * `open`: the stop whose sheet stands there. `under`: the stop that the finger is on, or on its ships. `ms`: for so long that sheet has stood.
 * With a sheet open a tap on anything else of the map puts that away and does no more. Somebody meant to put one away on what looked like empty map; it was the fight beside it, whose sheet opened with its
 * "Go" in the same place, the next tap fell on that, and four days were gone (found by a player, 2026-12-26). Squarely on another stop (`on`) it is meant for that one: whoever compared two of them had
 * to tap each twice (a player, 2026-12-28).
 */
export const tapOn = (open: string | null, under: string | null, ms: number, on = false): "looks" | "closes" | "goes" | null =>
  open === null ? (under === null ? null : "looks") : under !== open ? (under !== null && on ? "looks" : "closes") : ms < UNREAD ? null : "goes";
