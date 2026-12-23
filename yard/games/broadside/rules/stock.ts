// What the run lays before the player: cards after a fight, artifacts, a shop's shelf. Every roll is made as the thing
// is shown, so nothing that is still to come lies in the state for anyone to read.

import type { Book } from "./book.ts";
import { type Die, die, pick, some, weigh } from "./dice.ts";
import type { CardOffer, RunState, Shelf, Sold, Tier, Ware } from "./types.ts";

const SOLD: readonly Sold[] = ["common", "uncommon", "rare"];
const isSold = (r: string): r is Sold => (SOLD as readonly string[]).includes(r);

/** Counts the cards as seen, and gives each its level: later acts offer cards that keep up with the deck. */
function show(book: Book, s: RunState, d: Die, ids: readonly string[]): CardOffer[] {
  return ids.map((id) => {
    const card = book.cards[id];
    if (card && isSold(card.rarity)) s.tally.seen[card.rarity]++;
    const level = d() < (book.numbers.upgraded[s.act - 1] ?? 0) && (card?.up.length ?? 0) > 0 ? 1 : 0;
    return { id, level };
  });
}

/** One card of a rarity that is not among `taken`, of one of `builds` if they are given; the nearest rarity below when there is none, then any above. */
function cardOf(book: Book, d: Die, rarity: Sold, taken: readonly string[], builds?: readonly string[]): string | null {
  const at = SOLD.indexOf(rarity);
  for (const r of [...SOLD.slice(0, at + 1).reverse(), ...SOLD.slice(at + 1)]) {
    const pool = Object.keys(book.cards).filter((id) => book.cards[id]?.rarity === r && !taken.includes(id) && (builds?.includes(book.cards[id]?.build ?? "") ?? true));
    if (pool.length > 0) return pick(d, pool);
  }
  return null;
}

/** Every build there is, with how many of the deck's cards belong to it. */
function builds(book: Book, s: RunState): ReadonlyMap<string, number> {
  const count = new Map(Object.values(book.cards).filter((c) => isSold(c.rarity)).map((c) => [c.build, 0]));
  for (const c of s.deck) {
    const card = book.cards[c.id];
    if (card && isSold(card.rarity)) count.set(card.build, (count.get(card.build) ?? 0) + 1);
  }
  return count;
}

/**
 * The cards after a fight, all different, and one at least of a build the deck holds least of: an offer always points
 * somewhere the deck has not been. The chance of a rare starts low, climbs with every card shown and starts over when
 * one comes. After a boss they are all rares, and the chance is left alone.
 */
export function cardsAfter(book: Book, s: RunState, rank: "fight" | "hard" | "boss", n: number): CardOffer[] {
  const d = die(s.dice, "rewards");
  const { rare, uncommon } = book.numbers;
  const ids: string[] = [];
  const held = builds(book, s);
  const least = Math.min(...held.values());
  const fresh = [...held.keys()].filter((b) => held.get(b) === least);
  for (let i = 0; i < n; i++) {
    const roll = d() * 100;
    const kind = d() * 100;
    let rarity: Sold = "rare";
    if (rank !== "boss") {
      if (roll >= s.rare + (rank === "hard" ? rare.hard : 0)) rarity = kind < uncommon[rank] ? "uncommon" : "common";
      s.rare = rarity === "rare" ? rare.start : s.rare + rare.climb;
    }
    const stale = i === n - 1 && !ids.some((x) => fresh.includes(book.cards[x]?.build ?? ""));
    const id = (stale ? cardOf(book, d, rarity, ids, fresh) : null) ?? cardOf(book, d, rarity, ids);
    if (id !== null) ids.push(id);
  }
  return show(book, s, d, ids);
}

/** Three cards of one rarity, for an event or an artifact that offers them. */
export function cardsAt(book: Book, s: RunState, rarity: Sold, n: number): CardOffer[] {
  const d = die(s.dice, "rewards");
  const ids: string[] = [];
  for (let i = 0; i < n; i++) {
    const id = cardOf(book, d, rarity, ids);
    if (id !== null) ids.push(id);
  }
  return show(book, s, d, ids);
}

/** Different cards that were left on the road, tuned up; rares in their place where too few were. */
export function leftBehind(book: Book, s: RunState, n: number): CardOffer[] {
  const d = die(s.dice, "rewards");
  const ids = some(d, [...new Set(s.left.map((c) => c.id))], n);
  while (ids.length < n) {
    const id = cardOf(book, d, "rare", ids);
    if (id === null) break;
    ids.push(id);
  }
  return ids.map((id) => ({ id, level: Math.min(1, book.cards[id]?.up.length ?? 0) }));
}

/** Artifacts of a tier that are not held, those this run has not shown before any other. */
export function artifactsOf(book: Book, s: RunState, tier: Tier, n: number): string[] {
  const d = die(s.dice, "artifacts");
  const pool = Object.keys(book.artifacts).filter((id) => book.artifacts[id]?.tier === tier && !s.artifacts.some((h) => h.id === id));
  const fresh = some(d, pool.filter((id) => !s.shown.artifacts.includes(id)), n);
  const ids = [...fresh, ...some(d, pool.filter((id) => s.shown.artifacts.includes(id)), n - fresh.length)];
  s.shown.artifacts.push(...fresh);
  return ids;
}

/** The build most of the deck's cards belong to, or null for a deck that has none yet. */
function buildHeld(book: Book, s: RunState, d: Die): string | null {
  const held = builds(book, s);
  const most = Math.max(...held.values());
  return most === 0 ? null : pick(d, [...held.keys()].filter((b) => held.get(b) === most));
}

/** A shop's shelf: a wider choice than any fight's, and more of it than the purse can hold. */
export function layShelf(book: Book, s: RunState): Shelf {
  const d = die(s.dice, "shop");
  const { price, shelf } = book.numbers;
  const near = (base: number): number => Math.round(base * (1 - price.vary + d() * 2 * price.vary));

  const ids: string[] = [];
  const add = (id: string | null): void => void (id !== null && ids.push(id));
  for (const rarity of SOLD) for (let i = 0; i < shelf[rarity]; i++) add(cardOf(book, d, rarity, ids));
  const build = buildHeld(book, s, d);
  for (let i = 0; i < shelf.build; i++) add((build !== null ? cardOf(book, d, weigh(d, { uncommon: 3, rare: 1 }), ids, [build]) : null) ?? cardOf(book, d, "uncommon", ids));

  const ware = <T extends object>(x: T, base: number): Ware<T> => ({ ...x, price: near(base), sale: false });
  const cards = show(book, s, d, ids).map((c) => ware(c, price.card[(book.cards[c.id] as { rarity: Sold }).rarity]));
  const artifacts = artifactsOf(book, s, "plain", shelf.artifacts).map((id) => ware({ id }, price.artifact));
  const odd = some(d, Object.keys(book.odd), shelf.odd).map((id) => ware({ id }, (book.odd[id] as { price: number }).price));

  const halve = <T,>(w: Ware<T>): Ware<T> => ({ ...w, price: Math.round(w.price * price.sale), sale: true });
  const on = Math.floor(d() * (cards.length + artifacts.length));
  return {
    cards: cards.map((w, i) => (i === on ? halve(w) : w)),
    artifacts: artifacts.map((w, i) => (i + cards.length === on ? halve(w) : w)),
    odd,
    removal: price.removal + price.removalMore * s.removals,
  };
}
