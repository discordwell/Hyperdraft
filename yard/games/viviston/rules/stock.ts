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
  const out: CardOffer[] = [];
  while (out.length < n && left.length > 0) out.push(offer(book, s, d, draw(book, d, left), grown));
  return out;
}
/** Takes one out of `left`, each as likely as its rarity makes it. */
function draw(book: Book, d: Die, left: string[]): string {
  const weight = (id: string): number => {
    const r = book.cards[id]?.rarity;
    return isShown(r) ? book.numbers.weight[r] : 0;
  };
  let at = d() * left.reduce((sum, id) => sum + weight(id), 0);
  const i = left.findIndex((id) => (at -= weight(id)) < 0);
  return left.splice(i < 0 ? left.length - 1 : i, 1)[0] as string;
}
function offer(book: Book, s: RunState, d: Die, id: string, grown: number): CardOffer {
  const r = book.cards[id]?.rarity;
  if (isShown(r)) s.tally.seen[r]++;
  const level = d() < grown && book.tongue.more(id) ? 1 : 0;
  return { id, level, way: level === 1 ? pick(d, ["own", "metal"] as const) : null };
}

/**
 * What the wrecks she holds show. Those of one kind are dealt from one row of its parts: each goes on where the one before
 * it stopped, and from the end of the row at its head again. So the second first shows what the first did not.
 */
export function layWrecks(book: Book, s: RunState, held: readonly { readonly foe: string; readonly parts: readonly string[] }[], rank: Rank, more: number): Wreck[] {
  const d = die(s.dice, "wrecks"), rows = new Map<string, { readonly row: readonly string[]; at: number }>();
  const lay = (parts: readonly string[]): { readonly row: readonly string[]; at: number } => { const left = [...parts]; return { row: parts.map(() => draw(book, d, left)), at: 0 }; };
  return held.map(({ foe, parts }) => {
    const r = rows.get(foe) ?? lay(parts);
    rows.set(foe, r);
    const n = Math.min(r.row.length, showsOn(book, foe, rank) + more);
    return { foe, parts: Array.from({ length: n }, () => offer(book, s, d, r.row[r.at++ % r.row.length] as string, book.numbers.furthered[s.act - 1] ?? 0)), fate: null };
  });
}
/** How many parts a wreck shows after such a fight. A ship that stands in no group and comes only when it is called shows what one does after a plain fight. */
const showsOn = (book: Book, foe: string, rank: Rank): number => book.numbers.shows[Object.values(book.groups).some((g) => g.foes.includes(foe)) ? rank : "fight"];

/** Somebody this run has not met, or null when it has met everybody. */
export function somebody(book: Book, s: RunState): string | null {
  const pool = strangers(book, s);
  if (pool.length === 0) return null;
  const id = pick(die(s.dice, "people"), pool);
  s.shown.people.push(id);
  return id;
}
/** All who sit in a lifeboat; nobody, once the run has met everybody. */
export const layLifeboat = (book: Book, s: RunState): string[] => Array.from({ length: book.numbers.lifeboat }, () => somebody(book, s)).filter((id) => id !== null);
export const strangers = (book: Book, s: RunState): string[] => Object.keys(book.people).filter((id) => book.people[id]?.tier === "plain" && !s.shown.people.includes(id));

/** A signal this run has not shown, of those for the act she is in and those that `wait` their turn among them; null when none is left. */
export function anySignal(book: Book, s: RunState, wait: readonly string[] = []): string | null {
  const pool = Object.keys(book.signals).filter((id) => wait.includes(id) || (book.signals[id]?.after === undefined && !s.shown.signals.includes(id) && (book.signals[id]?.acts ?? [s.act]).includes(s.act)));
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
  // Nothing lies there twice in a run until she has seen it all.
  const all = Object.keys(book.salvage).filter((id) => (book.salvage[id]?.acts ?? [s.act]).includes(s.act));
  const fresh = some(d, all.filter((id) => !s.shown.salvage.includes(id)), graveyard.salvage);
  const others = [...fresh, ...some(d, all.filter((id) => !fresh.includes(id)), graveyard.salvage - fresh.length)];
  s.shown.salvage = [...new Set([...s.shown.salvage, ...others])];
  return [...parts, ...others.map((id): Thing => ({ card: null, salvage: id, hands: book.salvage[id]?.hands ?? 1, lifted: false }))];
}
