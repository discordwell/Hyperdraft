// Never the same set twice (the owner, 2026-12-27: "I just don't want to get it every time"). The player's profile keeps which events, people and prison ships the runs before had, and a
// new run takes what was never seen first, then what was seen the longest ago, of all that may come there. Between those that are alike the dice choose, as they always did.

import type { RunState } from "./types.ts";

/**
 * What the runs before this one had: a line for each, the oldest first, with the ids between blanks. Each id stands only in the last run that had it, so there is never more of it than there are
 * ids. Lines and no lists of lists: the site's run store takes nothing deeper inside a profile (client/streak.ts).
 */
export type Had = { readonly events: readonly string[]; readonly people: readonly string[]; readonly ships: readonly string[] };
export const NOTHING: Had = { events: [], people: [], ships: [] };

const idsOf = (line: string): readonly string[] => line.split(" ").filter((id) => id !== "");
/** Which run had it last, counted from the oldest; -1: none. */
const lastIn = (had: readonly string[], id: string): number => had.findLastIndex((line) => idsOf(line).includes(id));

/** Of these, the ones that were never seen; where all of them were, the ones that were seen the longest ago. Their order stays, so that the dice find what they found. */
export function freshest<T>(from: readonly T[], had: readonly string[] | undefined, idOf: (one: T) => string = String): T[] {
  if (had === undefined || had.length === 0) return [...from];
  const when = from.map((one) => lastIn(had, idOf(one))), first = Math.min(...when);
  return from.filter((_, i) => when[i] === first);
}
/** The same, the freshest last: whoever takes them from the end has those first. */
export const freshLast = (ids: readonly string[], had: readonly string[] | undefined, idOf: (id: string) => string = String): string[] => (had === undefined ? [...ids] : ids.toSorted((a, b) => lastIn(had, idOf(b)) - lastIn(had, idOf(a))));

/** What the runs had, with one more: what this one had is the newest now. */
const withRun = (had: readonly string[], ids: readonly string[]): readonly string[] => {
  const now = [...new Set(ids)];
  return now.length === 0 ? had : [...had.map((line) => idsOf(line).filter((id) => !now.includes(id)).join(" ")).filter((line) => line !== ""), now.join(" ")];
};
export type Shows = Partial<Pick<RunState, "shown" | "promises" | "returns">>;
/** `had` once such a run is over or left behind: whom it was told of counts as well, met or not. */
export const andThis = (had: Had, { shown, promises = [], returns = [] }: Shows): Had => ({
  events: withRun(had.events, [...(shown?.signals ?? []), ...[...promises, ...returns].map((p) => p.id)]),
  people: withRun(had.people, shown?.people ?? []), ships: withRun(had.ships, shown?.ships ?? []),
});
