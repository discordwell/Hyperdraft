// How a dare is judged (synthesis 6, 13.2; LN248), a pure function of the dare and this turn's marks (types.ts
// `TurnMark`, the cage's `marks`, read through `turnMarks`). Owned by the T4 unit "dare": the signatures are the
// architect's.
//
// A dare is judged by the first mark at its `from` place or after it: a door of at least its bet wins it, a smaller door
// loses it, a burst loses it; with no such mark it stays open. So of two doors after a dare in one turn the first judges
// it, and a door shut before it was taken never does. A door in the middle of a turn is a mark like any (Slam the Door,
// A Hundred Days' cell of one); Slam the Door on an empty cage or short bars shuts nothing and leaves no mark (LN249).
// A tight dare (2026-12-22, Double Dare) is won by a door the bars held with its bet to spare or fewer, whatever it shuts
// on, and lost by any other.
// A dare on a clean break is won by what clean.ts says, and one on an empty hand by what empty.ts says.

import type { OpenDare, TurnMark, Verdict } from "../types.ts";
import { cleanDoor } from "./clean.ts";
import { emptyDoor } from "./empty.ts";

/** One dare's verdict by this turn's marks. */
export function judge(d: OpenDare, marks: readonly TurnMark[]): Verdict {
  const mark = marks[d.from];
  if (mark === undefined) return "open";
  if (mark.kind !== "door") return "lost";
  if (d.tight === true) return mark.spare !== undefined && mark.spare <= d.bet ? "won" : "lost";
  if (d.clean !== undefined) return cleanDoor(mark) ? "won" : "lost";
  if (d.empty !== undefined) return emptyDoor(mark) ? "won" : "lost";
  return mark.heads >= d.bet ? "won" : "lost";
}

/**
 * Whether a dare can still be won, with `most` the most heads the next door could shut in; null where that can still grow.
 * What is on the door itself, its bars or the calm in there, and what is in his hand he can still bring about as long as
 * there is anyone to shut in.
 */
export const winnable = (d: Pick<OpenDare, "bet" | "tight" | "clean" | "empty">, most: number | null): boolean => most === null || most >= (d.tight === true || d.clean !== undefined || d.empty !== undefined ? 1 : d.bet);

/** Every open dare judged, in the order taken: the won, the lost, and those still open. */
export function judgeAll(open: readonly OpenDare[], marks: readonly TurnMark[]): { readonly won: readonly OpenDare[]; readonly lost: readonly OpenDare[]; readonly open: readonly OpenDare[] } {
  const by: Record<Verdict, OpenDare[]> = { won: [], lost: [], open: [] };
  for (const d of open) by[judge(d, marks)].push(d);
  return by;
}
