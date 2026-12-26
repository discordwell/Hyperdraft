// A shop: a wider choice than any fight's, and more of it than the purse can hold.

import type { Book, PlacePage, Shop } from "../book.ts";
import { type Die, die, pick, some, weigh } from "../dice.ts";
import { asked, lookOf, pickable, rulesOf } from "../reckon.ts";
import type { Act, CardOffer, RunState, Shelf, Sold, Ware } from "../types.ts";
import type { Doing } from "../work.ts";
import { artifactsOf, builds, cardOf, show, SOLD } from "./offers.ts";

const shopOf = (book: Book): Shop => {
  if (!book.shop) throw new Error("the player stands in a shop, and the Book has no `shop`");
  return book.shop;
};

/** The build most of the deck's cards belong to, or null for a deck that has none yet. */
function buildHeld(book: Book, s: RunState, d: Die): string | null {
  const held = builds(book, s);
  const most = Math.max(...held.values());
  return most === 0 ? null : pick(d, [...held.keys()].filter((b) => held.get(b) === most));
}

export function layShelf(book: Book, s: RunState): Shelf {
  const d = die(s.dice, "shop");
  const { price, shelf, odd: oddities = {}, removal } = shopOf(book);
  const near = (base: number): number => Math.round(base * (1 - price.vary + d() * 2 * price.vary));

  const ids: string[] = [];
  const add = (id: string | null): void => void (id !== null && ids.push(id));
  for (const rarity of SOLD) for (let i = 0; i < shelf[rarity]; i++) add(cardOf(book, s, d, rarity, ids));
  if (shelf.build) {
    const { n, odds } = shelf.build;
    const build = buildHeld(book, s, d);
    for (let i = 0; i < n; i++) add((build !== null ? cardOf(book, s, d, weigh(d, odds as Record<Sold, number>), ids, [build]) : null) ?? cardOf(book, s, d, Object.keys(odds)[0] as Sold, ids));
  }

  const ware = <T extends object>(x: T, base: number): Ware<T> => ({ ...x, price: near(base), sale: false });
  const cards = show(book, s, d, ids).map((c) => ware(c, price.card[(book.cards[c.id] as { rarity: Sold }).rarity]));
  const artifacts = artifactsOf(book, s, "plain", shelf.artifacts ?? 0).map((id) => ware({ id }, price.artifact ?? 0));
  const odd = some(d, Object.keys(oddities), shelf.odd ?? 0).map((id) => ware({ id }, (oddities[id] as { price: number }).price));

  const cut = <T,>(w: Ware<T>): Ware<T> => ({ ...w, price: Math.round(w.price * price.sale), sale: true });
  const on = Math.floor(d() * (cards.length + artifacts.length));
  return {
    cards: cards.map((w, i) => (i === on ? cut(w) : w)),
    artifacts: artifacts.map((w, i) => (i + cards.length === on ? cut(w) : w)),
    odd,
    removal: removal ? removal.price + removal.more * s.removals : null,
  };
}

const WARES = ["cards", "artifacts", "odd"] as const;

function buy(w: Doing, shelf: Shelf, ware: (typeof WARES)[number], id: string): void {
  const { price } = shelf[ware].find((x) => x.id === id) as { price: number };
  w.spend(ware, asked(rulesOf(w.book, w.s), price));
  if (ware === "cards") {
    const card = shelf.cards.find((c) => c.id === id) as CardOffer;
    shelf.cards = shelf.cards.filter((c) => c !== card);
    w.addCard(card.id, card.level, true);
  } else if (ware === "artifacts") {
    shelf.artifacts = shelf.artifacts.filter((a) => a.id !== id);
    w.gain(id);
  } else {
    shelf.odd = shelf.odd.filter((o) => o.id !== id);
    w.say(shopOf(w.book).odd?.[id]?.does ?? []);
  }
  w.moment("bought");
}

export const shop: PlacePage<"shop"> = {
  legal(book, s, { shelf }) {
    const rules = rulesOf(book, s);
    const can = (price: number): boolean => asked(rules, price) <= (s.gold ?? 0);
    const does = (id: string) => book.shop?.odd?.[id]?.does ?? [];
    return [
      ...WARES.flatMap((ware) => shelf[ware].filter((w) => can(w.price) && (ware !== "odd" || book.tongue.can(does(w.id), lookOf(book, s)))).map((w): Act => ({ key: `buy:${w.id}`, do: "buy", ware, id: w.id }))),
      ...(shelf.removal !== null && can(shelf.removal) && pickable(book, s, "remove").length > 0 ? [{ key: "remove", do: "remove" } as Act] : []),
      { key: "leave", do: "leave" },
    ];
  },
  act(w, a, { shelf }) {
    if (a.do === "buy") return buy(w, shelf, a.ware, a.id);
    if (a.do === "remove") return w.ask({ ask: "pick", why: "remove", left: 1, price: asked(rulesOf(w.book, w.s), shelf.removal ?? 0), back: true, then: null });
    return w.leave();
  },
  see(book, s, { shelf }, can) {
    const rules = rulesOf(book, s);
    const ware = <T extends { id: string; price: number; sale: boolean }>(w: T): T & { open: boolean } => ({ ...w, price: asked(rules, w.price), open: can.has(`buy:${w.id}`) });
    return {
      at: "shop", cards: shelf.cards.map(ware), artifacts: shelf.artifacts.map(ware),
      odd: shelf.odd.map((w) => ({ ...ware(w), words: book.tongue.words(book.shop?.odd?.[w.id]?.does ?? []) })),
      removal: shelf.removal === null ? null : { price: asked(rules, shelf.removal), open: can.has("remove") },
    };
  },
};
