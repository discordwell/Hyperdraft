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

import type { CardDef, DeckCard, Game, RelicId } from "../../../../packages/core/src/index.ts";
import { cardDef } from "../../../../packages/core/src/index.ts";
import type { FittingKey } from "../../content/keys.ts";
import { BERTH, fitting } from "../../content/keys.ts";
import { FITTING_PRICES } from "../../content/prices.ts";
import type { Act, Cond, Count, Listen, Rule, StandingName } from "../types.ts";
import { flatActs, hearsOf } from "../types.ts";
import { relicRules } from "./bolted.ts";
import { cardData } from "./data.ts";
import { actRow, tallyRow } from "./table.ts";

/** One point of each against a point of damage (PRIOR_WEIGHTS over `dmg`). */
export const PRICE = { block: 0.9, draw: 3, energy: 4, heat: 1, health: 1.5, money: 1 } as const;
/** The turns of a typical fight. */
export const TURNS = 5;
/** A carriage's activations in a fight: laid on the second turn or so of a five-turn fight, it activates as it couples and on each later pass. */
const ACTIVATIONS = 2.5;
/** A coupled card is out of the draw for the fight: a place freed for a better card, about one point a fight. */
const THINS = 1;
/** The share of plays a spender finds the Heat it spends. */
export const HAS_HEAT = 0.4;
/** The share of hits that fell a foe, for a card that pays as it does. */
export const FELLS = 0.3;
/** A typical fight's means: foes standing, your Heat, your Block, Cinders in the hand, your money, what a foe that hits deals in a turn. */
export const MEANS = { foes: 1.6, heat: 4, block: 6, cinders: 0.4, money: 18, blow: 12 } as const;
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

/** A train card's worth at a tier: what it does by being in the deck, and the better of its Play side once and its Couple side over a fight; 0 for a card the train does not play. */
export function trainCardWorth(_game: Game, card: CardDef, tier: number): number {
  const d = card.type === "junk" ? null : cardData(card);
  if (d === null) return 0;
  const at = tier > 0 ? 1 : 0;
  const free = d.lays?.[at] === 0 ? PRICE.energy : 0;
  return actsWorth(d.inDeck?.[at] ?? []) + Math.max(actsWorth(d.played[at]), actsWorth(d.coupled[at]) * ACTIVATIONS + THINS + free);
}

// ---- a fitting ------------------------------------------------------------------------------------------------------

const doing = (...kinds: readonly Act["do"][]) => (a: Act): boolean => kinds.includes(a.do);
const spendsHeat = (a: Act): boolean => a.do === "spend" && a.what === undefined;
const cinders = doing("throw", "burn");
/** What a fitting reads or feeds, by the word that says so: which acts of a card are that, and how many such cards make it worth what its row says. */
type Wants = readonly [is: (a: Act) => boolean, cards: number];
const WANTS: Readonly<Partial<Record<Listen["hears"] & string | StandingName | Act["do"], Wants>>> = {
  repeat: [doing("activate", "swap", "light"), 2],
  spent: [spendsHeat, 2],
  heat: [spendsHeat, 2],
  multiply: [spendsHeat, 2],
  firstHeat: [(a) => a.do === "heat", 2],
  boilerEvery: [doing("boiler"), 1],
  lost: [doing("destroy", "light"), 2],
  cinderDrawn: [cinders, 2],
  softCinders: [cinders, 2],
  playCinders: [cinders, 2],
  freeCinders: [cinders, 2],
  spareFires: [doing("light"), 2],
  fireproof: [doing("light"), 2],
  stopped: [doing("block"), 6],
  keepBlock: [doing("block"), 6],
  cows: [doing("cows"), 2],
  cowsCount: [doing("cows"), 2],
  noWideOpen: [doing("light"), 2],
};
/** Without what it wants a fitting does a little; with twice as much, twice as much and no more. */
const LEAST = 0.2;
const MOST = 2;

/** How well a deck does what a rule wants, by the words of it that want something: all of what it hears, and the middling one of what it does then; or what holds. */
const metBy = (rule: Rule, met: (word: string) => number): number =>
  rule.do === "while" ? met(rule.what) : Math.min(...hearsOf(rule).map(met), rule.then.reduce((n, a) => n + met(a.do), 0) / rule.then.length);

/** A deck's cards, each as every act of its two sides at its tier. */
const actsOf = (game: Game, deck: readonly DeckCard[]): readonly (readonly Act[])[] =>
  deck.flatMap(({ card, upgraded }) => {
    const d = cardData(cardDef(game.content, card));
    return d === null ? [] : [flatActs([...d.played[upgraded ? 1 : 0], ...d.coupled[upgraded ? 1 : 0]])];
  });

/** How much of what a fitting's rules could do in a fight comes to anything, so that a middling one is worth what the road gives one of its rarity (road/worth.ts `FITTING`). */
const COMES_TO = 0.5;

/** What the First-Class Berth gives a card, in health a fight: the activations it would not have had yet, and no draw and no energy to pay. On carriage 1 nothing rides ahead of it. */
export function berthWorth(card: CardDef, tier: number, on: number | null = null): number {
  const d = cardData(card);
  if (d === null) return 0;
  const acts = d.coupled[tier > 0 ? 1 : 0];
  const alone = on === 1 && flatActs(acts).some((a) => (a as { readonly who?: unknown }).who === "ahead" || (a.do === "while" && a.what === "mirror"));
  return (COMES_TO * ((alone ? 0 : actsWorth(acts)) * (TURNS - ACTIVATIONS) + PRICE.draw + PRICE.energy)) / PRICE.health;
}

/** Above nothing, whatever fights showed: a fitting costs her nothing to have, and of three that say nothing the first would be taken. */
const above = (price: number): number => (price > 1 ? price : Math.exp(price - 1));

/** How much of what its rules want of a deck this one has: 1 where they want nothing, up to `MOST` of it. */
export function fedBy(game: Game, relic: RelicId, deck: readonly DeckCard[]): number {
  const cards = actsOf(game, deck);
  const met = (word: string): number => {
    const wants = (WANTS as Readonly<Record<string, Wants>>)[word];
    return wants === undefined ? 1 : Math.min(MOST, Math.max(LEAST, cards.filter((acts) => acts.some(wants[0])).length / wants[1]));
  };
  const rules = relicRules(game.content.relics[relic]!);
  return rules.length === 0 ? 1 : rules.reduce((n, rule) => n + metBy(rule, met), 0) / rules.length;
}

/**
 * What a fitting is worth to a run with this deck, in health a fight (core `Mechanic.relicInDeck`): its price as fights showed it
 * (content/prices.ts), and more or less of it by how much of what its rules want the deck has.
 */
export function fittingWorth(game: Game, relic: RelicId, deck: readonly DeckCard[]): number {
  const own = above(FITTING_PRICES[relic as string as FittingKey] ?? 0) * fedBy(game, relic, deck);
  // The Berth is worth the card that rides in it.
  return relic === fitting(BERTH) ? Math.max(own, ...deck.map((c) => berthWorth(cardDef(game.content, c.card), c.upgraded ? 1 : 0))) : own;
}
