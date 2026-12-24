// Whoever comes back because of a choice: where they stand on an act's chart, seen from the first look at it, and what a choice says of it before the press.

import type { Book } from "./book.ts";
import { pick, rollAt } from "./dice.ts";
import type { Back, Coming, RunState, Use } from "./types.ts";

/** Which rolls of the seed say where they stand: none is taken from the run's dice, so the chart and the fights roll as they would without them. */
const ROLLS = { first: 100, act: 20 } as const;

const backOf = (book: Book, id: string): Back => {
  const back = book.signals[id]?.back;
  if (back === undefined) throw new Error(`"${id}" does not come back`);
  return back;
};

/** The stops that are free for somebody who stands best at such kinds: all of the best kind that has any. No two stand at one, and she has been at none of them. */
function freeFor(s: RunState, { at }: Back): readonly string[] {
  const free = s.chart.stops.filter((x) => !s.been.includes(x.id) && !s.returns.some((r) => r.stop === x.id));
  return at.map((kind) => free.filter((x) => x.kind === kind)).find((of) => of.length > 0)?.map((x) => x.id) ?? [];
}

/** Everybody who was promised in an act before takes their stop on this chart. Whoever finds none comes in the next act. */
export function comeBack(book: Book, s: RunState): void {
  s.promises.filter((p) => p.act < s.act).forEach((p, i) => {
    const free = freeFor(s, backOf(book, p.id));
    if (free.length === 0) return;
    s.returns.push({ id: p.id, stop: pick(() => rollAt(s.dice.seed, ROLLS.first + ROLLS.act * s.act + i), free) });
    s.promises = s.promises.filter((x) => x !== p);
  });
}

/** Whom such uses bring back if they are said now, and when; the first who ever goes home writes, whether a choice says so or not. */
export function comingBy(book: Book, s: RunState, uses: readonly Use[]): readonly Coming[] {
  if (s.act >= book.numbers.acts) return [];
  const homeward = s.tally.home === 0 && uses.some((u) => u.v === "home") ? Object.keys(book.signals).filter((id) => book.signals[id]?.orHome) : [];
  const ids = new Set([...uses.filter((u) => u.v === "promise").map((u) => String(u["id"])), ...homeward]);
  return [...ids].filter((id) => !s.shown.signals.includes(id) && !s.returns.some((r) => r.id === id)).map((id) => ({ id, act: s.act + 1, days: null, at: backOf(book, id).at[0] }));
}
