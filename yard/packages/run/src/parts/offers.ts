// What a run is offered: cards after a fight, and artifacts. Every roll is made as the thing is shown, so nothing that
// is still to come lies in the state for anyone to read.

import type { AskPage, Book, Offers } from "../book.ts";
import { type Die, die, pick, some } from "../dice.ts";
import { rulesOf } from "../reckon.ts";
import type { Act, CardOffer, OfferAsk, RunState, Sold, Tier } from "../types.ts";
import type { Doing } from "../work.ts";

export const SOLD: readonly Sold[] = ["common", "uncommon", "rare"];
export const isSold = (r: string | undefined): r is Sold => (SOLD as readonly (string | undefined)[]).includes(r);

/** Counts the cards as seen, and gives each its level: later acts offer cards that keep up with the deck. */
export function show(book: Book, s: RunState, d: Die, ids: readonly string[]): CardOffer[] {
  return ids.map((id) => {
    const card = book.cards[id];
    if (isSold(card?.rarity)) s.tally.seen[card.rarity]++;
    const level = d() < (book.offers?.upgraded[s.act - 1] ?? 0) && (card?.up.length ?? 0) > 0 ? 1 : 0;
    return { id, level };
  });
}

/** One card of a rarity that is not among `taken`, and no second one of a card that is `single`, of one of `builds` if they are given; the nearest rarity below when there is none, then any above. */
export function cardOf(book: Book, s: Pick<RunState, "deck">, d: Die, rarity: Sold, taken: readonly string[], builds?: readonly string[]): string | null {
  const at = SOLD.indexOf(rarity);
  for (const r of [...SOLD.slice(0, at + 1).reverse(), ...SOLD.slice(at + 1)]) {
    const pool = Object.keys(book.cards).filter((id) => book.cards[id]?.rarity === r && !taken.includes(id) && !(book.cards[id]?.single === true && s.deck.some((c) => c.id === id)) && (builds?.includes(book.cards[id]?.build ?? "") ?? true));
    if (pool.length > 0) return pick(d, pool);
  }
  return null;
}

/** Every build there is, with how many of the deck's cards belong to it. */
export function builds(book: Book, s: RunState): ReadonlyMap<string, number> {
  const count = new Map(Object.values(book.cards).filter((c) => isSold(c.rarity)).map((c) => [c.build, 0]));
  for (const c of s.deck) {
    const card = book.cards[c.id];
    if (card && isSold(card.rarity)) count.set(card.build, (count.get(card.build) ?? 0) + 1);
  }
  return count;
}

const offersOf = (book: Book): Offers => {
  if (!book.offers) throw new Error("cards are offered, and the Book has no `offers`");
  return book.offers;
};

/**
 * The cards after a fight, all different, and one at least of a build the deck holds least of: an offer always points
 * somewhere the deck has not been. Where the Book `leans`, a deck that holds so many of one build is shown one more of it
 * instead. The first of a run come from `offers.first`, where the Book has it. The chance of a rare starts low, climbs with every card shown and starts over when
 * one comes. After a boss they are all of the rarity the Book says, each of another build where it says `apart`, and the chance is left alone.
 */
export function cardsAfter(book: Book, s: RunState, rank: "fight" | "hard" | "boss", n: number): CardOffer[] {
  const d = die(s.dice, "rewards");
  const { rare, uncommon, boss = "rare", apart, leans = Infinity, first } = offersOf(book);
  const held = builds(book, s);
  if (first !== undefined && rank !== "boss" && SOLD.every((r) => s.tally.seen[r] === 0)) {
    const met = first.filter((id) => s.meets?.includes(id)).slice(0, n);
    const ways = some(d, [...held.keys()].filter((b) => first.some((id) => book.cards[id]?.build === b) && !met.some((id) => book.cards[id]?.build === b)), n - met.length);
    return show(book, s, d, [...met, ...ways.map((b) => pick(d, first.filter((id) => book.cards[id]?.build === b)))]);
  }
  const ids: string[] = [];
  const most = Math.max(...held.values());
  const asked = most >= leans ? most : Math.min(...held.values());
  const toward = [...held.keys()].filter((b) => held.get(b) === asked);
  for (let i = 0; i < n; i++) {
    const roll = d() * 100;
    const kind = d() * 100;
    let rarity: Sold = boss;
    if (rank !== "boss") {
      rarity = roll < s.rare + (rank === "hard" ? rare.hard : 0) ? "rare" : kind < uncommon[rank] ? "uncommon" : "common";
      s.rare = rarity === "rare" ? rare.start : s.rare + rare.climb;
    }
    const astray = i === n - 1 && !ids.some((x) => toward.includes(book.cards[x]?.build ?? ""));
    const others = apart === true && rank === "boss" ? [...held.keys()].filter((b) => !ids.some((x) => book.cards[x]?.build === b)) : undefined;
    const id = (astray ? cardOf(book, s, d, rarity, ids, toward) : null) ?? cardOf(book, s, d, rarity, ids, others) ?? cardOf(book, s, d, rarity, ids);
    if (id !== null) ids.push(id);
  }
  return show(book, s, d, ids);
}

/** Cards of one rarity, for an event or an artifact that offers them. */
export function cardsAt(book: Book, s: RunState, rarity: Sold, n: number): CardOffer[] {
  const d = die(s.dice, "rewards");
  const ids: string[] = [];
  for (let i = 0; i < n; i++) {
    const id = cardOf(book, s, d, rarity, ids);
    if (id !== null) ids.push(id);
  }
  return show(book, s, d, ids);
}

/** Another card in the place of this one: as likely of each rarity as after a hard fight, for it cost a card. */
export function inItsPlace(book: Book, s: RunState, id: string): CardOffer | null {
  const d = die(s.dice, "rewards"), { rare, uncommon } = offersOf(book);
  const other = cardOf(book, s, d, d() * 100 < rare.start + rare.hard ? "rare" : d() * 100 < uncommon.hard ? "uncommon" : "common", [id]);
  return other === null ? null : (show(book, s, d, [other])[0] ?? null);
}

/** Different cards that were left behind, upgraded; rares in their place where too few were. */
export function leftBehind(book: Book, s: RunState, n: number): CardOffer[] {
  const d = die(s.dice, "rewards");
  const ids = some(d, [...new Set(s.left.map((c) => c.id))], n);
  while (ids.length < n) {
    const id = cardOf(book, s, d, "rare", ids);
    if (id === null) break;
    ids.push(id);
  }
  return ids.map((id) => ({ id, level: Math.min(1, book.cards[id]?.up.length ?? 0) }));
}

/** Artifacts of a tier that are not held, those this run has not shown before any other. */
export function artifactsOf(book: Book, s: RunState, tier: Tier, n: number): string[] {
  const d = die(s.dice, "artifacts");
  const pool = Object.keys(book.artifacts ?? {}).filter((id) => book.artifacts?.[id]?.tier === tier && !s.artifacts.some((h) => h.id === id));
  const fresh = some(d, pool.filter((id) => !s.shown.artifacts.includes(id)), n);
  const ids = [...fresh, ...some(d, pool.filter((id) => s.shown.artifacts.includes(id)), n - fresh.length)];
  s.shown.artifacts.push(...fresh);
  return ids;
}

/** What was offered after a fight and not taken is remembered, as far as the Book says. */
function leaveBehind(w: Doing, ask: OfferAsk, taken: string | null): void {
  const { s } = w;
  if (ask.from !== "event") s.left = [...(ask.cards ?? []).filter((c) => c.id !== taken), ...s.left].slice(0, w.book.offers?.remembers ?? 0);
}

/** Moves on once everything on offer has its answer. */
const answered = (w: Doing, ask: OfferAsk): void => void (ask.cards === null && ask.artifacts === null && w.s.asks.shift());

export const offer: AskPage<"offer"> = {
  legal: (_book, _s, ask) => [
    ...(ask.cards ? [...ask.cards.map((c): Act => ({ key: `card:${c.id}`, do: "take", card: c.id })), { key: "pass", do: "pass" } as Act] : []),
    ...(ask.artifacts ? [...ask.artifacts.map((id): Act => ({ key: `artifact:${id}`, do: "hold", artifact: id })), { key: "decline", do: "decline" } as Act] : []),
  ],
  act(w, a, ask) {
    switch (a.do) {
      case "take": {
        const { id, level } = ask.cards?.find((c) => c.id === a.card) as CardOffer;
        w.addCard(id, level, true);
        leaveBehind(w, ask, id);
        ask.cards = null;
        w.moment("cardTaken");
        return answered(w, ask);
      }
      case "pass":
        w.s.tally.passed++;
        leaveBehind(w, ask, null);
        ask.cards = null;
        w.moment("cardPassed");
        return answered(w, ask);
      case "hold":
        ask.artifacts = null;
        answered(w, ask);
        return w.gain(a.artifact);
      case "decline":
        ask.artifacts = null;
        return answered(w, ask);
    }
  },
};

/** Cards to choose one of, because a verb said so. */
export const offerCards = (w: Doing, cards: (n: number) => CardOffer[]): void =>
  w.ask({ ask: "offer", from: "event", gold: 0, mended: 0, gained: null, cards: cards(rulesOf(w.book, w.s).offer), artifacts: null });
