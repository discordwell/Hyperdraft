// What an event gives and takes (content/events.ts `Change`): whether it can be had, what it is called, what it is worth to a
// run, and the change made. The events' choices (events.ts) and the places an event is dug at (digsite.ts) both pay by it.

import type { CardInstance, Game, Json, RelicId, RunState, Sim } from "../../../../packages/core/src/index.ts";
import { createCard, drawFrom, foundTier, gainGold, gainPlace, giveRelic, healRun, offerTier, relicPool, rngKeys, rollBelow } from "../../../../packages/core/src/index.ts";
import type { Change } from "../../content/events.ts";
import type { CourseRun } from "../types.ts";
import { oreOf, withFree } from "./forge.ts";
import { PRICED, keepsakeId } from "./keepsakes.ts";
import { kindId } from "./kinds.ts";
import { courseTuning } from "./tuning.ts";
import { levelName, numberWord, tierName } from "./words.ts";

/** The metal of the act's own seams: the ore an event pays or takes is of it. */
export const actMetal = (game: Game, run: RunState): number => {
  const t = courseTuning(game);
  return t.seamMetal[Math.min(Math.max(run.act, 1), t.seamMetal.length) - 1]!;
};

const RARITY = ["common", "uncommon", "rare"] as const;

/**
 * The card an event takes of the run's (`Change` picked): the second best of those she took or bought, by its
 * tier, then its rarity, then the later come; her one where she has one, undefined where she has none. Never a starter, nor
 * junk, nor an act-long card.
 */
export function pickedOut(game: Game, run: RunState): CardInstance | undefined {
  const rank = (c: CardInstance) => RARITY.findIndex((r) => r === game.content.cards[c.card]?.rarity);
  const best = Object.values(run.deck)
    .filter((c) => c.lifetime === "run" && rank(c) >= 0)
    .sort((a, b) => b.tier - a.tier || rank(b) - rank(a) || b.uid - a.uid);
  return best[1] ?? best[0];
}

const PRICED_IDS: ReadonlySet<string> = new Set(PRICED.map(keepsakeId));
/** The keepsakes an event may give: common to rare, or rare alone, none the run holds, and none with a price of its own (`PRICED`). */
export const keepsakesLeft = (game: Game, run: RunState, c: Extract<Change, { readonly k: "keepsake" }>): RelicId[] => relicPool(game, run, c.rare === true ? ["rare"] : RARITY).filter((r) => !PRICED_IDS.has(r));

// ---- words -----------------------------------------------------------------------------------------------------------

const article = (name: string): string => (/^[AEIOU]/.test(name) ? `an ${name}` : `a ${name}`);
const cardName = (game: Game, c: Extract<Change, { readonly k: "card" }>): string => game.content.cards[kindId(c.kind)]?.name ?? c.kind;

/** Where a card is made: the stop, and how many cards were made there before it by the same act, for their rolls. */
export type Made = { readonly stop: string; readonly k: { n: number } };

/** The tier a card made at a stop comes at: an offer's of the act (core `offerTier`), by the run's seed, so its page says it before it is taken. */
export function madeTier(game: Game, run: RunState, c: Extract<Change, { readonly k: "card" }>, { stop, k }: Made): number {
  const rarity = game.content.cards[kindId(c.kind)]?.rarity;
  return offerTier(game, run, rarity === "uncommon" || rarity === "rare" ? rarity : "common", () => rollBelow(run.seed, rngKeys.event(run.act, stop, "tier"), k.n++, 10000));
}

/** The card it takes, where no run says which. */
const PICKED = "your second best card, never one you started with";

/** One change as a choice's price says it: "6 health", "45 gold", "your level 2 Cairn". */
export function priceWord(game: Game, run: RunState, c: Change): string {
  switch (c.k) {
    case "hp":
      return `${Math.abs(c.n)} health`;
    case "gold":
      return `${Math.abs(c.n)} gold`;
    case "ore":
      return `${Math.abs(c.n)} ${tierName(actMetal(game, run))} ore`;
    case "picked": {
      const mine = pickedOut(game, run);
      return mine === undefined ? PICKED : `your ${levelName(mine.tier)} ${game.content.cards[mine.card]?.name ?? mine.card}`;
    }
    default:
      return getWord(game, run, c);
  }
}

/** What a change of `n` health comes to in a run: no more back than is missing, and an event never ends a run, so it leaves at least 1. */
export const hpOf = (run: RunState, n: number): number => (n < 0 ? Math.min(0, Math.max(n, 1 - run.hp)) : Math.min(n, run.maxHp - run.hp));
/** What is lost where `n` health is taken: above 0, or 0. */
export const lossOf = (run: RunState, n: number): number => 0 - hpOf(run, -n);

/**
 * One change as what a choice gives says it: "35 gold", "lose 6 health", "a Cairn", "a free raise at the forge". A
 * card made at a stop has its level said, where that is not the starter's: "a level 3 Cairn" (the card shown is the
 * card one gets; LN446).
 */
export function getWord(game: Game, run: RunState, c: Change, made?: Made): string {
  switch (c.k) {
    case "hp":
      return c.n < 0 ? `lose ${-hpOf(run, c.n)} health` : `${hpOf(run, c.n)} health back`;
    case "gold":
      return c.n < 0 ? `lose ${-c.n} gold` : `${c.n} gold`;
    case "ore":
      return `${c.n} ${tierName(actMetal(game, run))} ore`;
    case "raise":
      return c.n === 1 ? "a free raise at the forge" : `${numberWord(c.n)} free raises at the forge`;
    case "card": {
      const tier = made === undefined ? foundTier(game) : madeTier(game, run, c, made);
      return article(tier === foundTier(game) ? cardName(game, c) : `${levelName(tier)} ${cardName(game, c)}`);
    }
    case "picked":
      return `lose ${priceWord(game, run, c)}`;
    case "keepsake":
      return c.rare === true ? "a rare keepsake" : "a keepsake";
  }
}


// ---- worth -----------------------------------------------------------------------------------------------------------

/**
 * About what a change is worth to a run, in health, for the cheap player that takes the first act listed: the order of
 * the choices, best first. Draft weights (A6 tunes them): a keepsake 15, a rare one 20, a card given up 16, a raise 10, a card 8, a gold 1/5, an ore 2.5,
 * a health lost twice over once half is gone. The search's players weigh each choice on futures instead.
 */
export function worth(run: RunState, c: Change): number {
  switch (c.k) {
    case "hp":
      return c.n < 0 ? c.n * (run.hp * 2 <= run.maxHp ? 2 : 1) : Math.min(c.n, run.maxHp - run.hp);
    case "gold":
      return c.n / 5;
    case "ore":
      return c.n * 2.5;
    case "raise":
      return c.n * 10;
    case "card":
      return 8;
    case "picked":
      return -16;
    case "keepsake":
      return c.rare === true ? 20 : 15;
  }
}

// ---- made ------------------------------------------------------------------------------------------------------------

/** Makes one change to the run; returns the course's run state as it then stands. `k` counts the cards made, for their rolls. */
export function change(sim: Sim, r: Json | null, stop: string, c: Change, k: { n: number }): Json | null {
  const run = sim.state.run;
  const game = sim.game;
  switch (c.k) {
    case "hp": {
      if (c.n > 0) {
        healRun(sim, c.n);
        return r;
      }
      const lost = -hpOf(run, c.n);
      if (lost === 0) return r;
      run.hp -= lost;
      sim.log.emit({ e: "hp", unit: { unit: "player" }, delta: -lost, after: run.hp, cause: "damage" });
      return r;
    }
    case "gold":
      gainGold(sim, c.n < 0 ? -Math.min(-c.n, run.gold) : c.n);
      return r;
    case "ore": {
      const m = actMetal(game, run);
      const ore = oreOf(r);
      return { ...((r ?? {}) as object), ore: { ...ore, [m]: Math.max(0, (ore[m] ?? 0) + c.n) } } satisfies CourseRun;
    }
    case "raise":
      return withFree(r, c.n);
    case "card": {
      const id = kindId(c.kind);
      const tier = madeTier(game, run, c, { stop, k });
      const uid = createCard(run, id, tier, "run", gainPlace(sim.state));
      sim.log.emit({ e: "cardGained", card: uid, def: id, tier, lifetime: "run" });
      return r;
    }
    case "picked": {
      const card = pickedOut(game, run);
      if (card === undefined) throw new Error("the deck holds no card to pick out");
      delete run.deck[card.uid];
      sim.log.emit({ e: "cardRemoved", card: card.uid });
      return r;
    }
    case "keepsake": {
      const got = drawFrom(run.seed, rngKeys.event(run.act, stop, "keepsake"), 0, keepsakesLeft(game, run, c), (x) => x);
      if (got !== undefined) giveRelic(sim, got);
      return r;
    }
  }
}
