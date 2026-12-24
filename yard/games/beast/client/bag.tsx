// The Doorman's look into the bag (2026-12-22; the rule: mechanics/cage/bag.ts, its one number bag-words.ts
// `FREE_CARDS`): the deck's own count says how many are free and how many are over, and while a card is pointed at, what
// it comes to with it. The rule in words is under the pointer alone (the owner, 2026-12-23: "an icon with numbers is all you need").

import { useEffect, useSyncExternalStore } from "react";
import type { Game, Observation } from "../../../packages/core/src/index.ts";
import { bagOver, freeCards } from "../mechanics/cage/bag.ts";
import { gameAt } from "./acts.ts";

type RunSeen = Pick<Observation, "run">;

/** The deck as he counts it: its cards, the ones he lets in free, and what the rest put on every hit of his. */
export type Bag = { readonly cards: number; readonly free: number; readonly over: number };

/** The run's bag, or null in a game where nobody looks into it. */
export function bagOf(o: RunSeen | null, g: Game = gameAt(o)): Bag | null {
  const free = freeCards(g);
  return o === null || free === null ? null : { cards: o.run.deck.length, free, over: bagOver(o.run.deck.length, free) };
}

/** The deck's own count: "22/25" while the free ones last, then "28 +3". */
export const bagCount = (b: Bag): string => (b.over === 0 ? `${b.cards}/${b.free}` : `${b.cards} +${b.over}`);

/** What the count comes to with `by` cards more, or less: "11/25", "26 +1". */
export const countThen = (b: Bag, by: number): string => bagCount({ ...b, cards: b.cards + by, over: bagOver(b.cards + by, b.free) });

/** The rule in a sentence, with where the deck stands: every bag figure's hover. */
export function bagTip(b: Bag): { readonly title: string; readonly line: string } {
  const now = b.over === 0 ? `Each one over makes every hit of his 1 harder.` : `You are ${b.over} over, so every hit of his is ${b.over} harder.`;
  return { title: b.over === 0 ? `Your deck: ${b.cards} of ${b.free} free` : `Your deck: ${b.cards} cards, ${b.free} free`, line: `The Doorman, your last fight, lets ${b.free} cards in free. ${now}` };
}

/** What the deck's bar item counts: his count of it between fights, the cards alone in one. */
export function deckCount(o: RunSeen, fight = false): string {
  const b = bagOf(o);
  return b === null || fight ? `${o.run.deck.length}` : bagCount(b);
}

/** What the deck's bar item says before anything else. */
const DECK_LINE = "Every card you own.";

/** What the deck's item says, wherever it stands: its count, its name for a reader, its tooltip. */
export function deckSays(o: RunSeen, fight = false): { readonly count: string; readonly label: string; readonly tip: { readonly title: string; readonly line: string } } {
  const n = o.run.deck.length;
  const b = bagOf(o);
  const tip = b === null ? { title: `Your deck, ${n} cards`, line: DECK_LINE } : bagTip(b);
  return { count: deckCount(o, fight), tip, label: b === null ? `Deck: ${n} cards` : `Deck: ${b.over === 0 ? `${n} of ${b.free} free` : `${n} cards, ${b.over} over`}` };
}

// What is pointed at now and what it would do to the deck: the deck's own count says it, wherever that stands, so no page
// writes a line of its own (2026-12-24: one thing says a thing once).
let pointed: { readonly by: number } | null = null;
const readers = new Set<() => void>();
const points = (x: typeof pointed): void => {
  pointed = x;
  for (const f of readers) f();
};
const watch = (f: () => void): (() => void) => (readers.add(f), () => void readers.delete(f));

/** Stands on a page for as long as what is pointed at would put `by` cards in the deck, or take them out. */
export function DeckStep(props: { readonly by: number }) {
  useEffect(() => {
    const mine = { by: props.by };
    points(mine);
    return () => {
      if (pointed === mine) points(null);
    };
  }, [props.by]);
  return null;
}

/** What the deck's item says between fights (`deckSays`), and while something is pointed at, its count then (`then`): not while it is being got (`done`), for the count goes up by itself as it lands. */
export function useDeckSays(o: RunSeen, done = false): ReturnType<typeof deckSays> & { readonly then?: { readonly from: number; readonly to: string } } {
  const by = useSyncExternalStore(watch, () => pointed?.by ?? 0, () => 0);
  const b = bagOf(o);
  return { ...deckSays(o), ...(by === 0 || b === null || done ? {} : { then: { from: b.cards, to: countThen(b, by) } }) };
}
