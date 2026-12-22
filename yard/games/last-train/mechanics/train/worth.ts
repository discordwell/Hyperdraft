// What a train card is worth to a deck (the module's `cardWorth`), in the run policy's unit: one point of a foe's
// health dealt (sim policy.ts `misc`, priced as `dmg` is). Every card's face only hands it to the train, so without this
// the run policy reads each as its cost and the take, below a skip, and a harness player skips every card reward.
//
// A card is worth the better of its two uses: its Played face once, or its Coupled face on each activation a carriage
// makes in a fight (`ACTIVATIONS`) and the place it frees in the draw (`THINS`). Each act is priced by what it does, at
// the run policy's prior prices against a point of damage (sim run-policy.ts PRIOR_WEIGHTS), and a count it reads at a
// typical fight's mean (`MEANS`, `TALLY`). A Heat is priced at a quarter of what a spender makes of it, as a maker needs
// a spender the deck may not hold; a spender is priced on the plays it has the Heat (`HAS_HEAT`): priced on the mean
// Heat alone, the measuring player took Firebox Blast at every offer and played it on 3% of its draws.
// The prices are guesses: the run policy's fit (`pnpm sim:fit`) weighs `misc` against what happened, and each card by its own feature.

import type { CardDef, Game } from "../../../../packages/core/src/index.ts";
import type { Act, Hears, Tally } from "../types.ts";
import { cardData } from "./data.ts";

/** One point of each against a point of damage (PRIOR_WEIGHTS over `dmg`). */
const PRICE = { block: 0.9, draw: 3, energy: 4, heat: 1 } as const;
/** A carriage's activations in a fight: laid on the second turn or so of a five-turn fight, it activates as it couples and on each later pass. */
const ACTIVATIONS = 2.5;
/** A coupled card is out of the draw for the fight: a place freed for a better card, about one point a fight. */
const THINS = 1;
/** The share of plays a spender finds the Heat it spends. */
const HAS_HEAT = 0.4;
/** The share of times an `if` finds what it asks: a full boiler seldom, a repeat about every other turn. */
const ASKS = { heat: 0.2, repeated: 0.5 } as const;
/** The share of passes the carriage ahead has made Heat. */
const MAKER_AHEAD = 0.25;
/** The share of hits that fell a foe, for a card that pays as it does. */
const FELLS = 0.3;
/** A typical fight's means: foes standing, your Heat, your Block, Cinders in the hand. */
const MEANS = { foes: 1.6, heat: 4, block: 6, cinders: 0.4 } as const;
/** A tally's typical count where a card reads it. */
const TALLY: Readonly<Record<Tally, number>> = { repeatsRun: 1, repeatsTurn: 1, drawnPast: 1, named: 1, cinders: MEANS.cinders, cardsPlayed: 2, heatCars: 1, heatRun: 3, hitCars: 1.5 };
/** How often a listening carriage hears its moment in a turn. */
const HEARS: Readonly<Record<Hears, number>> = { carHit: 1.5, thirdDraw: 1, thirdPast: 0.5, carHeat: 1, lost: 0.15, cardPlayed: 2, burned: MEANS.cinders, stopped: 0.5 };
/** What one more activation of a typical carriage does. */
const ONE_MORE = 3;
/** A foe Flagged for a turn: half again a typical turn's damage to it. */
const FLAGGED = 3;
/** A cow aboard: 1 more on each later activation, on a carriage whose face prints a number. */
const COW = 2;
/** A carriage set alight: an activation more on each of two passes, and its damage as it burns up, less the carriage lost. */
const ALIGHT = 4;

/** What a list of acts is worth, done once. */
function actsWorth(acts: readonly Act[]): number {
  return acts.reduce((n, a) => n + actWorth(a), 0);
}

/** What two outcomes are worth: `share` of the time the one, else the other. */
const either = (share: number, then: readonly Act[], otherwise: readonly Act[] = []): number => share * actsWorth(then) + (1 - share) * actsWorth(otherwise);

function actWorth(a: Act): number {
  switch (a.do) {
    case "hit":
      return a.n * (a.times ?? 1) + FELLS * actsWorth(a.fells ?? []);
    case "hitAll":
      return a.n * MEANS.foes;
    case "hitPer":
      return a.n * TALLY[a.per] * (a.all === true ? MEANS.foes : 1);
    case "blast":
      return (a.plus ?? 0) + HAS_HEAT * a.per * (a.part === "all" ? MEANS.heat : a.part === "half" ? Math.floor(MEANS.heat / 2) : Math.min(a.part, MEANS.heat));
    case "ram": {
      const lost = a.lose === "none" ? 0 : a.lose === "half" ? Math.floor(MEANS.block / 2) : MEANS.block;
      return ((a.lose === "none" ? MEANS.block : lost) * a.bps) / 10000 - lost * PRICE.block;
    }
    case "flag":
      return a.n * FLAGGED * (a.all === true ? MEANS.foes : 1);
    case "block":
      return a.n * PRICE.block;
    case "blockPer":
      return a.n * TALLY[a.per] * PRICE.block;
    case "draw":
      return a.n * PRICE.draw;
    case "drawPer":
      return a.n * TALLY[a.per] * PRICE.draw;
    case "energy":
      return a.n * PRICE.energy;
    case "heat":
      return (a.n + MAKER_AHEAD * (a.ifAhead ?? 0)) * PRICE.heat;
    case "heatPer":
      return a.n * TALLY[a.per] * PRICE.heat;
    case "doubleHeat":
      return ((a.by ?? 2) - 1) * MEANS.heat * PRICE.heat;
    case "boiler":
      return -1;
    case "spend":
      return either(HAS_HEAT, a.then, a.else);
    case "if":
      return either(ASKS[a.when.is], a.then, a.else);
    case "fire":
      return ONE_MORE * (a.times ?? 1);
    case "fireAll":
      return 2 * ONE_MORE * (a.times ?? 1);
    case "swap":
      return a.fire ? ONE_MORE * (a.again === true ? 2 : 1) : 0;
    case "loose":
      return -1;
    case "uncouple":
      return actsWorth(a.then ?? []);
    case "highball":
      return 2 * ONE_MORE + (a.clean === true ? 1 : 0);
    case "again":
      return ONE_MORE;
    case "cows":
      return a.n * COW;
    case "light":
      // A carriage that lights its neighbours finds them alight every other time.
      return ALIGHT * (a.which === "rear" ? a.n : a.which === "sides" ? 1 : 0.5);
    case "burn":
      return (a.n === "all" ? MEANS.cinders : Math.min(1, MEANS.cinders)) * actsWorth(a.each) + (1 - Math.min(1, MEANS.cinders)) * actsWorth(a.else ?? []);
    case "throw":
      return -a.n;
    case "on":
      return (a.first === undefined ? HEARS[a.hears] : Math.min(a.first, HEARS[a.hears])) * actsWorth(a.then);
  }
}

/** A train card's worth at a tier: the better of its Played face once and its Coupled face over a fight; 0 for a card the train does not play. */
export function trainCardWorth(_game: Game, card: CardDef, tier: number): number {
  const d = card.type === "junk" ? null : cardData(card);
  if (d === null) return 0;
  const at = tier > 0 ? 1 : 0;
  return Math.max(actsWorth(d.played[at]), actsWorth(d.coupled[at]) * ACTIVATIONS + THINS);
}
