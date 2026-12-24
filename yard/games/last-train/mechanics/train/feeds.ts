// What a card makes that other cards use, and what it uses, read off its acts: Heat and what spends it, Cinders and what
// burns them, carriages destroyed and what pays for them. A deck is worth more than its cards by the pairs in it
// (deck-worth.ts), and less by how many of them do the same: the sixth carriage that hits adds little to five. Which card
// is on which side is never listed by hand.

import type { CardKey } from "../../content/keys.ts";
import { CARD_KEYS } from "../../content/keys.ts";
import type { Act, Tally } from "../types.ts";
import { countsOf, flatActs, hearsOf } from "../types.ts";
import { KINDS } from "./cards.ts";

/** What is made and used. */
export const STUFFS = ["heat", "cinders", "wrecks", "repeats", "block", "cows", "draws"] as const;
export type Stuff = (typeof STUFFS)[number];

type Side = { readonly makes: readonly Act["do"][]; readonly acts?: (a: Act) => boolean; readonly reads: readonly Tally[]; readonly hears: readonly string[] };
const spends = (what?: "block") => (a: Act): boolean => a.do === "spend" && a.what === what;
const SIDES: Readonly<Record<Stuff, Side>> = {
  heat: { makes: ["heat"], acts: (a) => spends()(a) || a.do === "multiply", reads: ["heat", "heatRun", "spentTurn"], hears: ["spent"] },
  cinders: { makes: ["throw"], acts: (a) => a.do === "burn", reads: ["cinders", "burnedFight"], hears: ["burned", "cinderDrawn"] },
  wrecks: { makes: ["destroy", "light"], reads: ["lostFight", "lostSelf"], hears: ["lost"] },
  repeats: { makes: ["activate", "swap"], reads: ["repeatsTurn", "repeatsSince", "ownRepeats", "worked"], hears: ["repeat"] },
  block: { makes: ["block"], acts: spends("block"), reads: ["block", "wallCars", "blockCars", "blockLeft"], hears: ["stopped", "foeHits"] },
  cows: { makes: ["cows"], reads: ["cows", "cowsThere", "ownCows"], hears: ["cowAboard", "boarded"] },
  draws: { makes: ["draw"], reads: ["drawnPast", "drawn", "hand"], hears: ["drawnPast", "drawn"] },
};

export type Feeds = { readonly makes: readonly Stuff[]; readonly uses: readonly Stuff[] };

/** What a list of acts makes and uses. */
export function feedsOf(acts: readonly Act[]): Feeds {
  const all = flatActs(acts);
  const made = new Set(all.map((a) => a.do));
  const read = new Set<string>(all.flatMap(countsOf));
  const heard = new Set<string>(all.flatMap((a) => (a.do === "on" ? hearsOf(a) : [])));
  return {
    makes: STUFFS.filter((s) => SIDES[s].makes.some((k) => made.has(k))),
    uses: STUFFS.filter((s) => (SIDES[s].acts !== undefined && all.some(SIDES[s].acts)) || SIDES[s].reads.some((t) => read.has(t)) || SIDES[s].hears.some((h) => heard.has(h))),
  };
}

/** A card of a deck as the prices read it. */
export type Held = { readonly key: CardKey; readonly tier: number };

const FEEDS = Object.fromEntries(CARD_KEYS.map((k) => [k, [0, 1].map((t) => feedsOf([...KINDS[k].played[t as 0 | 1], ...KINDS[k].coupled[t as 0 | 1]]))])) as unknown as Readonly<Record<CardKey, readonly [Feeds, Feeds]>>;
const MAKES_HEAT: ReadonlySet<string> = new Set(CARD_KEYS.filter((k) => flatActs([...KINDS[k].played[0], ...KINDS[k].coupled[0]]).some((a) => a.do === "heat" && a.back !== true)));
/** Whether a card makes Heat where there was none: a Condenser gives back what was spent, and makes none. */
export const makesHeat = (key: CardKey): boolean => MAKES_HEAT.has(key);
/** Whether a card uses Heat that is there. */
export const usesHeat = (key: CardKey): boolean => FEEDS[key][0].uses.includes("heat");
/** What a train can have too many carriages of. */
export const CROWDS = ["hit", "block"] as const satisfies readonly Act["do"][];
export type Crowd = (typeof CROWDS)[number];
const DOES = Object.fromEntries(CARD_KEYS.map((k) => { const acts = new Set<string>(flatActs(KINDS[k].coupled[0]).map((a) => a.do)); return [k, CROWDS.filter((c) => acts.has(c))]; })) as unknown as Readonly<Record<CardKey, readonly Crowd[]>>;
/** The most cards of one crowd that count. */
const MOST_CROWD = 7;
/** What a card crowds as a carriage: a starter nothing. */
export const crowdsOf = (key: CardKey): readonly Crowd[] => (KINDS[key].rarity === "starter" ? [] : DOES[key]);

/** The pairs of cards whose carriages do the same thing. */
export function crowded(deck: readonly Held[]): Record<Crowd, number> {
  const of = (c: Crowd): number => { const n = Math.min(MOST_CROWD, deck.filter((x) => crowdsOf(x.key).includes(c)).length); return (n * (n - 1)) / 2; };
  return { hit: of("hit"), block: of("block") };
}

/** The fewest cards, junk aside, a deck gets through a fight on without running out. */
export const FULL_DECK = 12;
/** The most pairs of one stuff that count: past them a deck has what it needs. */
const MOST_PAIRS = 6;

/** The pairs of cards in which one makes what the other uses, by what it is. A starter makes and uses nothing that counts. */
export function pairsOf(deck: readonly Held[]): Record<Stuff, number> {
  const feeds = deck.flatMap((c) => (KINDS[c.key].rarity === "starter" ? [] : [FEEDS[c.key][c.tier > 0 ? 1 : 0]]));
  const of = (s: Stuff): number => {
    const makes = feeds.filter((f) => f.makes.includes(s)).length;
    const uses = feeds.filter((f) => f.uses.includes(s)).length;
    const both = feeds.filter((f) => f.makes.includes(s) && f.uses.includes(s)).length;
    return Math.min(MOST_PAIRS, makes * uses - both);
  };
  return Object.fromEntries(STUFFS.map((s) => [s, of(s)])) as Record<Stuff, number>;
}
