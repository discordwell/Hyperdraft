// What a choice between the fights is worth to a run, in health a fight: the unit the sim's players weigh a fitting in, so
// their run policy reads a stop's choices by the same scale (core `HubOffer.worth`). A card is worth what the train prices it at
// (worth.ts `trainCardWorth`), beside the deck's own; what is had once is spread over the fights still to come. The rest are guesses.

import type { CardUid, Game, RunState } from "../../../../packages/core/src/index.ts";
import { cardDef, deckCards } from "../../../../packages/core/src/index.ts";
import { PRICE, trainCardWorth } from "../train/worth.ts";
import type { OfferRarity } from "../../content/events/rows.ts";

/** One health against a point of a foe's. */
const HEALTH = PRICE.health;
/** How much of what a card is worth a deck gets of it in a fight: it is drawn in most, and not in all. */
const SEEN = 0.6;
/** A carriage more: a card more standing, for two or three activations a fight. */
export const CARRIAGE = 2;
export const FITTING: Readonly<Record<OfferRarity, number>> = { common: 2, uncommon: 3, rare: 4.5 };
/** The health a fight takes, plain or hard, and what a hard one pays over a plain one. */
export const FIGHT_COSTS = { plain: 10, hard: 20 } as const;
/** An Ear Tag in the deck. */
export const JUNK = -0.8;

/** About how many fights the run has still to come. */
export function fightsLeft(run: RunState): number {
  return Math.max(1, (12 - Math.min(11, run.day)) * 0.6 + 7 * (3 - run.act));
}

/** Something had once, in health, spread over the fights to come. */
export const once = (run: RunState, health: number): number => health / fightsLeft(run);
/** Money, in health had once. */
export const moneyWorth = (n: number): number => (n * PRICE.money) / HEALTH;

const pointsOf = (game: Game, run: RunState, uid: CardUid, up = 0): number => {
  const c = run.deck[uid]!;
  return trainCardWorth(game, cardDef(game.content, c.card), c.tier + up);
};

/** What the deck's middling card is worth, in points of a foe's health. */
export function middling(game: Game, run: RunState): number {
  const cards = deckCards(run);
  return cards.reduce((n, c) => n + pointsOf(game, run, c.uid), 0) / Math.max(1, cards.length);
}

/** A card of this many points joins the deck, or (`leaves`) one of the deck goes. */
export const joins = (game: Game, run: RunState, points: number): number => ((points - middling(game, run)) / HEALTH) * SEEN;
export const leaves = (game: Game, run: RunState, uid: CardUid): number => -joins(game, run, pointsOf(game, run, uid));

/** The best n cards to take out of the deck, or to upgrade, together. */
export function bestWork(game: Game, run: RunState, work: "remove" | "upgrade", uids: readonly CardUid[], n: number): number {
  const worth = uids.map((uid) => (work === "remove" ? leaves(game, run, uid) : ((pointsOf(game, run, uid, 1) - pointsOf(game, run, uid)) / HEALTH) * SEEN));
  return worth.sort((a, b) => b - a).slice(0, n).reduce((a, b) => a + Math.max(0, b), 0);
}

/** What he takes as Act 3 starts: these cards and as many carriages, for its fights. */
export function billWorth(game: Game, run: RunState, uids: readonly CardUid[]): number {
  const share = Math.min(1, 7 / fightsLeft(run));
  return -share * uids.reduce((n, uid) => n + CARRIAGE + Math.max(0, -leaves(game, run, uid)), 0);
}
