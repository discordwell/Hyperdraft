// The forks' populations (unit forks; bible/forks.json `population`), and what a deck is, read.
//
// - The starter.
// - Each route's deck with its partners and parts (synthesis 15.4; the T3 simulation's `ROUTES` for the page's pack, its
//   names read as the pack's: long_rail is Pop Out, tre_flip Roll Away, method_air Hang On, indy Tail Grab, nose_guard
//   Shrine Nose), and its scaler alone (the starter and three copies).
// - Random hands: a scaler and three cards that are no scaler, drawn by the hand's number (15.4's 48 hands).
// - The starter with one spin card or one grab (15.6's riding table).
// - Each route's deck at an act's size and five cards smaller (fork draw-grows).
// - A spin deck with none, one and two Scout the Spot (fork scout-twice).
//
// A deck is read for its half turns and the routes it holds (LN347's wins by route). Nothing here plays.

import type { CardKey, PartKey } from "../content/keys.ts";
import { CARD_KEYS, STARTER } from "../content/keys.ts";
import { KINDS } from "../mechanics/line/cards.ts";
import type { Gift } from "../mechanics/types.ts";
import { mix, unit } from "../../../packages/sim/src/index.ts";

// ---- the routes -------------------------------------------------------------------------------------------------------

/** The plan's four archetypes and the Held Line, Hang On read on the ride with grabs to keep it (synthesis 7; T5 closed fork hold-reader on its cut). */
export const ROUTES = ["long-line", "seven-twenty", "quick-line", "bargain", "held-line"] as const;
export type RouteName = (typeof ROUTES)[number];

export type RouteDeck = {
  /** The route's scaler: its reader, or for the 720 the spin card the simulation read in its place (the 360). */
  readonly scaler: CardKey;
  /** With two copies of the scaler, the partner deck of 15.4. */
  readonly partners: readonly CardKey[];
  readonly parts: readonly PartKey[];
  /** Gifts owed as a fight starts: the Bargain reads Owe It on three gifts held (15.4). */
  readonly gifts: readonly Gift[];
  /** The route's cards in the order an act's deck grows by them (fork draw-grows): the scaler and the partners first. */
  readonly grows: readonly CardKey[];
};

export const ROUTE_DECKS: Readonly<Record<RouteName, RouteDeck>> = {
  "long-line": {
    scaler: "pop_out",
    partners: ["fifty_fifty", "fifty_fifty", "boardslide", "nosegrind", "crooked_grind", "stalefish"],
    parts: ["organ_pipe_trucks", "slate_grip_tape"],
    gifts: [],
    grows: ["pop_out", "fifty_fifty", "boardslide", "pop_out", "nosegrind", "fifty_fifty", "crooked_grind", "stalefish", "boardslide", "lockdown", "nosegrind"],
  },
  "seven-twenty": {
    scaler: "three_sixty",
    partners: ["three_sixty", "wind_up", "kick_turn", "frontside_180", "scout_the_spot", "scout_the_spot"],
    parts: ["bell_metal_bearings"],
    gifts: [],
    grows: ["three_sixty", "frontside_180", "wind_up", "three_sixty", "kick_turn", "scout_the_spot", "three_sixty", "five_forty", "scout_the_spot", "kick_turn", "late_flip"],
  },
  "quick-line": {
    scaler: "roll_away",
    partners: ["heelflip", "heelflip", "kickflip", "kickflip", "pressure_flip", "late_flip"],
    parts: ["shrine_nose"],
    gifts: [],
    grows: ["roll_away", "kickflip", "heelflip", "roll_away", "kickflip", "heelflip", "pressure_flip", "late_flip", "kickflip", "melon", "heelflip"],
  },
  bargain: {
    scaler: "owe_it",
    partners: ["ask_them", "borrowed_air", "three_sixty", "kick_turn", "frontside_180"],
    parts: ["cracked_deck"],
    gifts: ["speed", "luck", "nerve"],
    grows: ["owe_it", "ask_them", "borrowed_air", "owe_it", "three_sixty", "kick_turn", "frontside_180", "wind_up", "owe_it", "nosegrind", "melon"],
  },
  "held-line": {
    scaler: "hang_on",
    partners: ["stalefish", "tail_grab", "melon", "boardslide"],
    parts: ["slate_grip_tape"],
    gifts: [],
    grows: ["hang_on", "stalefish", "tail_grab", "hang_on", "melon", "boardslide", "stalefish", "tail_grab", "fifty_fifty", "lockdown", "melon"],
  },
};

// ---- the decks --------------------------------------------------------------------------------------------------------

/** A deck as a fight starts: its cards, the parts held, and the gifts owed. */
export type DeckSpec = { readonly cards: readonly CardKey[]; readonly parts: readonly PartKey[]; readonly gifts: readonly Gift[] };

/** A deck's size at each act (the T3 simulation's `act_deck`). */
export const ACT_SIZE: Readonly<Record<1 | 2 | 3, number>> = { 1: 13, 2: 17, 3: 21 };

/** Cards fork draw-grows takes off an act's deck for its smaller self (forks.json: "five cards smaller"). */
export const SMALLER_BY = 5;

const plain = (cards: readonly CardKey[]): DeckSpec => ({ cards, parts: [], gifts: [] });

/** An act's deck of a route: the starter and the route's cards to the act's size; `less`, the last five of them gone (never below the starter). */
export function actDeck(route: RouteName, act: 1 | 2 | 3, less: boolean): DeckSpec {
  const r = ROUTE_DECKS[route];
  const k = ACT_SIZE[act] - STARTER.length;
  return { cards: [...STARTER, ...r.grows.slice(0, less ? Math.max(0, k - SMALLER_BY) : k)], parts: [], gifts: [] };
}

/** The spin deck of fork scout-twice: the 720's partners without their Scouts, and then `n` of them. */
export function spinDeck(n: 0 | 1 | 2): DeckSpec {
  const r = ROUTE_DECKS["seven-twenty"];
  const cards: CardKey[] = [...STARTER, r.scaler, r.scaler, ...r.partners.filter((c) => c !== "scout_the_spot"), ...Array.from({ length: n }, () => "scout_the_spot" as const)];
  return { cards, parts: [], gifts: [] };
}

function named(): Readonly<Record<string, DeckSpec>> {
  const out: Record<string, DeckSpec> = { starter: plain(STARTER) };
  for (const name of ROUTES) {
    const r = ROUTE_DECKS[name];
    out[name] = { cards: [...STARTER, r.scaler, r.scaler, ...r.partners], parts: r.parts, gifts: r.gifts };
    out[`${name}-alone`] = plain([...STARTER, r.scaler, r.scaler, r.scaler]);
    for (const act of [1, 2, 3] as const) {
      out[`${name}-act${act}`] = actDeck(name, act, false);
      out[`${name}-act${act}-less`] = actDeck(name, act, true);
    }
  }
  // 15.6's riding table.
  out["ride-pop-out"] = plain([...STARTER, "pop_out"]);
  out["ride-pop-out-grinds"] = plain([...STARTER, "pop_out", "fifty_fifty", "boardslide"]);
  out["ride-360"] = plain([...STARTER, "three_sixty"]);
  out["ride-360-kick-turn"] = plain([...STARTER, "three_sixty", "kick_turn"]);
  out["ride-tail-grab"] = plain([...STARTER, "tail_grab"]);
  for (const n of [0, 1, 2] as const) out[`spin-scout-${n}`] = spinDeck(n);
  return out;
}

export const DECKS: Readonly<Record<string, DeckSpec>> = named();
export const DECK_NAMES: readonly string[] = Object.keys(DECKS);
export type DeckName = string;

/** A named deck's spec; refused for a name the forks do not build. */
export function deckSpec(name: DeckName): DeckSpec {
  const d = DECKS[name];
  if (d === undefined) throw new Error(`players/decks.ts: no deck "${name}" (${DECK_NAMES.length} are built)`);
  return d;
}

export function deckOf(name: string): readonly CardKey[] {
  return deckSpec(name).cards;
}

/**
 * The deck whose size pairs fights across arms: a fight's shuffle is keyed by it, so two decks of one size meet the
 * same shuffles. Every deck pairs by its own size.
 */
export const pairOf = (name: DeckName): string => `size-${deckSpec(name).cards.length}`;

// ---- random hands (15.4) ----------------------------------------------------------------------------------------------

/** 15.4's random hands: 48 of them (bible/forks.json's populations). */
export const HANDS = 48;

/** The pool's cards that are no scaler: no reader (the plan's seven scalers are the readers), no starter card. */
export const FILLER: readonly CardKey[] = CARD_KEYS.filter((k) => KINDS[k].rarity !== "starter" && KINDS[k].reader === undefined);

/** Hand `i` of a scaler: the scaler and three filler cards, drawn by the hand's number and the scaler alone (the same hand on every arm and pool). */
export function handOf(scaler: CardKey, i: number): readonly CardKey[] {
  const salt = Array.from(scaler).reduce((h, c) => mix(h, c.charCodeAt(0)), 0x5eed);
  return [scaler, ...Array.from({ length: 3 }, (_, j) => FILLER[Math.floor(unit(mix(salt, i, j)) * FILLER.length)]!)];
}

// ---- a deck, read ------------------------------------------------------------------------------------------------------

/** Cards a route's scaler needs beside it to count as held (my threshold: a reader with two of what it reads). */
export const LEAST_FEEDS = 2;

const kindOf = (c: string): string | null => (KINDS as Readonly<Record<string, { readonly trick?: { readonly kind: string | null } } | undefined>>)[c]?.trick?.kind ?? null;
const halfOf = (c: string): number => (KINDS as Readonly<Record<string, { readonly half?: number } | undefined>>)[c]?.half ?? 0;
const holdOf = (c: string): number => (KINDS as Readonly<Record<string, { readonly hold?: number } | undefined>>)[c]?.hold ?? 0;

/**
 * The half turns a deck holds: its spin cards', one for each Wind Up, and one for Bell-Metal Bearings (the weighing's
 * reading, debt/weigh.ts `canTurn720`). Five or more is a deck that can turn a 720 in one landing (15.8: "decks that
 * never held five half turns").
 */
export function deckHalves(cards: readonly string[], parts: readonly string[]): number {
  const spin = cards.reduce((n, c) => n + halfOf(c) + (c === "wind_up" ? 1 : 0), 0);
  return spin + (parts.includes("bell_metal_bearings") ? 1 : 0);
}

/**
 * The routes a deck holds (LN347): a reader with `LEAST_FEEDS` cards of what it reads (Pop Out and grinds, Roll Away
 * and flips, Hang On and Hold that keeps a ride), the 720 at `halvesFor` half turns, the Bargain's Owe It with a gift taken in the run.
 */
export function routesOf(cards: readonly string[], parts: readonly string[], giftsTaken: number, halvesFor: number): RouteName[] {
  const has = (c: string) => cards.includes(c);
  const count = (f: (c: string) => boolean) => cards.filter(f).length;
  const out: RouteName[] = [];
  if (has("pop_out") && count((c) => kindOf(c) === "grind") >= LEAST_FEEDS) out.push("long-line");
  if (deckHalves(cards, parts) >= halvesFor) out.push("seven-twenty");
  if (has("roll_away") && count((c) => kindOf(c) === "flip") >= LEAST_FEEDS) out.push("quick-line");
  if (has("owe_it") && giftsTaken > 0) out.push("bargain");
  if (has("hang_on") && count((c) => holdOf(c) > 0) >= LEAST_FEEDS) out.push("held-line");
  return out;
}
