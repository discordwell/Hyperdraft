// The morning of a day that begins a case of its own (the boss's, an act's late one). The rules begin it in the step that
// turned the day, so the run is saved inside its first turn, while he still stands in his office. The save keeps what the
// day told until he does something in the case: a run gone on with has its morning and its way in as they would have come
// (app/store.ts `continueRun`).

import type { EventBlock, Game, LogEntry, View } from "@yard/core";
import { foldEvents, statusTableOf } from "@yard/core";

export type Eve = {
  /** The run's numbers as the day began. */
  readonly from: View;
  /** What it told, from then on. */
  readonly events: readonly EventBlock[];
};

/** `entries` before the day in them turned, and from there on, each inside the blocks it stood in; null where none turned. */
function atTheDay(entries: readonly LogEntry[]): { readonly before: readonly LogEntry[]; readonly on: readonly LogEntry[] } | null {
  for (const [i, x] of entries.entries()) {
    if (!("block" in x)) continue;
    if (x.block === "day") return { before: entries.slice(0, i), on: entries.slice(i) };
    const within = atTheDay(x.children);
    if (within !== null) return { before: [...entries.slice(0, i), { ...x, children: within.before }], on: [{ ...x, children: within.on }, ...entries.slice(i + 1)] };
  }
  return null;
}

const blocks = (entries: readonly LogEntry[]): readonly EventBlock[] => entries.filter((x): x is EventBlock => "block" in x);

/** The eve a step leaves him on, `view` the page before it; null where it turned no day. */
export function eveOf(game: Game, view: View, events: readonly EventBlock[]): Eve | null {
  const day = atTheDay(events);
  return day === null ? null : { from: foldEvents(view, blocks(day.before), statusTableOf(game)), events: blocks(day.on) };
}
