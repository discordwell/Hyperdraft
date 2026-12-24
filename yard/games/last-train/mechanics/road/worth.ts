// What a choice between the fights is worth to a run, in health a fight: the unit the sim's players weigh a fitting in, so
// their run policy reads a stop's choices by the same scale (core `HubOffer.worth`). A card is worth what it does to the
// worth of the deck (train/deck-worth.ts); what is had once is spread over the fights still to come. The rest are guesses.

import type { CardId, CardUid, DeckCard, Game, HubOffer, MapStop, RelicId, RunState } from "../../../../packages/core/src/index.ts";
import { cardDef, deckCards, stopAt } from "../../../../packages/core/src/index.ts";
import { deckWorth } from "../train/deck-worth.ts";
import { PRICE, fittingWorth } from "../train/worth.ts";
import type { OfferRarity } from "../../content/events/rows.ts";

/** One health against a point of a foe's. */
const HEALTH = PRICE.health;
/** A carriage more: a card more standing, for two or three activations a fight. */
export const CARRIAGE = 2;
/** A fitting not named yet, by its rarity. */
export const FITTING: Readonly<Record<OfferRarity, number>> = { common: 2, uncommon: 3, rare: 4.5 };
/** The health a fight takes, plain or hard, and what a hard one pays over a plain one. */
export const FIGHT_COSTS = { plain: 10, hard: 20 } as const;
/** Leaving things as they are: over a choice worth nothing, so a player that takes only what is worth something still answers a stop. */
export const AS_IT_IS = 0.01;
/** What an offer says it is worth (core `HubOffer`): weighed by that against the others beside it, and left when it is worth nothing. */
export const weighed = (worth: number): Pick<HubOffer, "leave" | "worth"> => ({ worth, leave: { worth } });
/** An Ear Tag in the deck. */
export const JUNK = -0.8;

/** About how many fights the run has still to come. */
export function fightsLeft(run: RunState): number {
  return Math.max(1, (12 - Math.min(11, run.day)) * 0.6 + 7 * (3 - run.act));
}

/** Something had once, in health, spread over the fights to come. */
export const once = (run: RunState, health: number): number => health / fightsLeft(run);
/** What a run spends at one shop, about: a fitting and a card, or a card taken out. */
const AT_A_SHOP = 200;

/** The shops still to come: the most of them on one way from where she stands (that stop with them), and two for each act after this one. */
export function shopsAhead(run: RunState): number {
  const later = 2 * (3 - run.act);
  const { map } = run;
  if (map === undefined) return later + 2;
  const most = new Map<string, number>();
  const from = (s: MapStop): number => {
    const known = most.get(s.id);
    if (known !== undefined) return known;
    const n = (s.kind === "shop" ? 1 : 0) + Math.max(0, ...map.stops.filter((x) => s.to.includes(x.id)).map(from));
    most.set(s.id, n);
    return n;
  };
  const here = stopAt(map);
  return later + (here === null ? Math.max(0, ...map.stops.filter((s) => s.row === 0).map(from)) : from(here));
}

/**
 * So much money more (less, under 0), as `once` tells it. Money is worth what it still buys, so what the shops ahead can't
 * take of her purse is worth nothing. Regression (players, 2026-12-23): it was priced by the fights left alone, dearer the
 * nearer the end, and the measuring player sold its whole deck at Act 3's last auction and met the Devil with two cards.
 */
export function moneyWorth(run: RunState, n: number): number {
  const spent = (gold: number): number => Math.min(gold, AT_A_SHOP * shopsAhead(run));
  return once(run, ((spent(run.gold + n) - spent(run.gold)) * PRICE.money) / HEALTH);
}

/** Her deck as its worth is read (train/deck-worth.ts), with one card changed or left out. */
const deckOf = (run: RunState, but?: CardUid, up = 0): DeckCard[] => deckCards(run).flatMap((c) => (c.uid !== but ? [{ card: c.card, upgraded: c.tier > 0 }] : up > 0 ? [{ card: c.card, upgraded: c.tier + up > 0 }] : []));

/** A fitting for her deck as it is. */
export const fits = (game: Game, run: RunState, id: RelicId): number => fittingWorth(game, id, deckOf(run));

/** A card joins her deck, or (`leaves`) one of it goes. A card that would only be in the way is worth less than nothing. */
export const joins = (game: Game, run: RunState, card: CardId, tier: number): number => deckWorth(game, [...deckOf(run), { card, upgraded: tier > 0 }]) - deckWorth(game, deckOf(run));
export const leaves = (game: Game, run: RunState, uid: CardUid): number =>
  cardDef(game.content, run.deck[uid]!.card).type === "junk" ? -JUNK : deckWorth(game, deckOf(run, uid)) - deckWorth(game, deckOf(run));

/** The best n cards to take out of the deck, or to upgrade, together. */
export function bestWork(game: Game, run: RunState, work: "remove" | "upgrade", uids: readonly CardUid[], n: number): number {
  const worth = uids.map((uid) => (work === "remove" ? leaves(game, run, uid) : deckWorth(game, deckOf(run, uid, 1)) - deckWorth(game, deckOf(run))));
  return worth.sort((a, b) => b - a).slice(0, n).reduce((a, b) => a + Math.max(0, b), 0);
}

/** What he takes as Act 3 starts: these cards and as many carriages, for its fights. */
export function billWorth(game: Game, run: RunState, uids: readonly CardUid[]): number {
  const share = Math.min(1, 7 / fightsLeft(run));
  return -share * uids.reduce((n, uid) => n + CARRIAGE + Math.max(0, -leaves(game, run, uid)), 0);
}
