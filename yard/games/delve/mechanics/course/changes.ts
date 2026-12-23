// What an event gives and takes (content/events.ts `Change`): whether it can be had, what it is called, what it is worth to a
// run, and the change made. The events' choices (events.ts) and the places an event is dug at (digsite.ts) both pay by it.

import type { CardId, Game, Json, RelicId, RunState, Sim } from "../../../../packages/core/src/index.ts";
import { createCard, drawFrom, gainGold, gainPlace, giveRelic, healRun, offerTier, relicPool, rngKeys, rollBelow } from "../../../../packages/core/src/index.ts";
import type { Change } from "../../content/events.ts";
import type { CourseRun } from "../types.ts";
import { oreOf, withFree } from "./forge.ts";
import { PRICED, keepsakeId } from "./keepsakes.ts";
import { kindId } from "./kinds.ts";
import { courseTuning } from "./tuning.ts";
import { numberWord, tierName } from "./words.ts";

/** The metal of the act's own seams: the ore an event pays or takes is of it. */
export const actMetal = (game: Game, run: RunState): number => {
  const t = courseTuning(game);
  return t.seamMetal[Math.min(Math.max(run.act, 1), t.seamMetal.length) - 1]!;
};

/** The run's cards of a kind that an event may take, lowest tier first (an act-long card is not the deck's to give). */
export const cardsOfKind = (run: RunState, card: CardId) =>
  Object.values(run.deck)
    .filter((c) => c.card === card && c.lifetime === "run")
    .sort((a, b) => a.tier - b.tier || a.uid - b.uid);

const PRICED_IDS: ReadonlySet<string> = new Set(PRICED.map(keepsakeId));
/** The keepsakes an event may give: common to rare, none the run holds, and none with a price of its own (`PRICED`). */
export const keepsakesLeft = (game: Game, run: RunState): RelicId[] => relicPool(game, run, ["common", "uncommon", "rare"]).filter((r) => !PRICED_IDS.has(r));

// ---- words -----------------------------------------------------------------------------------------------------------

const article = (name: string): string => (/^[AEIOU]/.test(name) ? `an ${name}` : `a ${name}`);
const cardName = (game: Game, c: Extract<Change, { readonly k: "card" | "lose" }>): string => game.content.cards[kindId(c.kind)]?.name ?? c.kind;

/** One change as a choice's price says it: "6 health", "45 gold", "a Brace from your deck". */
export function priceWord(game: Game, run: RunState, c: Change): string {
  switch (c.k) {
    case "hp":
      return `${Math.abs(c.n)} health`;
    case "gold":
      return `${Math.abs(c.n)} gold`;
    case "ore":
      return `${Math.abs(c.n)} ${tierName(actMetal(game, run))} ore`;
    case "lose":
      return `${article(cardName(game, c))} from your deck`;
    default:
      return getWord(game, run, c);
  }
}

/** One change as what a choice gives says it: "35 gold", "lose 6 health", "a Cairn", "a raise at the forge for nothing". */
export function getWord(game: Game, run: RunState, c: Change): string {
  switch (c.k) {
    case "hp":
      return c.n < 0 ? `lose ${-c.n} health` : `${c.n} health back`;
    case "gold":
      return c.n < 0 ? `lose ${-c.n} gold` : `${c.n} gold`;
    case "ore":
      return `${c.n} ${tierName(actMetal(game, run))} ore`;
    case "raise":
      return c.n === 1 ? "a raise at the forge for nothing" : `${numberWord(c.n)} raises at the forge for nothing`;
    case "card":
      return article(cardName(game, c));
    case "lose":
      return `lose ${article(cardName(game, c))}`;
    case "keepsake":
      return "a keepsake";
  }
}


// ---- worth -----------------------------------------------------------------------------------------------------------

/**
 * About what a change is worth to a run, in health, for the cheap player that takes the first act listed: the order of
 * the choices, best first. Draft weights (A6 tunes them): a keepsake 15, a raise 10, a card 8, a gold 1/5, an ore 2.5,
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
    case "lose":
      return 0;
    case "keepsake":
      return 15;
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
      // An event never ends a run: what it takes leaves at least 1 health.
      const lost = Math.min(-c.n, run.hp - 1);
      if (lost <= 0) return r;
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
      const def = game.content.cards[id];
      const rarity = def !== undefined && (def.rarity === "uncommon" || def.rarity === "rare") ? def.rarity : "common";
      const roll = () => rollBelow(run.seed, rngKeys.event(run.act, stop, "tier"), k.n++, 10000);
      const tier = offerTier(game, run, rarity, roll);
      const uid = createCard(run, id, tier, "run", gainPlace(sim.state));
      sim.log.emit({ e: "cardGained", card: uid, def: id, tier, lifetime: "run" });
      return r;
    }
    case "lose": {
      const card = cardsOfKind(run, kindId(c.kind))[0];
      if (card === undefined) throw new Error(`the deck holds no ${c.kind} to give`);
      delete run.deck[card.uid];
      sim.log.emit({ e: "cardRemoved", card: card.uid });
      return r;
    }
    case "keepsake": {
      const got = drawFrom(run.seed, rngKeys.event(run.act, stop, "keepsake"), 0, keepsakesLeft(game, run), (x) => x);
      if (got !== undefined) giveRelic(sim, got);
      return r;
    }
  }
}
