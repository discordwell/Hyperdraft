// How large a game's pool is, how long its run, and how often a run shows a given card (the owner, 2026-12-29: "we need to be aware of what the
// card pool is and how many times we are expected to see a card in the average course of play"). Every game is walked into the same
// record, whichever rules it stands on, and Slay the Spire is dealt into it too (spire.ts): one reading for all of them.

/** Something laid out to choose from, once: after a fight, in a shop, at an event. `given`: it came unasked, and nothing was chosen. */
export type Offer = { readonly act: number; readonly from: "fight" | "hard" | "boss" | "shop" | "opening" | "event" | "given"; readonly what: string; readonly ids: readonly string[]; readonly took: readonly string[] };
export type Met = { readonly act: number; readonly what: "fight" | "hard" | "boss" | "event"; readonly id: string; /** The kind of stop an event stands at, where a game has several. */ readonly at?: string };
export type Seen = {
  readonly seed: number;
  /** It came to its last fight. */
  readonly whole: boolean;
  readonly end: string;
  readonly offers: readonly Offer[];
  readonly met: readonly Met[];
  /** Stops made in each act, its last fight with them. */
  readonly stops: readonly number[];
  /** Cards it began and ended with, and how many of those had been made better. */
  readonly deck: { readonly first: number; readonly last: number; readonly better: number };
};
/** What can be shown: `cards` by rarity, then whatever else a run is given, by what the game calls it. */
export type Pool = { readonly what: string; readonly group: string; readonly ids: readonly string[] };
export type Stock = { readonly title: string; readonly acts: number; readonly pools: readonly Pool[]; readonly foes: readonly { readonly act: number; readonly what: "fight" | "hard" | "boss"; readonly ids: readonly string[] }[]; readonly names: Readonly<Record<string, string>>; /** The kinds of deck there are, by the game's own list, with the cards that make one. */ readonly kinds?: readonly { readonly name: string; readonly ids: readonly string[] }[] };
export type Counted = { readonly stock: Stock; readonly runs: readonly Seen[] };

export const CARD = "card";
export const RARITIES = ["common", "uncommon", "rare"] as const;

export type Reading = {
  readonly what: string;
  readonly group: string;
  readonly pool: number;
  /** Shown a run, and how many different ones. */
  readonly shown: number;
  readonly different: number;
  /** The share of runs that show a given one, what luck leaves open of that (95%), the same by the end of Act 1, and the ones shown least and most. */
  readonly chance: number;
  readonly give: number;
  readonly act1: number;
  readonly least: readonly [string, number];
  readonly most: readonly [string, number];
  /** How often it is shown in a run that shows it. */
  readonly times: number;
  /** Of those taken in Act 1, the share that is shown once more later; and the share of runs that show a given one after Act 1, and one of three given ones. */
  readonly again: number | null;
  readonly partner: number;
  readonly ofThree: number;
  /** Of the ones either of two runs shows, the share that both show. */
  readonly alike: number;
  readonly never: readonly string[];
};
export type Length = {
  readonly acts: number;
  /** Stops an act. */
  readonly stops: readonly number[];
  /** A run's fights by rank, its events, and those of its first act. */
  readonly met: Readonly<Record<Met["what"], number>>;
  readonly met1: Readonly<Record<Met["what"], number>>;
  /** Card offers a run by where they come from: how many, faces on each, cards taken. */
  readonly offers: readonly { readonly from: Offer["from"]; readonly n: number; readonly faces: number; readonly took: number }[];
  /** Card offers, cards shown, chosen and given, a run and in Act 1. */
  readonly all: { readonly n: number; readonly shown: number; readonly took: number; readonly given: number };
  readonly act1: { readonly n: number; readonly shown: number; readonly took: number; readonly given: number };
  readonly deck: { readonly first: number; readonly last: number; readonly better: number };
};
/** Cards of one kind of deck: how many there are, how many a run shows, how many of those in Act 1, and the share of card offers that show one. */
export type KindReading = { readonly name: string; readonly cards: number; readonly shown: number; readonly act1: number; readonly offers: number };
export type MetReading = { readonly act: number; readonly what: Met["what"]; readonly pool: number; readonly a: number; readonly chance: number };
export type Read = { readonly runs: number; readonly cut: number; readonly length: Length; readonly groups: readonly Reading[]; readonly kinds: readonly KindReading[]; readonly foes: readonly MetReading[]; /** By the kind of stop they stand at, the largest pool first; a stop that always asks the same is no event. */ readonly events: readonly (Omit<MetReading, "act" | "what"> & { readonly at: string })[] };

const mean = (xs: readonly number[]): number => (xs.length === 0 ? 0 : xs.reduce((a, x) => a + x, 0) / xs.length);
const give = (xs: readonly number[]): number => {
  const m = mean(xs);
  return 1.96 * Math.sqrt(mean(xs.map((x) => (x - m) ** 2)) / Math.max(1, xs.length));
};

/** The chance that one of three given ones is among these, for every three alike: 1 - C(P-k, 3) / C(P, 3), with k of P there. */
const oneOfThree = (P: number, k: number): number => (P < 3 ? (k > 0 ? 1 : 0) : 1 - Math.max(0, ((P - k) * (P - k - 1) * (P - k - 2)) / (P * (P - 1) * (P - 2))));

function readPool(runs: readonly Seen[], { what, group, ids }: Pool): Reading {
  const of = new Set(ids), P = Math.max(1, ids.length), n = Math.max(1, runs.length);
  const shownIn = new Map<string, number>(ids.map((id) => [id, 0]));
  const each = runs.map((r) => {
    const offers = r.offers.flatMap((o, at) => (o.what === what ? o.ids.flatMap((id) => (of.has(id) ? [{ id, act: o.act, at, took: o.took.includes(id) }] : [])) : []));
    const set = new Set(offers.map((o) => o.id));
    for (const id of set) shownIn.set(id, shownIn.get(id)! + 1);
    const mine = offers.filter((o) => o.act === 1 && o.took);
    return {
      set, n: offers.length, first: new Set(offers.filter((o) => o.act === 1).map((o) => o.id)).size, later: new Set(offers.filter((o) => o.act > 1).map((o) => o.id)).size,
      took: mine.length, again: mine.filter((m) => offers.some((o) => o.id === m.id && o.at > m.at)).length,
    };
  });
  const by = [...shownIn].sort((a, b) => b[1] - a[1]);
  const took = each.reduce((a, r) => a + r.took, 0);
  // Two runs alike: pairs of neighbours are enough, for the seeds are nobody's choice.
  const alike = each.slice(1).map((r, i) => {
    const both = [...r.set].filter((id) => each[i]!.set.has(id)).length, either = r.set.size + each[i]!.set.size - both;
    return either === 0 ? 0 : both / either;
  });
  const shown = mean(each.map((r) => r.n)), different = mean(each.map((r) => r.set.size));
  return {
    what, group, pool: ids.length, shown, different,
    chance: different / P, give: give(each.map((r) => r.set.size / P)), act1: mean(each.map((r) => r.first / P)),
    most: [by[0]?.[0] ?? "", (by[0]?.[1] ?? 0) / n], least: [by.at(-1)?.[0] ?? "", (by.at(-1)?.[1] ?? 0) / n],
    times: different === 0 ? 0 : shown / different,
    again: took < 20 ? null : each.reduce((a, r) => a + r.again, 0) / took, partner: mean(each.map((r) => r.later / P)), ofThree: mean(each.map((r) => oneOfThree(P, r.later))),
    alike: mean(alike), never: by.filter(([, k]) => k === 0).map(([id]) => id),
  };
}

/** `pool`: every card an offer can show. What comes without one and is none of them (a beer, a burden, a card for one fight) is no card that joins. */
function lengthOf(runs: readonly Seen[], acts: number, pool: ReadonlySet<string>): Length {
  const kinds = ["fight", "hard", "boss", "event"] as const, froms = ["opening", "fight", "hard", "boss", "event", "shop"] as const;
  const met = (at: (act: number) => boolean) => Object.fromEntries(kinds.map((k) => [k, mean(runs.map((r) => r.met.filter((m) => m.what === k && at(m.act)).length))])) as Record<Met["what"], number>;
  const cards = (r: Seen, act?: number) => r.offers.filter((o) => o.what === CARD && (act === undefined || o.act === act) && (o.from !== "given" || pool.has(o.ids[0]!)));
  const all = (act?: number) => ({
    n: mean(runs.map((r) => cards(r, act).filter((o) => o.from !== "given").length)),
    shown: mean(runs.map((r) => cards(r, act).filter((o) => o.from !== "given").reduce((a, o) => a + o.ids.length, 0))),
    took: mean(runs.map((r) => cards(r, act).filter((o) => o.from !== "given").reduce((a, o) => a + o.took.length, 0))),
    given: mean(runs.map((r) => cards(r, act).filter((o) => o.from === "given").reduce((a, o) => a + o.ids.length, 0))),
  });
  return {
    acts, stops: Array.from({ length: acts }, (_, i) => mean(runs.map((r) => r.stops[i] ?? 0))), met: met(() => true), met1: met((a) => a === 1),
    offers: froms.flatMap((from) => {
      const of = runs.map((r) => cards(r).filter((o) => o.from === from)), n = mean(of.map((x) => x.length));
      return n === 0 ? [] : [{ from, n, faces: mean(of.flat().map((o) => o.ids.length)), took: mean(of.map((x) => x.reduce((a, o) => a + o.took.length, 0))) }];
    }),
    all: all(), act1: all(1),
    deck: { first: mean(runs.map((r) => r.deck.first)), last: mean(runs.map((r) => r.deck.last)), better: mean(runs.map((r) => r.deck.better)) },
  };
}

/** Fewer cards than this are a trick and no kind of deck. */
const FEW = 5;
function kindsOf(runs: readonly Seen[], { kinds = [], pools }: Stock): KindReading[] {
  const pool = new Set(pools.flatMap((p) => (p.what === CARD ? p.ids : [])));
  return kinds.flatMap(({ name, ids }) => {
    const of = new Set(ids.filter((id) => pool.has(id)));
    if (of.size < FEW) return [];
    const cards = runs.map((r) => r.offers.flatMap((o) => (o.what === CARD && o.from !== "given" ? [{ act: o.act, n: o.ids.filter((id) => of.has(id)).length }] : [])));
    const sum = (r: readonly { readonly n: number }[]): number => r.reduce((a, o) => a + o.n, 0), all = cards.flat();
    return [{ name, cards: of.size, shown: mean(cards.map(sum)), act1: mean(cards.map((r) => sum(r.filter((o) => o.act === 1)))), offers: all.filter((o) => o.n > 0).length / Math.max(1, all.length) }];
  });
}

/** An event is told by what is chosen between there (ways joined by `|`); met with less to pay with it shows fewer of them, and is the same one. */
function sameEvents(ids: readonly string[]): ReadonlyMap<string, string> {
  const known: { readonly id: string; readonly ways: ReadonlySet<string> }[] = [], is = new Map<string, string>();
  for (const id of [...new Set(ids)].sort((a, b) => b.split("|").length - a.split("|").length)) {
    const ways = id.split("|"), one = known.find((k) => ways.every((w) => k.ways.has(w)));
    if (one === undefined) known.push({ id, ways: new Set(ways) });
    is.set(id, one?.id ?? id);
  }
  return is;
}

export function read({ stock, runs: all }: Counted): Read {
  const runs = all.filter((r) => r.whole);
  const events = new Map<string, { readonly n: number; readonly id: string }[]>();
  runs.forEach((r, n) => r.met.forEach((m) => {
    if (m.what === "event") events.set(m.at ?? "event", [...(events.get(m.at ?? "event") ?? []), { n, id: m.id }]);
  }));
  return {
    runs: runs.length, cut: all.length - runs.length, length: lengthOf(runs, stock.acts, new Set(stock.pools.flatMap((p) => (p.what === CARD ? p.ids : [])))), groups: stock.pools.map((p) => readPool(runs, p)), kinds: kindsOf(runs, stock),
    foes: stock.foes.map(({ act, what, ids }) => {
      const met = runs.map((r) => r.met.flatMap((m) => (m.act === act && m.what === what ? [m.id] : [])));
      const known = new Set([...ids, ...met.flat()]);
      return { act, what, pool: known.size, a: mean(met.map((x) => x.length)), chance: mean(met.map((x) => new Set(x).size / known.size)) };
    }),
    events: [...events].flatMap(([at, met]) => {
      const one = sameEvents(met.map((m) => m.id)), pool = new Set(one.values()).size, n = Math.max(1, runs.length);
      return pool < 2 ? [] : [{ at, pool, a: met.length / n, chance: new Set(met.map((m) => `${m.n} ${one.get(m.id)}`)).size / (n * pool) }];
    }).sort((x, y) => y.pool - x.pool),
  };
}

/** The pool whose even draw shows a given one in this share of runs, at so many shown a run. */
export function poolFor(shown: number, chance: number): number {
  for (let p = 1; p < 2_000; p++) if (1 - (1 - 1 / p) ** shown <= chance) return p;
  return 2_000;
}
