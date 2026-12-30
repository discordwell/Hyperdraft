// What a run's state comes to: the numbers its artifacts bend, what a rest offers, which cards can be picked. The rules
// and the page read the same sums here, so what a page says is what happens.

import type { CardInDeck, PickWhy, RestOffer, Rules, RunState, Use } from "./types.ts";
import type { Look } from "./verbs.ts";
import type { Book } from "./book.ts";

/** What these sums read of a state: nothing of where the player stands. */
type Has = Omit<RunState, "place" | "asks" | "chart" | "tally">;
type Reads<K extends keyof Book> = Pick<Book, K>;

export const lookOf = (book: Reads<"numbers">, s: Pick<Has, "act" | "health" | "healthMax" | "gold" | "deck" | "artifacts" | "own">): Look => ({
  act: s.act, acts: book.numbers.acts, health: s.health, healthMax: s.healthMax, gold: s.gold, deck: s.deck, artifacts: s.artifacts.map((h) => h.id), own: s.own,
});

/** The run's numbers as its artifacts and its difficulty bend them. */
export function rulesOf(book: Reads<"numbers" | "tongue">, s: Pick<Has, "difficulty" | "artifacts">): Rules {
  const base: Rules = { offer: 0, mends: 0, price: 1, rest: 1, foeHits: 1, ...book.numbers.rules };
  return book.tongue.rules({ ...base, foeHits: base.foeHits * book.numbers.foeHits[s.difficulty] }, s.artifacts.map((h) => h.id));
}

/** What a shop asks for something, as the artifacts bend it. */
export const asked = (rules: Rules, price: number): number => Math.round(price * rules.price);

/** What can be done at a rest now: what any rest offers and what the artifacts add. */
export function restsOf(book: Reads<"numbers" | "tongue" | "rest" | "artifacts">, s: Pick<Has, "difficulty" | "artifacts" | "health" | "healthMax">): readonly RestOffer[] {
  const { rest } = rulesOf(book, s);
  const own = (book.rest ?? []).filter((b) => b.only !== "whole" || s.health >= s.healthMax).map((b) => ({ ...b, does: b.does.map((u): Use => (u.v === "mend" ? { ...u, share: (u["share"] as number) * rest } : u)) }));
  return [...own, ...s.artifacts.flatMap((h) => book.artifacts?.[h.id]?.rest ?? [])];
}

/** The share of the missing health mended on the way to the next act. */
export const seamMends = (book: Reads<"numbers">, s: Pick<Has, "difficulty" | "health" | "healthMax">): number => Math.round((s.healthMax - s.health) * (book.numbers.mend?.[s.difficulty] ?? 0));

/** The cards of the deck something can be done to. */
export function pickable(book: Reads<"tongue" | "cards">, s: Pick<Has, "deck">, why: PickWhy): readonly CardInDeck[] {
  if (why === "upgrade") return s.deck.filter((c) => book.tongue.more(c.id, c.level));
  if (why === "copy") return s.deck.filter((c) => book.cards[c.id]?.rarity !== "curse");
  return s.deck.length > 1 ? s.deck.filter((c) => book.cards[c.id]?.bound !== true) : [];
}
