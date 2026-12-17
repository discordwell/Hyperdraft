// What a train card is worth to a deck (the module's `cardWorth`; T5 r1 finding 1), in the run policy's unit: one point
// of a foe's health dealt (sim policy.ts `misc`, priced as `dmg` is). Every card's face only hands it to the train, so
// the run policy read each as its cost and the take, below a skip, and every harness player skipped every card reward:
// the census, the growth measure and the forks' whole runs then measured a ten-card starter that never grew.
//
// A card is worth the better of its two uses: its Played face once, or its Coupled face on each fire a car makes in a
// fight (`FIRES`) and the place it frees in the draw (`THINS`). Each act is priced by what it does, at the run policy's
// prior prices against a point of damage (sim run-policy.ts PRIOR_WEIGHTS: Block 0.9, a card drawn 3, an energy 4), and
// a count it reads at a typical fight's mean (`MEANS`). A Heat is priced at a quarter of what a spender makes of it
// (Steam Hammer turns 2 into 8 more damage), as a maker needs a spender the deck may not hold; a spender is priced on the
// plays it has the Heat (`HAS_HEAT`). Priced higher, the measuring player took every Heat maker and passed Rivet Gun 11
// times in 12 on 8 dev runs (T5 r1 fixer), where the census and the strength measure rate Rivet Gun the strongest card. The prices are the prior's guesses: the run policy's fit (`pnpm sim:fit`, the pilot stage's) weighs
// `misc` against the labels, and each card by its own feature.

import type { CardDef, Game } from "../../../../packages/core/src/index.ts";
import type { Act, Hears, Tally } from "../types.ts";
import { cardData } from "./data.ts";

/** One point of each against a point of damage (PRIOR_WEIGHTS over `dmg`). */
const PRICE = { block: 0.9, draw: 3, energy: 4, heat: 1 } as const;
/** The fires a coupled car makes in a fight: laid on the second turn or so of a five-turn fight, it fires as it couples and on each later pass. */
const FIRES = 2.5;
/** A coupled card is out of the draw for the fight: a place freed for a better card, about one point a fight. */
const THINS = 1;
/** The share of plays a spender finds the Heat it spends. */
const HAS_HEAT = 0.4;
/** A typical fight's means: foes standing, your Heat, your Block, Cinders in the hand. */
const MEANS = { foes: 1.6, heat: 4, block: 6, cinders: 0.7 } as const;
/** A tally's typical count where a card reads it. */
const TALLY: Readonly<Record<Tally, number>> = { repeatsRun: 1, repeatsTurn: 1, drawnPast: 1.5, named: 1, cinders: MEANS.cinders };
/** How often a listening car hears its moment a fire. */
const HEARS: Readonly<Record<Hears, number>> = { carHit: 1.5, thirdDraw: 1, thirdPast: 0.5, carHeat: 1, lost: 0.3 };
/** A car fired by an activation: a typical car's fire. */
const A_FIRE = 3;

/** What acts are worth, done once. */
function actsWorth(acts: readonly Act[]): number {
  return acts.reduce((n, a) => n + actWorth(a), 0);
}

function actWorth(a: Act): number {
  switch (a.do) {
    case "hit":
      return a.n * (a.times ?? 1);
    case "hitAll":
      return a.n * MEANS.foes;
    case "hitPer":
      return a.n * TALLY[a.per] * (a.all === true ? MEANS.foes : 1);
    case "blast":
      // A spender, priced on the plays it has the Heat as `spend` is: priced on the mean Heat alone, the measuring player
      // took Firebox Blast at every offer and played it on 3% of its draws (12 confirm runs, T5 r1 fixer).
      return HAS_HEAT * a.per * (a.part === "all" ? MEANS.heat : Math.floor(MEANS.heat / 2));
    case "ram":
      return a.lose === "all" ? (MEANS.block * a.bps) / 10000 - MEANS.block * PRICE.block : HAS_HEAT * (a.hit - a.lose * PRICE.block);
    case "block":
      return a.n * PRICE.block;
    case "blockPer":
      return a.n * TALLY[a.per] * PRICE.block;
    case "draw":
      return a.n * PRICE.draw;
    case "energy":
      return a.n * PRICE.energy;
    case "heat":
      return (a.n + (a.ifAhead ?? 0) / 2) * PRICE.heat;
    case "doubleHeat":
      return MEANS.heat * PRICE.heat;
    case "boiler":
      return -1;
    case "spend":
      return HAS_HEAT * actsWorth(a.then) + (1 - HAS_HEAT) * actsWorth(a.else ?? []);
    case "fire":
      return A_FIRE;
    case "fireAll":
      return 2 * A_FIRE;
    case "swap":
      return a.fire ? A_FIRE : 0;
    case "loose":
      return -1;
    case "uncouple":
      return actsWorth(a.then ?? []);
    case "highball":
      return 2 * A_FIRE;
    case "aim":
      return 2;
    case "burn":
      return (a.n === "all" ? MEANS.cinders : Math.min(1, MEANS.cinders)) * actsWorth(a.each) + (1 - Math.min(1, MEANS.cinders)) * actsWorth(a.else ?? []);
    case "throw":
      return -a.n;
    case "on":
      return HEARS[a.hears] * actsWorth(a.then);
  }
}

/** A train card's worth at a tier: the better of its Played face once and its Coupled face over a fight; 0 for a card the train does not play. */
export function trainCardWorth(_game: Game, card: CardDef, tier: number): number {
  const d = card.type === "junk" ? null : cardData(card);
  if (d === null) return 0;
  const at = tier > 0 ? 1 : 0;
  return Math.max(actsWorth(d.played[at]), actsWorth(d.coupled[at]) * FIRES + THINS);
}
