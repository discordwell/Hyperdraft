// What a train card is worth to a deck (the module's `cardWorth`), in the run policy's unit: one point of a foe's
// health dealt (sim policy.ts `misc`, priced as `dmg` is). Every card's face only hands it to the train, so without this
// the run policy reads each as its cost and the take, below a skip, and a harness player skips every card reward.
//
// A card is worth the better of its two uses: its Play side once, or its Couple side on each activation a carriage
// makes in a fight (`ACTIVATIONS`) and the place it frees in the draw (`THINS`). Each act is priced by its row
// (rows.ts `worth`), at the run policy's prior prices against a point of damage (sim run-policy.ts PRIOR_WEIGHTS), and a
// count it reads at a typical fight's mean (its row's `mean`). A Heat is priced at a quarter of what a spender makes of
// it, as a maker needs a spender the deck may not hold; a spender is priced on the plays it has the Heat (`HAS_HEAT`):
// priced on the mean Heat alone, the measuring player took Firebox Blast at every offer and played it on 3% of its draws.
// The prices are guesses: the run policy's fit (`pnpm sim:fit`) weighs `misc` against what happened, and each card by its own feature.

import type { CardDef, Game } from "../../../../packages/core/src/index.ts";
import type { Act, Cond, Count } from "../types.ts";
import { cardData } from "./data.ts";
import { actRow, tallyRow } from "./table.ts";

/** One point of each against a point of damage (PRIOR_WEIGHTS over `dmg`). */
export const PRICE = { block: 0.9, draw: 3, energy: 4, heat: 1, health: 1.5, money: 0.2 } as const;
/** A carriage's activations in a fight: laid on the second turn or so of a five-turn fight, it activates as it couples and on each later pass. */
const ACTIVATIONS = 2.5;
/** A coupled card is out of the draw for the fight: a place freed for a better card, about one point a fight. */
const THINS = 1;
/** The share of plays a spender finds the Heat it spends. */
export const HAS_HEAT = 0.4;
/** The share of hits that fell a foe, for a card that pays as it does. */
export const FELLS = 0.3;
/** A typical fight's means: foes standing, your Heat, your Block, Cinders in the hand. */
export const MEANS = { foes: 1.6, heat: 4, block: 6, cinders: 0.4 } as const;
/** What one more activation of a typical carriage does. */
export const ONE_MORE = 3;
/** A foe Flagged for a turn: half again a typical turn's damage to it. */
export const FLAGGED = 3;
/** A foe Rattled for a turn: a quarter of a typical turn's hits from it. */
export const RATTLED = 2;
/** A foe's Strength: 1 more on each of its hits for the rest of the fight. */
export const STRENGTH = 2.5;
/** A cow aboard: 1 more on each later activation, on a carriage whose face prints a number. */
export const COW = 2;
/** A carriage set alight: an activation more on each of two passes, and its damage as it burns up, less the carriage lost. */
export const ALIGHT = 4;

/** What a row's `worth` is asked with. `took`: what the last act that takes something took, at a typical fight's means; the act itself says it. */
export type Pricing = {
  took: number;
  /** What a list of acts is worth, done once. */
  readonly acts: (acts: readonly Act[]) => number;
  /** What two outcomes are worth: `share` of the time the one, else the other. */
  readonly either: (share: number, then: readonly Act[], otherwise?: readonly Act[]) => number;
  /** A count at a typical fight's means. */
  readonly count: (c: Count) => number;
  /** How often a condition holds. */
  readonly found: (when: Cond) => number;
};

function pricing(): Pricing {
  const v: Pricing = {
    took: 0,
    acts: (acts) => acts.reduce((n, a) => n + actRow(a.do).worth(a as never, v), 0),
    either: (share, then, otherwise = []) => {
      const had = v.took;
      const yes = v.acts(then);
      v.took = had;
      const no = v.acts(otherwise);
      v.took = had;
      return share * yes + (1 - share) * no;
    },
    count: (c) => {
      const each = c.per === undefined ? 1 : (c.per === "took" ? v.took : tallyRow(c.per).mean) / (c.every ?? 1);
      return c.n * each + (c.plus ?? 0);
    },
    found: (when) => tallyRow(when.count).found ?? Math.min(1, tallyRow(when.count).mean / (when.least ?? 1)),
  };
  return v;
}

/** What a list of acts is worth, done once. */
export const actsWorth = (acts: readonly Act[]): number => pricing().acts(acts);

/** A train card's worth at a tier: the better of its Play side once and its Couple side over a fight; 0 for a card the train does not play. */
export function trainCardWorth(_game: Game, card: CardDef, tier: number): number {
  const d = card.type === "junk" ? null : cardData(card);
  if (d === null) return 0;
  const at = tier > 0 ? 1 : 0;
  return Math.max(actsWorth(d.played[at]), actsWorth(d.coupled[at]) * ACTIVATIONS + THINS);
}
