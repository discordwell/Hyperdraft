// Air (fights.md 47): one store of energy for the whole dive. Nothing refills it but what gives you energy anywhere, and
// from the first deck down you may start up as any turn ends. You are at the top as the next one starts, so whoever is down
// there has one more go at you, with the trunk in your arms or without. Whoever stays longer than a dive takes breathes the
// tank empty, whoever else is down there and whatever gives him energy: 1 as a turn starts, then 2, then 3, and where there
// is not that much left he is hauled up with what he has.

import type { EncSim, StepKey } from "@yard/core";
import { caseDef, changeEnergy, paysGold, progressSteps, trial } from "@yard/core";
import { closeNow } from "../../steps.ts";
import { keep, roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** What the tank holds, the step that must be done before the way up is open, and the first turn that takes a breath as it starts. */
type Data = { readonly energy: number; readonly up: StepKey; readonly thins: number };
const dataOf = (es: EncSim): Data => roomOf(es).rule as unknown as Data;

/** You are on your way up. */
type Up = { readonly up: true };
const unseen = (es: EncSim): number => progressSteps(es.enc.progress).filter((x) => !x.filled || x.over === true).length;
/** What is not seen yet, as it counts to a test player: a deck below the trunk is worth its gold alone. */
const worthBelow = (es: EncSim): number => { const left = progressSteps(es.enc.progress).filter((x) => !x.filled || x.over === true); const deep = left.filter((x) => ["the_strongroom", "the_captains_cabin", "under_the_keel"].includes(x.key)).length; return LEFT_BELOW * (left.length - deep) + 5 * deep; };

/** What turn `turn` takes out of the tank as it starts. */
const takes = (es: EncSim, turn: number): number => Math.max(below(es) ? BELOW : 0, turn - dataOf(es).thins + 1);
/** Trial "air": below what the divers came for every turn takes so much of the tank. */
const BELOW = 3;
const below = (es: EncSim): boolean => trial("air") && progressSteps(es.enc.progress).some((x) => x.key === "what_the_divers_came_for" && x.filled);
/** Whether there is not that much left. Where cards are paid for in gold the tank is no purse of his: it lasts as long as a full one would. */
function runsOut(es: EncSim, turn: number): boolean {
  const n = takes(es, turn);
  return n > 0 && (paysGold(es.game) ? (n * (n + 1)) / 2 > dataOf(es).energy : n > es.enc.player.energy);
}

/** What a breath left is worth to a test player, in health: about what a card of that cost does. */
const A_BREATH = 2;
/** And each deck you came up without seeing: a card, or a relic. */
const LEFT_BELOW = 8;

/** What is left, and once a turn takes some of it, what the next one takes. */
function leftNow(es: EncSim): string {
  const { energy } = es.enc.player, next = es.enc.turn + 1;
  if (runsOut(es, next)) return "Last of the air: up next turn";
  if (paysGold(es.game)) return `$${energy} left for the dive`;
  return takes(es, next) > 0 ? `${energy} energy, next turn takes ${takes(es, next)}` : `${energy} energy left for the dive`;
}

export const tankRule: RoomRule<Up | null> = {
  id: "tank",
  keepsEnergy: () => true,
  holds: () => true,
  hears: { goes_up: { apply: (es) => keep(es, { up: true }), text: () => "you go up with what you have" } },
  hooks: {
    turnStart: (es, s) => {
      const { turn } = es.enc;
      if (s !== null) return closeNow(es);
      if (runsOut(es, turn)) {
        // Hauled up from above the first deck he has seen nothing, and nobody pays for that.
        if (!progressSteps(es.enc.progress).some((x) => x.key === dataOf(es).up && x.filled)) es.enc.unpaid = true;
        return closeNow(es);
      }
      if (!paysGold(es.game)) changeEnergy(es, -takes(es, turn));
      if (turn !== 1) return;
      // Where cards are paid for in gold there is only his own.
      if (!paysGold(es.game)) changeEnergy(es, dataOf(es).energy);
      es.enc.progress.optional = null;
    },
  },
  stepFilled: (es, _s, step) => {
    const def = caseDef(es.game.content, es.enc.caseId).optional;
    if (step === dataOf(es).up && def !== null) es.enc.progress.optional = { def, placed: 0, filled: false };
    if (unseen(es) === 0) keep(es, { up: true });
  },
  carries: true,
  value: (es, s) => (s !== null ? -worthBelow(es) : A_BREATH * es.enc.player.energy),
  // The breaths left, for the picture (his bubbles, and the glass that fogs).
  observe: (es, s) => ({ short: s !== null ? "Going up" : leftNow(es), sign: { n: es.enc.player.energy }, air: { n: es.enc.player.energy, of: dataOf(es).energy } }),
};
