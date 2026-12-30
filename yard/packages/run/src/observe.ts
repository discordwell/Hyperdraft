// What the player may see of a run, as data for the page. What is hidden (what an unknown stop will be, what a fight
// will pay in cards, how near a rare is, the draw pile's order) is left out here and nowhere else.

import type { Book } from "./book.ts";
import { pageOf } from "./pages.ts";
import { rulesOf } from "./reckon.ts";
import type { Act, CardInDeck, CardOffer, Difficulty, Game, Held, Its, OfferAsk, PickAsk, Rank, Rules, RunState, Stop, StopKind, Tally, Use } from "./types.ts";

type Range = readonly [number, number];

/** What winning a fight pays, for the chart to say before it is chosen. */
export type Pay<G extends Game = {}> = { readonly gold: G extends { readonly gold: true } ? Range : Range | null; readonly artifact: boolean; readonly cards: number };

export type SeenStop<G extends Game = {}> = Stop<StopKind<G>> & {
  /** `taken`: the player was here. `passed`: no way leads here any more. */
  readonly been: "taken" | "passed" | "ahead";
  /** It can be gone to now. */
  readonly open: boolean;
  readonly pays: Pay<G> | null;
};

/** A ware with what it costs now; `open`: the purse holds that much. */
export type SeenWare<T> = T & { readonly price: number; readonly sale: boolean; readonly open: boolean };

export type Page<G extends Game = {}> =
  | OfferAsk
  | (Omit<PickAsk, "then"> & { /** The cards that can be picked. */ readonly cards: readonly string[] })
  | { readonly at: "chart" }
  | { readonly at: "fight"; readonly rank: Rank; readonly group: string; /** The turn it is in, as its door counts them (`FightResult.turns`). */ readonly turn: number; readonly fight: unknown }
  | { readonly at: "shop"; readonly cards: readonly SeenWare<CardOffer>[]; readonly artifacts: readonly SeenWare<{ readonly id: string }>[]; readonly odd: readonly SeenWare<{ readonly id: string; readonly words: string }>[]; readonly removal: { readonly price: number; readonly open: boolean } | null }
  | { readonly at: "rest"; readonly offers: readonly { readonly id: string; readonly words: string; readonly open: boolean; /** The verb of it that cannot be done now; null where it is open. */ readonly shut: string | null; /** Health this mends, exactly, and what it would mend where so much is gone. */ readonly mends: number; readonly gives: number }[] }
  | { readonly at: "event"; readonly id: string; readonly choices: readonly { readonly id: string; readonly price: string; readonly gain: string; /** The same in verbs, for the page to draw. */ readonly pays: readonly Use[]; readonly gives: readonly Use[]; readonly open: boolean; /** As at a rest. */ readonly shut: string | null }[] }
  | { readonly at: "seam"; /** Health mended on the way to the next act. */ readonly mends: number }
  | { readonly at: "end"; readonly won: boolean }
  | Its<G, "page">;

export type Observation<G extends Game = {}> = Pick<RunState<G>, "gold" | "begins" | "own" | "chosen"> & {
  readonly difficulty: Difficulty;
  readonly act: number;
  readonly acts: number;
  readonly health: number;
  readonly healthMax: number;
  readonly deck: readonly CardInDeck[];
  readonly artifacts: readonly Held[];
  readonly rules: Rules;
  readonly chart: { readonly stops: readonly SeenStop<G>[]; readonly at: string | null; readonly boss: string };
  readonly page: Page<G>;
  readonly legal: readonly Act<G>[];
  readonly tally: Tally<G>;
};

export function observe(book: Book, s: RunState, legal: readonly Act[]): Observation {
  const rules = rulesOf(book, s);
  const page = pageOf(book, s);
  const can = new Set(legal.map((a) => a.key));
  return {
    difficulty: s.difficulty, act: s.act, acts: book.numbers.acts, health: s.health, healthMax: s.healthMax, ...(s.gold === undefined ? {} : { gold: s.gold }),
    deck: s.deck, artifacts: s.artifacts, rules, begins: s.begins, own: s.own, chosen: s.chosen, legal, tally: s.tally,
    chart: { stops: seenStops(book, s, rules, can), at: s.path.at(-1) ?? null, boss: s.boss },
    page: (page.rules.see?.(book, s, page.at, can) ?? page.at) as Page,
  };
}

function seenStops(book: Book, s: RunState, rules: Rules, can: ReadonlySet<string>): SeenStop[] {
  const { stops } = s.chart;
  // A stop that can no longer be reached is as good as passed.
  const reach = new Set(book.map.ahead(s).map((x) => x.id));
  for (const id of reach) for (const next of stops.find((x) => x.id === id)?.next ?? []) reach.add(next);
  const pays = (kind: string): Pay | null => {
    const won = kind === "fight" || kind === "hard" || (kind === "boss" && s.act < book.numbers.acts);
    if (!won) return null;
    const { offers, prizes } = book;
    return { gold: book.gold?.won[kind] ?? null, artifact: kind === "hard" ? prizes?.hard === true : kind === "boss" && (prizes?.boss ?? 0) > 0, cards: offers && (kind !== "boss" || offers.boss) ? rules.offer : 0 };
  };
  return stops.map((x) => ({ ...x, been: s.path.includes(x.id) ? "taken" : reach.has(x.id) ? "ahead" : "passed", open: can.has(`go:${x.id}`), pays: pays(x.kind) }));
}
