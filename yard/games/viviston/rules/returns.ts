// Whoever comes back because of a choice: where they stand on an act's chart, seen from the first look at it, and what a choice says of it before the press.

import type { Book } from "./book.ts";
import { journeys, type Way, ways } from "./chart.ts";
import { pick, rollAt } from "./dice.ts";
import { type Had, freshest } from "./fresh.ts";
import type { About } from "./about.ts";
import type { Back, Coming, Meets, RunState, Stop, Use } from "./types.ts";

/** Which rolls of the seed say where they stand: none is taken from the run's dice, so the chart and the fights roll as they would without them. */
const ROLLS = { leaver: 90, first: 100, act: 20 } as const;

const backOf = (book: Book, id: string): Back => {
  const back = book.signals[id]?.back;
  if (back === undefined) throw new Error(`"${id}" does not come back`);
  return back;
};

const LEAVERS = (book: Book): readonly string[] => Object.keys(book.signals).filter((id) => book.signals[id]?.orHome === true);
/** Who of six will be the first of a new run to go home, and write: one whom no run of this player had, or the one that was the longest ago (asked for so by the owner, 2026-12-27; it was Wilf every time). Settled on the first day, as the bosses are. */
export const leaverOf = (book: Book, seed: number, before: Had): string => pick(() => rollAt(seed, ROLLS.leaver), freshest(LEAVERS(book), before.events));
/** The same in this run; in one that an older build began it is still Wilf, the first of them. */
export const leaver = (book: Book, s: Pick<RunState, "leaver">): string => s.leaver ?? (LEAVERS(book)[0] as string);

/** No two stand at one stop, and she has been at none of them. */
const isFree = (s: RunState, x: Stop): boolean => !s.been.includes(x.id) && !s.returns.some((r) => r.stop === x.id);
/** The stops that are free for somebody who stands best at such kinds: all of the best kind that has any. */
function freeFor(s: RunState, { at }: Back): readonly string[] {
  const free = s.chart.stops.filter((x) => isFree(s, x));
  return at.map((kind) => free.filter((x) => x.kind === kind)).find((of) => of.length > 0)?.map((x) => x.id) ?? [];
}

/** Whoever comes for somebody who is not aboard, or because of a hand that she has no more, does not come. */
export function noLonger(book: Book, s: RunState): void {
  const has = (uid: string | number): boolean => s.deck.some((c) => c.uid === uid) || (s.out ?? []).some((o) => o.card.uid === uid);
  const wants = ({ id, about }: { readonly id: string; readonly about?: About }): boolean => { if (about?.uid !== undefined && !has(about.uid)) return false; const who = book.signals[id]?.needs; return who === undefined || book.people[who] === undefined || s.people.some((p) => p.id === who); };
  if (!s.promises.every(wants)) s.promises = s.promises.filter(wants);
  if (!s.returns.every(wants)) s.returns = s.returns.filter(wants);
}

/** Everybody who was promised in an act before takes their stop on this chart. Whoever finds none comes in the next act. */
export function comeBack(book: Book, s: RunState): void {
  noLonger(book, s);
  s.promises.filter((p) => p.act < s.act).forEach((p, i) => {
    const free = freeFor(s, backOf(book, p.id));
    if (free.length === 0) return;
    s.returns.push({ ...p, stop: pick(() => rollAt(s.dice.seed, ROLLS.first + ROLLS.act * s.act + i), free) });
    s.promises = s.promises.filter((x) => x !== p);
  });
}

/** She will come upon them so many days from now by the shortest way, or a day more; whoever asks for days stands no farther off (asked for so, 2026-12-24). */
export const SPREAD = 1;
/** The stop of this chart where somebody waits for her so many days off, and how many; null where the act has none left. Without a roll: what a choice says is what happens, and it can be taken back. */
function waitsAt(s: RunState, back: Back & { readonly when: number }): { readonly stop: string; readonly days: number; readonly at: Meets } | null {
  // Every way there takes the days: the chart's own, which goes round what she has not made, and the shortest there is.
  const sails = journeys(s.chart, s.at, s.been), least = ways(s.chart, s.at, (x) => x.kind !== "boss");
  for (const at of back.at) {
    const [first] = s.chart.stops.filter((x) => x.kind === at && isFree(s, x)).map((x) => ({ stop: x.id, days: (sails.get(x.id) as Way).days, least: (least.get(x.id) as Way).days, at }))
      .filter((x) => x.least >= back.when && x.days <= back.when + SPREAD).toSorted((a, b) => a.days - b.days);
    if (first !== undefined) return { stop: first.stop, days: first.days, at };
  }
  return null;
}
type Lands = { readonly coming: Coming; readonly stop: string | null };
/** Where somebody would come back to if they were promised now: later in this act, else in the next one. Nowhere if that was the last, or if they were promised before. */
function landing(book: Book, s: RunState, id: string): Lands | null {
  if (s.shown.signals.includes(id) || [...s.promises, ...s.returns].some((p) => p.id === id)) return null;
  const { when, at } = backOf(book, id), here = when === "act" ? null : waitsAt(s, { when, at });
  if (here !== null) return { coming: { id, act: s.act, days: here.days, at: here.at }, stop: here.stop };
  return s.act < book.numbers.acts ? { coming: { id, act: s.act + 1, days: null, at: at[0] }, stop: null } : null;
}

/** Whether somebody who is promised now can still come back. */
export const canCome = (book: Book, s: RunState, id: string): boolean => landing(book, s, id) !== null;
/** Whether somebody is still to come back for a choice of this act. */
export const isOpen = (s: RunState): boolean => [...s.promises, ...s.returns].some((p) => p.act === s.act);

/** Somebody is to come back: they stand on this chart at once, or wait for the next. */
export function promised(book: Book, s: RunState, id: string, about?: About): boolean {
  const to = landing(book, s, id);
  if (to === null) return false;
  const of = about === undefined ? {} : { about };
  if (to.stop === null) s.promises.push({ id, act: s.act, ...of }); else s.returns.push({ id, act: s.act, stop: to.stop, ...of });
  return true;
}

/** Whom such uses bring back if they are said now, and when; the first who ever goes home writes, whether a choice says so or not. */
export function comingBy(book: Book, s: RunState, uses: readonly Use[]): readonly Coming[] {
  const homeward = s.tally.home === 0 && uses.some((u) => u.v === "home") ? [leaver(book, s)] : [];
  const ids = new Set([...uses.filter((u) => u.v === "promise").map((u) => String(u["id"])), ...homeward]);
  return [...ids].flatMap((id) => landing(book, s, id)?.coming ?? []);
}
