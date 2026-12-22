// What the run lays before the player: the parts a wreck shows, a port's deals, a graveyard's things, who asks to come
// aboard. Every roll is made as the thing is shown, so nothing that is still to come lies in the state for anyone to read.

import type { Book, Range } from "./book.ts";
import { type Die, die, pick, some, whole } from "./dice.ts";
import type { CardOffer, Deal, DealKind, Family, Goods, Rank, RunState, Shown, Thing, Wreck } from "./types.ts";

const SHOWN: readonly Shown[] = ["common", "uncommon", "rare"];
export const isShown = (r: string | undefined): r is Shown => (SHOWN as readonly (string | undefined)[]).includes(r);

/** The parts of a family and a rarity, or of any; never what she sets out with, and never a burden. */
export function partsOf(book: Book, family: Exclude<Family, "start"> | null, rarity: Shown | null): string[] {
  return Object.keys(book.cards).filter((id) => {
    const c = book.cards[id];
    return c !== undefined && c.family !== "start" && isShown(c.rarity) && (family === null || c.family === family) && (rarity === null || c.rarity === rarity);
  });
}
/** Those of them that such a stop may show. */
export const shownAt = (book: Book, at: Parameters<Book["mayShow"]>[1], family: Exclude<Family, "start"> | null, rarity: Shown | null): string[] => partsOf(book, family, rarity).filter((id) => book.mayShow(id, at));

/** `n` different parts of a list, each as likely as its rarity makes it against the others still there. `grown`: the share that has grown further already. */
export function show(book: Book, s: RunState, d: Die, from: readonly string[], n: number, grown = book.numbers.furthered[s.act - 1] ?? 0): CardOffer[] {
  const left = [...new Set(from)];
  const weight = (id: string): number => {
    const r = book.cards[id]?.rarity;
    return isShown(r) ? book.numbers.weight[r] : 0;
  };
  const out: CardOffer[] = [];
  while (out.length < n && left.length > 0) {
    let at = d() * left.reduce((sum, id) => sum + weight(id), 0);
    let i = left.findIndex((id) => (at -= weight(id)) < 0);
    if (i < 0) i = left.length - 1;
    const [id] = left.splice(i, 1) as [string];
    const r = book.cards[id]?.rarity;
    if (isShown(r)) s.tally.seen[r]++;
    const level = d() < grown && book.tongue.more(id) ? 1 : 0;
    out.push({ id, level, way: level === 1 ? pick(d, ["own", "metal"] as const) : null });
  }
  return out;
}

export function layWrecks(book: Book, s: RunState, held: readonly { readonly foe: string; readonly parts: readonly string[] }[], rank: Rank, more: number): Wreck[] {
  return held.map((w) => ({ foe: w.foe, parts: show(book, s, die(s.dice, "wrecks"), w.parts, book.numbers.shows[rank] + more), fate: null }));
}

/** Somebody this run has not met, or null when it has met everybody. */
export function somebody(book: Book, s: RunState): string | null {
  const pool = strangers(book, s);
  if (pool.length === 0) return null;
  const id = pick(die(s.dice, "people"), pool);
  s.shown.people.push(id);
  return id;
}
export const strangers = (book: Book, s: RunState): string[] => Object.keys(book.people).filter((id) => book.people[id]?.tier === "plain" && !s.shown.people.includes(id));

/** A signal this run has not shown, of those for the act she is in; null when none is left. One that follows from a choice is promised, and not dealt here. */
export function anySignal(book: Book, s: RunState): string | null {
  const pool = Object.keys(book.signals).filter((id) => book.signals[id]?.after === undefined && !s.shown.signals.includes(id) && (book.signals[id]?.acts ?? [s.act]).includes(s.act));
  return pool.length > 0 ? pick(die(s.dice, "signals"), pool) : null;
}

const DEALS: readonly DealKind[] = ["part", "person", "surgery", "blood"];

/** Every part that a port of an act may sell. */
export const sold = (book: Book, act: number): string[] => shownAt(book, "port", null, null).filter((id) => act <= book.numbers.port.commons || book.cards[id]?.rarity !== "common");
export function layPort(book: Book, s: RunState): Deal[] {
  const d = die(s.dice, "port");
  const { port } = book.numbers;
  const cards = show(book, s, d, sold(book, s.act), port.deals.part, port.grown[s.act - 1] ?? 0);
  const goods = (kind: DealKind): { goods: Goods; price: number } | null => {
    if (kind === "part") {
      const card = cards.shift();
      if (!card) return null;
      return { goods: { kind, card }, price: whole(d, ...port.part[book.cards[card.id]?.rarity as Shown]) + (card.level === 1 ? port.furthered : 0) };
    }
    if (kind === "person") {
      const id = somebody(book, s);
      return id === null ? null : { goods: { kind, id }, price: whole(d, ...port.person) };
    }
    if (kind === "surgery") return { goods: { kind }, price: whole(d, ...port.surgery) };
    const price = whole(d, ...(port.blood as Range));
    return { goods: { kind, n: price * port.each }, price };
  };
  const out: Deal[] = [];
  for (const kind of DEALS) {
    for (let i = 0; i < port.deals[kind]; i++) {
      const g = goods(kind);
      const all = Object.keys(book.traders).filter((id) => book.traders[id]?.sells === kind && !out.some((x) => x.who === id));
      const fresh = all.filter((id) => !s.shown.traders.includes(id));
      if (!g || all.length === 0) continue;
      const who = pick(d, fresh.length > 0 ? fresh : all);
      s.shown.traders.push(who);
      out.push({ who, ...g, done: false });
    }
  }
  return out;
}

/** Every part that may lie in a graveyard of an act. */
export const buried = (book: Book, act: number): string[] => [...shownAt(book, "graveyard", "taken", null), ...book.lies(act)];
export function layGraveyard(book: Book, s: RunState): Thing[] {
  const d = die(s.dice, "graveyard");
  const { graveyard } = book.numbers;
  const parts = show(book, s, d, buried(book, s.act), graveyard.parts).map((card): Thing => ({ card, salvage: null, hands: graveyard.hands[book.cards[card.id]?.rarity as Shown], lifted: false }));
  const others = some(d, Object.keys(book.salvage).filter((id) => (book.salvage[id]?.acts ?? [s.act]).includes(s.act)), graveyard.salvage);
  return [...parts, ...others.map((id): Thing => ({ card: null, salvage: id, hands: book.salvage[id]?.hands ?? 1, lifted: false }))];
}
