// The forks' decks (unit forks; bible/forks.json `population`): the deck plans a whole run drafts by, the kits a placed
// player and a waiter fight with, the 540 census's decks, and what a deck is, read. Nothing here plays.
//
// - **Deck plans** (forks god-tricks and signature; synthesis 11.3, 13.2): a strict one-kind deck of each kind, one kind
//   and a splash of each kind, and an even mix. A plan says which offered card a run takes (`planTakes`, `planWant`);
//   players/forks.ts's plan drafter asks it at every card it would take. No plan drafts a plain card, so the plans differ
//   only in their kinds.
// - **Kits**: a plan's deck at an act's size, with its parts, as a run that went well would hold it (LN626): the placed
//   player's at each act's boss and at the Last Park, and the waiters' (LN644: a grind waiter and a Hands waiter).
// - **The 540 census** (fork spin-on; LN512, LN646): the starter with one 540 and no card after, beside the starter
//   alone, a dead card in its place, two 540s, and Long Rail in its place.
//
// Every card is read from the game it is played in (its `mech.line`, mechanics/line/data.ts), so an arm that sets a
// card's symbols by path is read as it plays.

import type { CardDef, Game } from "../../../packages/core/src/index.ts";
import { CENSUS_DEAD } from "../../../packages/discover/src/census.ts";
import type { CardKey, PartKey } from "../content/keys.ts";
import { STARTER } from "../content/keys.ts";
import { blessingDef } from "../mechanics/debt/blessings.ts";
import { cardLineOf, symbolsAt } from "../mechanics/line/data.ts";
import type { Arm, Bar, BarRead, BlessingId, Kind } from "../mechanics/types.ts";
import { BLESSINGS_OF, KINDS, emptyBar, kindsOn, leadOf } from "../mechanics/types.ts";

// ---- a card, read in a game ---------------------------------------------------------------------------------------------

/** A card as the plans read it: what it prints at a tier, the kind the pool files it under, its points. */
export type CardRead = { readonly id: string; readonly bar: BarRead; readonly kinds: readonly Kind[]; readonly kind: Kind | null; readonly points: number };

/** The rarities a reward or the shop offers. */
const OFFERED: ReadonlySet<string> = new Set(["common", "uncommon", "rare"]);

const reads = new WeakMap<Game["content"], Map<string, CardRead | null>>();

/** A card of the game read at a tier (0 unless given), or null for a card with no line data (a dead card, a junk card). */
export function cardRead(game: Game, id: string, tier = 0): CardRead | null {
  let m = reads.get(game.content);
  if (m === undefined) reads.set(game.content, (m = new Map()));
  const key = `${id}@${tier}`;
  if (m.has(key)) return m.get(key)!;
  const def = (game.content.cards as Readonly<Record<string, CardDef>>)[id];
  const line = def === undefined ? null : cardLineOf(game, def);
  const out: CardRead | null = line === null ? null : { id, bar: symbolsAt(line, tier), kinds: kindsOn(symbolsAt(line, tier)), kind: line.kind, points: line.points[Math.min(tier, 1)] ?? 0 };
  m.set(key, out);
  return out;
}

/** Every card a reward or the shop can offer, read at tier 0, in the content's order. */
export function poolOf(game: Game): readonly CardRead[] {
  return Object.values(game.content.cards as Readonly<Record<string, CardDef>>)
    .filter((d) => OFFERED.has(d.rarity))
    .flatMap((d) => {
      const c = cardRead(game, d.id);
      return c === null ? [] : [c];
    });
}

/** The symbols a deck prints, card by card at its tier: what the bar can be built from. */
export function deckBar(game: Game, deck: readonly { readonly card: string; readonly tier: number }[]): Bar {
  const out = emptyBar();
  for (const c of deck) {
    const r = cardRead(game, c.card, c.tier);
    if (r !== null) for (const k of KINDS) out[k] += r.bar[k];
  }
  return out;
}

/** A deck's lead kind: the kind it prints most of, more than any other; null for a tie or a deck of plain cards. */
export const deckLead = (bar: BarRead): Kind | null => leadOf(bar, 1);

// ---- deck plans ---------------------------------------------------------------------------------------------------------

export type Family = "strict" | "splash" | "mix";
export type PlanName = "mix" | `strict-${Kind}` | `splash-${Kind}`;

/** Every plan, in the order a population lists them. */
export const PLANS: readonly PlanName[] = [...KINDS.map((k): PlanName => `strict-${k}`), ...KINDS.map((k): PlanName => `splash-${k}`), "mix"];

export const familyOf = (p: PlanName): Family => (p === "mix" ? "mix" : p.startsWith("strict-") ? "strict" : "splash");
export const planKind = (p: PlanName): Kind | null => (p === "mix" ? null : (p.slice(p.indexOf("-") + 1) as Kind));
export const isPlanName = (s: string): s is PlanName => (PLANS as readonly string[]).includes(s);

/** Tricks of the other kinds a splash deck holds at most, two-kind tricks with its own kind not counted (LN510: "splash a bit"). */
export const SPLASH = 3;

/** The symbols of each kind a deck's cards print. */
const heldBar = (deck: readonly CardRead[]): Bar => {
  const out = emptyBar();
  for (const c of deck) for (const k of KINDS) out[k] += c.bar[k];
  return out;
};

/** The kinds a deck prints least of. */
const leastKinds = (deck: readonly CardRead[]): readonly Kind[] => {
  const b = heldBar(deck);
  const least = Math.min(...KINDS.map((k) => b[k]));
  return KINDS.filter((k) => b[k] === least);
};

/**
 * Whether the plan takes this card into this deck (its cards read, the starter's included). A plain card: never. Strict:
 * a trick that prints its kind alone. Splash: a trick that prints its kind, or another trick while the deck holds fewer
 * than `SPLASH` tricks with none of its kind. The mix: a trick that prints a kind the deck prints least of.
 */
export function planTakes(plan: PlanName, c: CardRead, deck: readonly CardRead[]): boolean {
  if (c.kind === null || c.kinds.length === 0) return false;
  const k = planKind(plan);
  switch (familyOf(plan)) {
    case "strict":
      return c.kinds.length === 1 && c.kinds[0] === k;
    case "splash":
      return c.kinds.includes(k!) || deck.filter((d) => d.kinds.length > 0 && !d.kinds.includes(k!)).length < SPLASH;
    case "mix":
      return leastKinds(deck).some((x) => c.kinds.includes(x));
  }
}

/** How much the plan wants a card it takes (more is better): symbols of its kind first (the mix: of the kinds held least), then all symbols, then points. */
export function planWant(plan: PlanName, c: CardRead, deck: readonly CardRead[]): number {
  const k = planKind(plan);
  const own = k === null ? leastKinds(deck).reduce((n, x) => n + c.bar[x], 0) : c.bar[k];
  const all = KINDS.reduce((n, x) => n + c.bar[x], 0);
  return own * 1000 + all * 50 + c.points;
}

/** The card the plan takes of those offered, or null for none: the one it wants most, the first offered on a tie. */
export function planPick(plan: PlanName, offered: readonly CardRead[], deck: readonly CardRead[]): CardRead | null {
  let best: CardRead | null = null;
  let bestWant = -Infinity;
  for (const c of offered) {
    if (!planTakes(plan, c, deck)) continue;
    const w = planWant(plan, c, deck);
    if (w > bestWant) [best, bestWant] = [c, w];
  }
  return best;
}

// ---- kits -----------------------------------------------------------------------------------------------------------------

export type Act = 1 | 2 | 3 | 4;

/** A deck's size at each act's boss (the T3 simulation's `act_deck`, and four more at the Last Park). */
export const ACT_SIZE: Readonly<Record<Act, number>> = { 1: 13, 2: 17, 3: 21, 4: 25 };

/** Copies of one card a kit holds at most. */
export const KIT_COPIES = 2;

/**
 * A plan's deck at a size: the starter, then the card the plan wants most of the pool's, one at a time, `KIT_COPIES` of
 * a card at most; it stops short when the plan takes nothing more. Cards by id.
 */
export function kitDeck(game: Game, plan: PlanName, size: number): string[] {
  const pool = poolOf(game);
  const deck: string[] = [...STARTER];
  const read: CardRead[] = deck.flatMap((id) => {
    const r = cardRead(game, id);
    return r === null ? [] : [r];
  });
  while (deck.length < size) {
    const left = pool.filter((c) => deck.filter((d) => d === c.id).length < KIT_COPIES);
    const c = planPick(plan, left, read);
    if (c === null) break;
    deck.push(c.id);
    read.push(c);
  }
  return deck;
}

/** Each kind's two parts (synthesis 6.3), the mix's two, and the run's that a long run picks up. */
export const KIND_PARTS: Readonly<Record<Kind | "mix", readonly [PartKey, PartKey]>> = {
  spin: ["bell_metal_bearings", "brass_kicktail"],
  grind: ["organ_trucks", "toe_caps"],
  hands: ["slate_tape", "wire_pads"],
  flip: ["folded_deck", "shrine_nose"],
  mix: ["patchwork_deck", "marble_bearings"],
};

/** The parts a kit holds at an act: one of its own at Act 1, both at Act 2, Night Wheels beside them at Act 3, and both gods' parts at the Last Park. */
export function kitParts(plan: PlanName, act: Act): PartKey[] {
  const own = KIND_PARTS[planKind(plan) ?? "mix"];
  return [...own.slice(0, act === 1 ? 1 : 2), ...(act >= 3 ? (["night_wheels"] as const) : []), ...(act >= 4 ? (["gods_wheels", "cracked_deck"] as const) : [])];
}

/** The blessings a kit holds: two an act up to `act` (LN612), its own god's first (a plan's kind is its god), then the rest in the arm's order. */
export function kitBlessings(arm: Arm, plan: PlanName, act: Act): { readonly id: BlessingId; readonly god: Kind }[] {
  const k = planKind(plan);
  const all = (BLESSINGS_OF[arm] as readonly BlessingId[]).map((id) => ({ id, god: blessingDef(arm, id).god }));
  const ordered = [...all.filter((b) => b.god === k), ...all.filter((b) => b.god !== k)];
  return ordered.slice(0, 2 * act);
}

// ---- the waiters (LN644) ---------------------------------------------------------------------------------------------------

/** The two waiters the god-tricks fork reads: a grind deck and a Hands deck, each strict. */
export const WAITERS = ["grind", "hands"] as const;
export type Waiter = (typeof WAITERS)[number];
export const waiterPlan = (w: Waiter): PlanName => `strict-${w}`;

// ---- the 540 census (LN512, LN646) -----------------------------------------------------------------------------------------

/**
 * The census's decks: what each adds to the starter. `540-two-spins` is the 540 with its spins set to two
 * (players/forks.ts sets it by path); `long-rail` is read in the codex arm (LN646).
 */
export const CENSUS = ["starter", "540", "540-two-spins", "dead", "two-540s", "long-rail"] as const;
export type CensusDeck = (typeof CENSUS)[number];

export const CENSUS_ADDS: Readonly<Record<CensusDeck, readonly string[]>> = {
  starter: [],
  "540": ["five_forty" satisfies CardKey],
  "540-two-spins": ["five_forty" satisfies CardKey],
  dead: [CENSUS_DEAD],
  "two-540s": ["five_forty", "five_forty"] satisfies CardKey[],
  "long-rail": ["long_rail" satisfies CardKey],
};

/** The spins the 540 prints in `540-two-spins`. */
export const TWO_SPINS = 2;
