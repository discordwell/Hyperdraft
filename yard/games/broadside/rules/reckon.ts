// What a run's state comes to: the numbers its artifacts bend, what a dock can do, which cards can be picked. The
// rules and the page read the same sums here, so what a page says is what happens.

import type { Book } from "./book.ts";
import type { Berth, CardInDeck, PickWhy, Rules, RunState, Use } from "./types.ts";
import type { Look } from "./verbs.ts";

export const lookOf = (s: RunState): Look => ({ act: s.act, hull: s.hull, hullMax: s.hullMax, gold: s.gold, deck: s.deck, artifacts: s.artifacts.map((h) => h.id) });

/** The run's numbers as its artifacts and its difficulty bend them. */
export function rulesOf(book: Book, s: RunState): Rules {
  const base = book.numbers.rules;
  return book.tongue.rules({ ...base, foeHits: base.foeHits * book.numbers.foeHits[s.difficulty] }, s.artifacts.map((h) => h.id));
}

/** What a shop asks for something, as the artifacts bend it. */
export const asked = (rules: Rules, price: number): number => Math.round(price * rules.price);

/** What can be done at a dock now: any dock's work and what the artifacts add. */
export function berthsOf(book: Book, s: RunState): readonly Berth[] {
  const { repair } = rulesOf(book, s);
  const own = book.numbers.dock.map((b) => ({ ...b, does: b.does.map((u): Use => (u.v === "repair" ? { ...u, share: (u["share"] as number) * repair } : u)) }));
  return [...own, ...s.artifacts.flatMap((h) => book.artifacts[h.id]?.dock ?? [])];
}

/** The cards of the deck something can be done to. */
export function pickable(book: Book, s: RunState, why: PickWhy): readonly CardInDeck[] {
  if (why === "upgrade") return s.deck.filter((c) => book.tongue.more(c.id, c.level));
  if (why === "copy") return s.deck.filter((c) => book.cards[c.id]?.rarity !== "curse");
  return s.deck.length > 1 ? s.deck.filter((c) => book.cards[c.id]?.bound !== true) : [];
}
