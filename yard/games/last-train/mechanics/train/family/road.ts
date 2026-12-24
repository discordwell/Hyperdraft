// What a fitting or a rider changes of the run between fights, and the one word of a fight that belongs to the run: that
// Daisy stands up again, once. No card says one. Where each is read:
//
// - `runNumber`: the run's own numbers core asks a module for (core `Mechanic.economy`): the cards of a reward, a shop's
//   shelf and prices, whether Water still lets her rest, and whether a rest goes on to a card.
// - `restedOn`: the cards made better as she rests. `standsUp`: her health when it would reach 0, once a run.
// - `knowsUnknown` is the module's `sees` (index.ts).

import type { CaseTier, EconomyField, EncSim, Game, RunState, Sim } from "../../../../../packages/core/src/index.ts";
import { emitMech, raiseTier, rngKeys, rollBelow, wordsOf, workable } from "../../../../../packages/core/src/index.ts";
import { boltedHolds, boltedOf } from "../bolted.ts";
import type { StandingName, TrainRun } from "../../types.ts";
import { TRAIN } from "../../types.ts";
import type { Family } from "../rows.ts";
import { alone, numberWord } from "../say.ts";
import { TURNS } from "../worth.ts";
import { trainTell } from "../tells.ts";

export const ROAD: Family<never, never, never, "lastStand" | "noRest" | "restAndWork" | "restUpgrades" | "pickMore" | "shelfMore" | "shopLess" | "knowsUnknown"> = {
  acts: {},
  tallies: {},
  hears: {},
  holds: {
    // Its health is had once in the twenty fights a run is.
    lastStand: { stack: "most", says: (a) => alone(`Once a run, when your health would reach 0, it becomes ${a.n} instead`), worth: (a) => (3 * a.n * 1.5) / (20 * TURNS) },
    noRest: { stack: "any", says: () => alone("you can't rest at Water"), worth: () => -12 / TURNS },
    restAndWork: { stack: "any", says: () => alone("at Water you may rest and work on a card, both"), worth: () => 4 / TURNS },
    restUpgrades: { stack: "add", says: (a) => alone(`when you rest at Water, ${a.n === 1 ? "a random card is upgraded" : `${numberWord(a.n)} random cards are upgraded`}`), worth: (a) => (a.n * 3) / TURNS },
    pickMore: { stack: "add", says: (a) => alone(`choose from ${a.n === 1 ? "1 more card" : `${a.n} more cards`} after a fight`), worth: (a) => (a.n * 3) / TURNS },
    shelfMore: { stack: "add", says: (a) => alone(`shops sell ${a.n === 1 ? "1 more fitting" : `${a.n} more fittings`}`), worth: (a) => (a.n * 2) / TURNS },
    shopLess: { stack: "add", says: (a) => alone(`everything in a shop costs ${a.n}% less`), worth: (a) => a.n / 10 / TURNS },
    knowsUnknown: { stack: "any", says: () => alone("every Unknown stop shows what it is"), worth: () => 1 / TURNS },
  },
};

/** Which number of the run each word changes, and by how much of what holds. */
const NUMBERS: Readonly<Partial<Record<EconomyField, StandingName>>> = { offerSize: "pickMore", fenceRelics: "shelfMore", fenceLess: "shopLess", noRest: "noRest", restAndStudy: "restAndWork" };

/** What the fittings and riders add to a number of the run. */
export function runNumber(game: Game, run: RunState, field: EconomyField): number {
  const word = NUMBERS[field];
  return word === undefined ? 0 : boltedHolds(boltedOf(game, run), word, 0);
}

/** The cards a rest makes better, by the run's seed. */
export function restedOn(sim: Sim): void {
  const { game, state } = sim;
  const n = boltedHolds(boltedOf(game, state.run), "restUpgrades", 0);
  for (let i = 0; i < n; i++) {
    const cards = workable(game, state.run, "upgrade");
    if (cards.length === 0) return;
    raiseTier(sim, cards[rollBelow(state.run.seed, rngKeys.event(state.run.act, `day-${state.run.day}`, "rested"), i, cards.length)]!.uid);
  }
}

/** The first last stand the run has not had yet, by the key of what gives it, and the health it is; null with none. */
function nextStand(game: Game, run: RunState, tier: CaseTier | null = null): { readonly key: string; readonly n: number } | null {
  const had = (run.mech?.[TRAIN] as unknown as TrainRun | undefined)?.done ?? [];
  const each = boltedOf(game, run, tier).map((b) => ({ key: b.key, n: boltedHolds([b], "lastStand", 0) }));
  return each.find((b) => b.n > 0 && !had.includes(b.key)) ?? null;
}

/** The health she would stand up again with, were hers to reach 0 now; 0 where she would not. */
export const standsUpWith = (game: Game, run: RunState): number => nextStand(game, run)?.n ?? 0;

/** Her health would reach 0: it is what the first last stand the run has not had yet makes it. Whether she stands. */
export function standsUp(es: EncSim): boolean {
  const { run } = es;
  const mine = run.mech?.[TRAIN] as unknown as TrainRun | undefined;
  const stand = nextStand(es.game, run, es.enc.tier);
  if (mine === undefined || stand === null) return false;
  const { key, n } = stand;
  const { [key]: _had, ...owed } = mine.owed ?? {};
  run.mech = { ...run.mech, [TRAIN]: { ...mine, done: [...(mine.done ?? []), key], ...(mine.owed === undefined ? {} : { owed }) } };
  const delta = n - run.hp;
  run.hp = n;
  es.log.emit({ e: "hp", unit: { unit: "player" }, delta, after: n, cause: "heal" });
  emitMech(es, TRAIN, "standsUp", n, () => trainTell({ by: TRAIN, ev: "standsUp", n }, wordsOf(es.game)) ?? "");
  return true;
}
