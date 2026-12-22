// The forks' decks (T4 unit forks, 2026-12-19; bible/forks.json's populations), every one built from content/keys.ts
// keys: the routes measure's decks for Shoal, Gorge, Vent and Ink (synthesis 8.1's lines); the colours fork's one colour,
// splash and even starters (F8, LN2058); the stacking fork's decks with none, one and two looks (F9, L26).
//
// A route's decks, as discover's routes measure reads a scaler (packages/discover/src/routes.ts): its base (the starter's
// spells and six basics of the route's colours), the base and the scaler (`-alone`), the base and the partners
// (`-partners`), and the base, the scaler and the partners (the route's own name). The partners are what 8.1's table says
// the player arranges for the line, at most three kinds (ROUTE_SHAPE.partners), named here and not searched: the routes
// measure's own search runs after the forks in T5's job (harness/jobs/T5.job.ts `t5Chunks`).

import { BASIC, NAMED, STARTER } from "../content/keys.ts";
import type { Colour } from "../mechanics/types.ts";

export const ROUTES = ["shoal", "gorge", "vent", "ink"] as const;
export type RouteName = (typeof ROUTES)[number];

export type RouteDeck = {
  readonly scaler: string;
  readonly partners: readonly string[];
  /** The six basics of the route's base, by colour. */
  readonly sources: Readonly<Partial<Record<Colour, number>>>;
  /** Keepsakes the partner deck holds (Ink's Old Shell: health to pay the bills). */
  readonly keepsakes: readonly string[];
};

/** The starter's spells: the starter less its basics. */
export const STARTER_SPELLS: readonly string[] = STARTER.filter((k) => !(Object.values(BASIC) as string[]).includes(k));

/**
 * Each line's scaler and partners (synthesis 8.1, "What the player arranges"). Vent's base holds Heat in place of the
 * starter's Glow, so the Keeper is cast on curve; the other lines keep the starter's Glow and Drift.
 */
export const ROUTE_DECKS: Readonly<Record<RouteName, RouteDeck>> = {
  // Many small Shoal bodies at once, and Spawning Run.
  shoal: { scaler: "lantern-shark", partners: ["lanternfish", "lanternfish", "hatchetfish", "spawning-run"], sources: { glow: 3, drift: 3 }, keepsakes: [] },
  // Gulp strikers and food made for them.
  gorge: { scaler: "pelican-eel", partners: ["sea-cucumber", "brittle-star", "settle", "sea-lily"], sources: { glow: 3, drift: 3 }, keepsakes: [] },
  // Tenders and Settle.
  vent: { scaler: "vent-keeper", partners: ["vent-shrimp", "vent-shrimp", "tube-worms", "settle"], sources: { heat: 3, drift: 3 }, keepsakes: [] },
  // Turns worth inking and health to pay the bills: Out of the Cloud reads inks too, and Old Shell halves a bill's health.
  ink: { scaler: "black-water", partners: ["out-of-the-cloud", "out-of-the-cloud"], sources: { glow: 3, drift: 3 }, keepsakes: ["old-shell"] },
};

const basics = (s: Readonly<Partial<Record<Colour, number>>>): string[] => (Object.entries(s) as [Colour, number][]).flatMap(([c, n]) => Array.from({ length: n }, () => BASIC[c]));

/** A deck by name: its cards by key and the keepsakes it holds. */
export type Deck = { readonly cards: readonly string[]; readonly keepsakes: readonly string[] };

/** A route's four decks: its base, the scaler alone, the partners alone, and the route whole. */
export function routeDecks(route: RouteName): Readonly<Record<string, Deck>> {
  const r = ROUTE_DECKS[route];
  const base = [...STARTER_SPELLS, ...basics(r.sources)];
  return {
    [`${route}-base`]: { cards: base, keepsakes: [] },
    [`${route}-alone`]: { cards: [...base, r.scaler], keepsakes: [] },
    [`${route}-partners`]: { cards: [...base, ...r.partners], keepsakes: r.keepsakes },
    [route]: { cards: [...base, r.scaler, ...r.partners], keepsakes: r.keepsakes },
  };
}

// ---- F8 colours: a run's starting deck in three shapes (LN2058, LN2059a) ---------------------------------------------

export const SHAPES = ["even", "splash", "mono"] as const;
export type Shape = (typeof SHAPES)[number];

/**
 * The starter in three shapes, each fourteen cards. Even is the starter (three Glow and three Drift sources, Bosun's
 * Drift and Whisk's Glow). A splash keeps Drift as its main colour with two Glow sources for Whisk, a single-pip card
 * (synthesis 8.2: "A splash is the second colour's single-pip cards"). One colour is Drift alone: six Drift sources,
 * Whisk replaced by Sea Cucumber, Drift's one-drop.
 */
export const SHAPE_DECKS: Readonly<Record<Shape, readonly string[]>> = {
  even: STARTER,
  splash: [...basics({ glow: 2, drift: 4 }), ...STARTER_SPELLS],
  mono: [...basics({ drift: 6 }), ...STARTER_SPELLS.map((k) => (k === "goatfish" ? "sea-cucumber" : k))],
};

// ---- F9 stacking: decks with none, one and two looks (L26, LN2080) ------------------------------------------------------

export const LOOK_COUNTS = [0, 1, 2] as const;
export type LookCount = (typeof LOOK_COUNTS)[number];

/** The arms of F9 by `tuning.mech.fall.stacking`: three looks in the pool, or Whisk's alone. */
export type Stacking = "three" | "whisk";

/**
 * The starter's spells but Whisk, and two cards: each look stands where a plain card of its own cost and kind would. With
 * three looks in the pool the second look is Pick Through ({1}, a trick that draws on a second look in a turn), set
 * against Curl Up; with Whisk's alone it is a second Whisk ({G}, a body) against Lanternfish. The first look is Whisk
 * against Lanternfish in both. Fifteen cards each, with the starter's six basics.
 */
export function lookDeck(n: LookCount, arm: Stacking): Deck {
  const rest = STARTER.filter((k) => k !== "goatfish");
  const plain2 = arm === "three" ? "curl-up" : "lanternfish";
  const look2 = arm === "three" ? "pick-through" : "goatfish";
  const two = n === 0 ? ["lanternfish", plain2] : n === 1 ? ["goatfish", plain2] : ["goatfish", look2];
  return { cards: [...rest, ...two], keepsakes: [] };
}

/** Every card key the decks name, for a check that each is the pack's. */
export function deckKeys(): readonly string[] {
  const all = new Set<string>([...STARTER]);
  for (const r of ROUTES) for (const d of Object.values(routeDecks(r))) for (const k of [...d.cards, ...d.keepsakes]) all.add(k);
  for (const s of SHAPES) for (const k of SHAPE_DECKS[s]) all.add(k);
  for (const arm of ["three", "whisk"] as const) for (const n of LOOK_COUNTS) for (const k of lookDeck(n, arm).cards) all.add(k);
  return [...all].sort();
}

/** The named cards of the pool (8.1) by line, for a check that a deck's card is one the pool names. */
export const NAMED_KEYS: ReadonlySet<string> = new Set(Object.values(NAMED).flat());
