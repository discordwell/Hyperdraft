// What the run lays before the player: the parts a wreck shows, a port's deals, a graveyard's things, who asks to come
// aboard. Every roll is made as the thing is shown, so nothing that is still to come lies in the state for anyone to read.

import type { Book, Has, Range } from "./book.ts";
import { type Die, die, pick, some, whole } from "./dice.ts";
import { freshest } from "./fresh.ts";
import { aboutHere } from "./about.ts";
import { canChoose, comesTo, foesIn, joinedParts, offersOf, rulesOf, standsIn } from "./reckon.ts";
import { isOpen } from "./returns.ts";
import type { Asker, CardOffer, Deal, DealKind, Family, Goods, Prisoner, Rank, RunState, Shown, Signal, Thing, Wreck } from "./types.ts";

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

/**
 * What goes with what she has begun: it is shown `leans` times as often, at docks, on wrecks, in quiet water and among those who ask to come aboard. (The lead, 2026-12-27, after the owner: "you just
 * need to be able to actually make it happen!" Of 96 runs that wanted a chain of hands 62 ended without one part for it.) Somebody aboard counts twice, for they are in every fight, and so does a part that
 * has grown further: on that she builds. What she took last is answered at once, however little of it she has yet, and what she takes next takes its place: among eight other parts the first one for a
 * chain had changed nothing. Of several that are shown together the last one does not lean, so that something else can always come. And parts that do nothing without others of their kind come rarely until
 * she has one: whoever wants none of it meets no other game for it. (The owner, 2026-12-27: "I definitely don't want it to be something that if you don't use then the final boss is just a huge PITA".)
 */
export const withHers = (book: Book, s: RunState): ReturnType<Book["goesWith"]> => {
  const parts = joinedParts(s), lately = s.story.toReversed().flatMap((l): NonNullable<Has["lately"]> => (l.what === "joined" && parts.some((c) => c.id === l.id) ? [{ part: l.id }] : l.what === "aboard" && s.people.some((p) => p.id === l.id) ? [{ person: l.id }] : []));
  return book.goesWith({ parts: parts.flatMap((c) => (c.way === null ? [c.id] : [c.id, c.id])), people: s.people.flatMap((p) => [p.id, p.id]), lately });
};

/** `n` different parts of a list, each as likely as its rarity makes it against the others still there. `grown`: the share that has grown further already. */
export function show(book: Book, s: RunState, d: Die, from: readonly string[], n: number, grown = book.numbers.furthered[s.act - 1] ?? 0): CardOffer[] {
  const left = [...new Set(from)];
  const out: CardOffer[] = [];
  while (out.length < n && left.length > 0) out.push(offer(book, s, d, draw(book, s, d, left, [], n > 1 && out.length === n - 1), grown));
  return out;
}
/** What she may grow where she lies still: each comes better already, in her own way, as no part torn off a ship does. (2026-12-24: growing is to give what metal cannot.) */
export const layGrown = (book: Book, s: RunState): CardOffer[] => show(book, s, die(s.dice, "quiet"), shownAt(book, "quiet", "grown", null), rulesOf(book, s).grown, 1).map((c) => (c.level === 1 ? { ...c, way: "own" } : c));
/** Takes one out of `left`, each as likely as its rarity makes it, or as `odds` say, more if it goes with what she set out with or has begun, unless it is to be `free` of that, and less with each one of it that is in `deck` already. */
function draw(book: Book, s: RunState, d: Die, left: string[], deck: RunState["deck"] = [], free = false, odds?: ReadonlyMap<string, number>): string {
  const hers = withHers(book, s), goWith = [...(s.start === undefined ? [] : (book.starts[s.start]?.goWith ?? [])), ...(free ? [] : hers.parts)];
  const weight = (id: string): number => {
    const r = book.cards[id]?.rarity;
    return isShown(r) ? (odds?.get(id) ?? book.numbers.weight[r]) * (goWith.includes(id) ? book.numbers.leans : 1) * (hers.waits[id] ?? 1) * book.numbers.again ** deck.filter((c) => c.id === id).length : 0;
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
 * What the wrecks she holds show: first one part of that ship's own (`Foe.parts`), as likely as `ownOdds` has it; then others out of all that its people make, as likely as their rarity makes them, and now and then one
 * that they have stolen (`Book.beside`). (Asked for so by the owner, 2026-12-28: "Maybe it's a part from a list and then parts from sort of a random list.") No two wrecks of a fight show the same, as long as there are enough others (`unlike`).
 * A part she has left lying `leaves` times in this act is not shown, unless the ship has no other of its own (asked for so, 2026-12-23), and one that does nothing without others of its kind comes rarely (`withHers`).
 */
export function layWrecks(book: Book, s: RunState, held: readonly { readonly foe: string; readonly parts: readonly string[]; readonly at?: number }[], rank: Rank, more: number): Wreck[] {
  const d = die(s.dice, "wrecks"), shown = new Set<string>(), often = (id: string): boolean => (s.shown.left?.[id] ?? 0) >= book.numbers.leaves;
  /** One of the first of these lists that has any. */
  const one = (lists: readonly (readonly string[])[], odds?: ReadonlyMap<string, number>): string[] => {
    const from = lists.find((ids) => ids.length > 0); if (from === undefined) return [];
    const id = draw(book, s, d, [...from], s.deck, false, odds); shown.add(id); return [id];
  };
  const isNew = (ids: readonly string[]): string[] => ids.filter((id) => !shown.has(id)), wanted = (ids: readonly string[]): string[] => isNew(ids).filter((id) => !often(id));
  // The own ones of all come first, so that no other wreck has shown them already. A rare one that alone is left is not sure for that.
  const own = held.map(({ foe, parts }) => { const odds = ownOdds(book, parts, rankFor(book, foe, rank)), most = Math.max(...odds.values()), seldom = (ids: readonly string[]): boolean => ids.every((id) => (odds.get(id) ?? 0) < most); return one([wanted(parts), isNew(parts)].filter((ids) => !seldom(ids)).concat([[...parts]]), odds); });
  return held.map(({ foe, at }, i) => {
    const { made, stolen } = book.beside(foe), odds = besideOdds(book, [...made, ...stolen]), ids = [...(own[i] as string[])], n = showsOn(book, foe, rank) + more;
    const from = (all: readonly string[]): string[] => unlike(all, shown, ids, odds).filter((id) => !often(id));
    while (ids.length < n) { const next = one(d() < book.numbers.stolen ? [from(stolen), from(made)] : [from(made), from(stolen)], odds); if (next.length === 0) break; ids.push(...next); }
    return { foe, parts: ids.map((id) => offer(book, s, d, id, book.numbers.furthered[s.act - 1] ?? 0)), fate: null, ...(at === undefined ? {} : { at }) };
  });
}
/**
 * How likely each of a ship's own parts is. At a plain fight a rare one comes `rareAt.own` of the time and the others share the rest; at a prison ship and at the way out, where it was fought for, all are alike. (Asked for so by the lead,
 * 2026-12-28: a great find may come early, and its price is how rare it is. With all alike everywhere 72 of 96 decks had two rares or more at the end, where 20 had them before; now it is about one in three, by whoever takes what is rare.)
 */
export function ownOdds(book: Pick<Book, "cards" | "numbers">, own: readonly string[], rank: Rank): ReadonlyMap<string, number> {
  const rare = own.filter((id) => book.cards[id]?.rarity === "rare"), others = own.length - rare.length, all = rank === "fight" && rare.length > 0 && others > 0 ? book.numbers.rareAt.own : rare.length / Math.max(1, own.length);
  return new Map(own.map((id) => [id, rare.includes(id) ? all / rare.length : (1 - all) / others]));
}
/** What each of the others weighs. */
export const besideOdds = (book: Pick<Book, "cards" | "numbers">, ids: readonly string[]): ReadonlyMap<string, number> => new Map(ids.map((id) => { const r = book.cards[id]?.rarity; return [id, !isShown(r) ? 0 : r === "rare" ? book.numbers.rareAt.beside : book.numbers.weight[r]]; }));
/** Those that the wrecks before have not shown; and once they have shown the better half of them, any but those of this very wreck: else the ninth ship of The Muster had all that is rare, for nothing else was left. */
export function unlike(all: readonly string[], shown: ReadonlySet<string>, mine: readonly string[], odds: ReadonlyMap<string, number>): string[] {
  const much = (ids: readonly string[]): number => ids.reduce((sum, id) => sum + (odds.get(id) ?? 0), 0), left = all.filter((id) => !shown.has(id));
  return 2 * much(left) >= much(all) ? left : all.filter((id) => !mine.includes(id));
}
/** What a wreck counts for after such a fight: a ship that stands in no group and comes only when it is called is one of a plain fight. */
const rankFor = (book: Book, foe: string, rank: Rank): Rank => (Object.values(book.groups).some((g) => standsIn(g, foe)) ? rank : "fight");
const showsOn = (book: Book, foe: string, rank: Rank): number => book.numbers.shows[rankFor(book, foe, rank)];
/** All the numbers of parts that wrecks of a fight with these ships show, the least first. Whatever a ship of them calls stands in no group. */
export const showsIn = (book: Book, foes: readonly string[], rank: Rank): readonly number[] => {
  const called = foes.some((id) => book.foes[id]?.wrecks === "more");
  return [...new Set([...(called ? [book.numbers.shows.fight] : []), book.numbers.shows[rank]])].sort((a, b) => a - b);
};

/** Whoever asks nothing in return for being aboard. */
export function costless(book: Pick<Book, "people">, id: string): boolean {
  const p = book.people[id];
  return (p?.fight ?? p?.run)?.asks === undefined;
}
/** Whether they can be met in this act. */
export const metIn = (book: Pick<Book, "people">, id: string, act: number): boolean => book.people[id]?.acts?.includes(act) ?? true;
/** Whether all who ask may be left. In a lifeboat one can be taken who costs nothing, and one is: only an older build's may be without. (Asked for so, 2026-12-23.) */
export const mayRefuse = (book: Pick<Book, "people">, ask: { readonly who: readonly string[]; readonly from: Asker }): boolean => ask.from !== "lifeboat" || !ask.who.some((id) => costless(book, id));
/** The lifeboats of this run that nobody has been laid in yet. */
const unlaid = (book: Book, s: RunState): number =>
  (book.numbers.acts - s.act) * book.numbers.stops.lifeboat + s.chart.stops.filter((x) => x.kind === "lifeboat" && !s.been.includes(x.id) && s.told.lifeboats[x.id] === undefined).length;

/** Who may come of all this run has not met: those who cost nothing are kept back while there are only as many as lifeboats still to come. */
export const mayCome = (book: Pick<Book, "people">, unmet: readonly string[], ahead: number): string[] =>
  unmet.filter((id) => costless(book, id)).length > ahead ? [...unmet] : unmet.filter((id) => !costless(book, id));

/** One of these; whoever goes with what she has begun is met more often (`withHers`), unless there is somebody to be met whatever she has. */
const meet = (book: Book, s: RunState, d: Die, pool: readonly string[], free = false): string | null => {
  if (pool.length === 0) return null;
  const hers = free ? [] : withHers(book, s).people, id = pick(d, pool.flatMap((x) => Array.from({ length: hers.includes(x) ? book.numbers.leans : 1 }, () => x)));
  s.shown.people.push(id);
  return id;
};
/** Everybody who may be the next stranger this run meets. */
const next = (book: Book, s: RunState): string[] => mayCome(book, strangers(book, s), unlaid(book, s));
/** So many this run has not met; fewer, or nobody, once it has met the others. */
export const somebodies = (book: Book, s: RunState, n: number): string[] => Array.from({ length: n }, () => somebody(book, s)).filter((id) => id !== null);
/** Somebody this run has not met, or null when there is nobody left who may come. */
export const somebody = (book: Book, s: RunState): string | null => meet(book, s, die(s.dice, "people"), freshest(next(book, s), s.before?.people));
/**
 * Who asks to come aboard once such a group is beaten; null: nobody. Whoever is locked up in one of its ships, unless this run has met
 * them already, aboard or left behind, or the run before had them. A prison ship always holds something: without such a name it is a stranger, whom the dice choose
 * only then, and with nobody left to meet it is containers. The chart shows it before she goes there, and the fight that is won frees by it.
 */
export function prisoner(book: Book, s: RunState, rank: Rank, group: string): Prisoner | null {
  // Whoever was in the run before sits there no second time running: then it is somebody else, too (asked for so by the owner, 2026-12-27: "your essentially crew that joins will need variety").
  const justNow = rank === "hard" ? (s.before?.people.at(-1) ?? "").split(" ") : [];
  const id = foesIn(book, s, group).map((f) => book.foes[f]?.frees).find((p) => p !== undefined && !s.shown.people.includes(p) && !justNow.includes(p));
  if (id !== undefined) return { is: "person", id };
  if (rank !== "hard") return null;
  return next(book, s).length > 0 ? { is: "stranger" } : { is: "containers", n: book.numbers.noPerson };
}
/**
 * All who sit in a lifeboat, in any order; nobody, once the run has met everybody. One of them at least costs nothing to have aboard,
 * always, so that one can be taken every time. (Asked for so, 2026-12-23.)
 */
export function layLifeboat(book: Book, s: RunState): string[] {
  const d = die(s.dice, "people"), one = meet(book, s, d, freshest(strangers(book, s).filter((id) => costless(book, id)), s.before?.people), true);
  const others = Array.from({ length: book.numbers.lifeboat - (one === null ? 0 : 1) }, () => somebody(book, s));
  return some(d, [one, ...others].filter((id) => id !== null), book.numbers.lifeboat);
}
export const strangers = (book: Book, s: RunState): string[] => Object.keys(book.people).filter((id) => book.people[id]?.tier === "plain" && metIn(book, id, s.act) && !s.shown.people.includes(id));

/** Whether a choice at it brings somebody back. */
const bringsBack = (book: Book, id: string): boolean => book.signals[id]?.choices.some((c) => c.gain.some((u) => u.v === "promise")) ?? false;
/**
 * A signal this run has not shown, of those for the act she is in; null when none is left. As long as somebody is to come back for a
 * choice of this act, none is drawn that brings another back: sooner one of another act that is whole in itself (asked for so, 2026-12-24).
 * Of those that may come, one that no run before this had, or the one that was the longest ago (`fresh.ts`).
 * Never one in which she could do nothing as she is now (asked for so, 2026-12-27: "in every state an event can be met in, at least one choice can be paid and does something").
 */
export function anySignal(book: Book, s: RunState): string | null {
  const fresh = Object.entries(book.signals).filter(([, x]) => x.after === undefined && x.inside === undefined && comesTo(book, s, x)).map(([id]) => id).filter((id) => { if (s.shown.signals.includes(id)) return false; const about = aboutHere(book, s, id); return canChoose(book, s, offersOf(book, s, about === undefined ? { id } : { id, about })); });
  const here = fresh.filter((id) => (book.signals[id]?.acts ?? [s.act]).includes(s.act));
  const whole = (ids: readonly string[]): string[] => ids.filter((id) => !bringsBack(book, id));
  const pools = isOpen(s) ? [whole(here), whole(fresh), here] : [here];
  const pool = pools.find((ids) => ids.length > 0);
  return pool === undefined ? null : pick(die(s.dice, "signals"), freshest(pool, s.before?.events));
}

/** A wreck that nothing was broken of: it shows every part of its own, and one more. */
export function layWhole(book: Book, s: RunState, foe: string): Wreck {
  const d = die(s.dice, "wrecks"), own = book.foes[foe]?.parts ?? [], others = book.beside(foe).made.filter((id) => !own.includes(id));
  return { foe, parts: [...own, ...(others.length === 0 ? [] : [draw(book, s, d, others, s.deck)])].map((id) => offer(book, s, d, id, book.numbers.furthered[s.act - 1] ?? 0)), fate: null };
}

const DEALS: readonly DealKind[] = ["part", "person", "surgery", "blood"];

/** Her own new parts, common or not: one of a port's parts is always one of these, in every act. (Asked for so, 2026-12-24.) */
export const hers = (book: Book): string[] => shownAt(book, "port", "grown", null);
/** Every part that a port of an act may sell beside that one. */
export const sold = (book: Book, act: number): string[] => shownAt(book, "port", null, null).filter((id) => act <= book.numbers.port.commons || book.cards[id]?.rarity !== "common");
export function layPort(book: Book, s: RunState): Deal[] {
  const d = die(s.dice, "port");
  const { port } = book.numbers;
  const better = port.grown[s.act - 1] ?? 0, own = show(book, s, d, hers(book), 1, better);
  const one = show(book, s, d, book.sure("port", s.act), 1, better), had = [...own, ...one].map((c) => c.id);
  const cards = [...own, ...one, ...show(book, s, d, sold(book, s.act).filter((id) => !had.includes(id)), port.deals.part - had.length, better)];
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
  const one = show(book, s, d, book.sure("graveyard", s.act), 1), had = one.map((c) => c.id);
  const parts = [...one, ...show(book, s, d, buried(book, s.act).filter((id) => !had.includes(id)), graveyard.parts - one.length)].map((card): Thing => ({ card, salvage: null, hands: graveyard.hands[book.cards[card.id]?.rarity as Shown], lifted: false }));
  // Nothing lies there twice in a run until she has seen it all.
  const all = Object.keys(book.salvage).filter((id) => (book.salvage[id]?.acts ?? [s.act]).includes(s.act));
  const fresh = some(d, all.filter((id) => !s.shown.salvage.includes(id)), graveyard.salvage);
  const others = [...fresh, ...some(d, all.filter((id) => !fresh.includes(id)), graveyard.salvage - fresh.length)];
  s.shown.salvage = [...new Set([...s.shown.salvage, ...others])];
  return [...parts, ...others.map((id): Thing => ({ card: null, salvage: id, hands: book.salvage[id]?.hands ?? 1, lifted: false }))];
}
