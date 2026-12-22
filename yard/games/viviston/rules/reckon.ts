// What a run's state comes to: the numbers her people bend, what fits on her, what a day costs, what a thing gives. The
// rules and the page read the same sums here, so what a page says is what happens.

import type { Book } from "./book.ts";
import type { CardInDeck, Deal, Rules, RunState, Thing } from "./types.ts";
import type { Look } from "./verbs.ts";

export const lookOf = (s: RunState): Look => ({
  act: s.act, blood: s.blood, bloodMax: s.bloodMax, containers: s.containers, racks: s.racks, lights: s.lights, deck: s.deck, people: s.people.map((p) => p.id), arms: s.arms,
});

/** The run's numbers as her people, her arms and the difficulty bend them. */
export function rulesOf(book: Book, s: RunState): Rules {
  const base = book.numbers.rules;
  return book.tongue.rules({ ...base, foeHits: base.foeHits * book.numbers.foeHits[s.difficulty] }, s.people.map((p) => p.id), s.arms);
}

/** Parts that take a rack: all that joined her after the start. */
export const grafted = (s: RunState): number => s.deck.filter((c) => c.from !== "start").length;

/** `free`: racks with nothing in them. `parts`: how many more parts could join, with every container overboard. */
export const roomOf = (s: RunState): { free: number; parts: number } => ({ free: s.racks - grafted(s) - s.containers, parts: s.racks - grafted(s) });

/** What `n` days do to her: lights go out first, and once none is left every day costs blood, though never the last of it. */
export function daysCost(book: Book, s: RunState, n: number): { lights: number; blood: number } {
  const lights = Math.min(s.lights, n);
  return { lights, blood: Math.min(s.blood - 1, (n - lights) * book.numbers.dark) };
}

/** What eating a wreck gives now, before her blood is full. */
export const eatOf = (book: Book, s: RunState): number => Math.round((book.numbers.eat[s.act - 1] ?? 0) * rulesOf(book, s).eat);
export const healOf = (book: Book, s: RunState): number => Math.round(book.numbers.heal * rulesOf(book, s).heal);

/** What a deal costs now. */
export const asked = (rules: Rules, d: Deal): number => Math.max(1, d.price + rules.price);

export const furtherable = (book: Book, s: RunState): readonly CardInDeck[] => s.deck.filter((c) => c.level === 0 && book.tongue.more(c.id));

/** Hands she has among the wrecks of a graveyard, and how many are full. */
export const liftOf = (book: Book, s: RunState, things: readonly Thing[]): { hands: number; held: number } => ({
  hands: s.arms.length + rulesOf(book, s).lift,
  held: things.reduce((n, t) => n + (t.lifted ? t.hands : 0), 0),
});
