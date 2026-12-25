// Whether Heat is anything to a run. Its number stands on the engine from the first thing there that makes some or uses it: a
// card of the deck, a carriage, a fitting or a rider, a foe. Then it stays for the run, whatever becomes of that thing.
// 2026-12-24, asked for: "It can stay away until the first card that makes some." Until then it stood at 0 for a whole run.
//
// What touches Heat is read off the acts and never listed by hand (test/heat-here.test.ts holds it to every card's own words).

import type { EncSim } from "../../../../packages/core/src/index.ts";
import { defOf, enemyDef } from "../../../../packages/core/src/index.ts";
import type { Act, StandingName, Tally, TrainRun, TrainState } from "../types.ts";
import { TRAIN, countsOf, flatActs, hearsOf } from "../types.ts";
import { boltedOf } from "./bolted.ts";
import { cardData } from "./data.ts";
import type { FoeWord } from "./foe-words/rows.ts";

const COUNTS: ReadonlySet<Tally> = new Set<Tally>(["heat", "heatRun", "heatCars", "otherHeatCars", "aheadHeat", "heatTurn", "spentTurn"]);
const HOLDS: ReadonlySet<StandingName> = new Set<StandingName>(["moreHeat", "firstHeat", "cinderHeat", "boilerEvery", "blockToHeat", "cowsGive"]);
const FOES: ReadonlySet<string> = new Set<FoeWord>(["halve"]);

const isHeat = (a: Act): boolean =>
  a.do === "heat" || a.do === "boiler" || (a.do === "multiply" && a.what === "heat") || (a.do === "spend" && a.what === undefined) || (a.do === "activate" && a.who === "heaters") ||
  (a.do === "while" && HOLDS.has(a.what)) || (a.do === "on" && hearsOf(a).includes("spent")) || countsOf(a).some((t) => COUNTS.has(t));

/** Whether a list of acts makes Heat, uses it or counts it. */
export const touchesHeat = (acts: readonly Act[]): boolean => flatActs(acts).some(isHeat);

/** Whether Heat is anything to this run, as the fight stands. */
export function heatHere(es: EncSim, s: TrainState): boolean {
  if (s.fight.heat === true || s.heat > 0 || (es.run.mech?.[TRAIN] as unknown as TrainRun | undefined)?.heat === true) return true;
  return (
    boltedOf(es.game, es.run, es.enc.tier).some((b) => touchesHeat(b.rules)) ||
    Object.values(es.run.deck).some((c) => {
      const d = cardData(defOf(es.game, es.run, c.uid)), t = Math.min(c.tier, 1) as 0 | 1;
      return d !== null && (touchesHeat(d.played[t]) || touchesHeat(d.coupled[t]));
    }) ||
    es.enc.enemies.some((e) => enemyDef(es.game.content, e.enemy).pattern.actions.some((a) => a.effect.some((op) => op.op === "mech" && FOES.has(op.ev))))
  );
}

/** Noted as a turn starts, so what is gone later in the fight is not forgotten. */
export function noteHeat(es: EncSim, s: TrainState): void {
  if (s.fight.heat !== true && heatHere(es, s)) s.fight.heat = true;
}
