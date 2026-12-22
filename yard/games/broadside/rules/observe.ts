// What the player may see of a run, as data for the page. What is hidden (what an unknown stop will be, what a fight
// will pay in cards, how near a rare is, the draw pile's order) is left out here and nowhere else.

import type { Book } from "./book.ts";
import { ahead, stopOf } from "./chart.ts";
import { asked, berthsOf, pickable, rulesOf } from "./reckon.ts";
import type { Act, Ask, Begin, CardInDeck, CardOffer, Difficulty, Held, Rank, Rules, RunState, Stop, Tally, Use } from "./types.ts";

/** What winning a fight pays, for the chart to say before it is chosen. */
export type Pay = { readonly gold: readonly [number, number]; readonly artifact: boolean; readonly cards: number };

export type SeenStop = Stop & {
  /** `taken`: the ship was here. `passed`: its row is behind the ship. */
  readonly been: "taken" | "passed" | "ahead";
  /** The ship may sail here now. */
  readonly open: boolean;
  readonly pays: Pay | null;
};

/** A ware with what it costs now; `open`: the purse holds that much. */
export type SeenWare<T> = T & { readonly price: number; readonly sale: boolean; readonly open: boolean };

export type Page =
  | Extract<Ask, { ask: "offer" }>
  | (Omit<Extract<Ask, { ask: "pick" }>, "rest"> & { /** The cards that can be picked. */ readonly cards: readonly string[] })
  | { readonly at: "chart" }
  | { readonly at: "fight"; readonly rank: Rank; readonly group: string; readonly fight: unknown }
  | { readonly at: "shop"; readonly cards: readonly SeenWare<CardOffer>[]; readonly artifacts: readonly SeenWare<{ readonly id: string }>[]; readonly odd: readonly SeenWare<{ readonly id: string; readonly words: string }>[]; readonly removal: { readonly price: number; readonly open: boolean } | null }
  | { readonly at: "dock"; readonly berths: readonly { readonly id: string; readonly words: string; readonly open: boolean; /** Hull this mends, exactly. */ readonly mends: number }[] }
  | { readonly at: "event"; readonly id: string; readonly choices: readonly { readonly id: string; readonly price: string; readonly gain: string; /** The same in verbs, for the page to draw. */ readonly pays: readonly Use[]; readonly gives: readonly Use[]; readonly open: boolean }[] }
  | { readonly at: "seam"; /** Hull mended on the way to the next act. */ readonly mends: number }
  | { readonly at: "end"; readonly won: boolean };

export type Observation = {
  readonly difficulty: Difficulty;
  readonly act: number;
  readonly acts: number;
  readonly hull: number;
  readonly hullMax: number;
  readonly gold: number;
  readonly deck: readonly CardInDeck[];
  readonly artifacts: readonly Held[];
  readonly rules: Rules;
  /** What the next fight will begin with, and what the last boss will. */
  readonly begins: readonly Begin[];
  readonly story: RunState["story"];
  /** What was chosen at the roadside, for the last pages. */
  readonly chosen: RunState["chosen"];
  readonly chart: { readonly stops: readonly SeenStop[]; readonly at: string | null; readonly boss: string };
  readonly page: Page;
  readonly legal: readonly Act[];
  readonly tally: Tally;
};

export function observe(book: Book, s: RunState, legal: readonly Act[]): Observation {
  const rules = rulesOf(book, s);
  return {
    difficulty: s.difficulty, act: s.act, acts: book.numbers.acts, hull: s.hull, hullMax: s.hullMax, gold: s.gold,
    deck: s.deck, artifacts: s.artifacts, rules, begins: s.begins, story: s.story, chosen: s.chosen, legal, tally: s.tally,
    chart: { stops: seenStops(book, s, rules, legal), at: s.path.at(-1) ?? null, boss: s.boss },
    page: pageOf(book, s, rules, legal),
  };
}

function seenStops(book: Book, s: RunState, rules: Rules, legal: readonly Act[]): SeenStop[] {
  const at = s.path.at(-1);
  const row = at === undefined ? -1 : stopOf(s.chart, at).row;
  const open = new Set(legal.flatMap((a) => (a.do === "sail" ? [a.stop] : [])));
  const next = new Set(ahead(s.chart, s.path).map((x) => x.id));
  // A stop the ship can no longer reach is as good as passed.
  const reach = new Set(next);
  for (const x of s.chart.stops) if (reach.has(x.id)) for (const y of x.next) reach.add(y);
  return s.chart.stops.map((x) => ({
    ...x,
    been: s.path.includes(x.id) ? "taken" : x.row <= row || !reach.has(x.id) ? "passed" : "ahead",
    open: open.has(x.id),
    pays: x.kind === "fight" || x.kind === "hard" || (x.kind === "boss" && s.act < book.numbers.acts) ? { gold: book.numbers.gold[x.kind], artifact: x.kind !== "fight", cards: rules.offer } : null,
  }));
}

function pageOf(book: Book, s: RunState, rules: Rules, legal: readonly Act[]): Page {
  const { tongue, numbers, door } = book;
  const [ask] = s.asks;
  if (ask?.ask === "offer") return ask;
  if (ask) {
    const { rest: _, ...pick } = ask;
    return { ...pick, cards: pickable(book, s, ask.why).map((c) => c.uid) };
  }
  const can = new Set(legal.map((a) => a.key));
  const { place } = s;
  switch (place.at) {
    case "chart":
      return { at: "chart" };
    case "fight":
      return { at: "fight", rank: place.rank, group: place.group, fight: door.see(place.fight) };
    case "shop": {
      const { shelf } = place;
      const ware = <T extends { id: string; price: number; sale: boolean }>(w: T): T & { open: boolean } => ({ ...w, price: asked(rules, w.price), open: can.has(`buy:${w.id}`) });
      return {
        at: "shop", cards: shelf.cards.map(ware), artifacts: shelf.artifacts.map(ware),
        odd: shelf.odd.map((w) => ({ ...ware(w), words: tongue.words(book.odd[w.id]?.does ?? []) })),
        removal: shelf.removal === null ? null : { price: asked(rules, shelf.removal), open: can.has("remove") },
      };
    }
    case "dock":
      return {
        at: "dock",
        berths: berthsOf(book, s).map((b) => {
          const share = b.does.find((u) => u.v === "repair")?.["share"];
          return { id: b.id, words: tongue.words(b.does), open: can.has(`dock:${b.id}`), mends: typeof share === "number" ? Math.min(s.hullMax - s.hull, Math.round(share * s.hullMax)) : 0 };
        }),
      };
    case "event":
      return {
        at: "event", id: place.id,
        choices: (book.events[place.id]?.choices ?? []).map((c) => ({ id: c.id, price: tongue.words(c.price), gain: tongue.words(c.gain), pays: c.price, gives: c.gain, open: can.has(`choose:${c.id}`) })),
      };
    case "seam":
      return { at: "seam", mends: Math.round((s.hullMax - s.hull) * numbers.mend[s.difficulty]) };
    case "end":
      return { at: "end", won: place.won };
  }
}
