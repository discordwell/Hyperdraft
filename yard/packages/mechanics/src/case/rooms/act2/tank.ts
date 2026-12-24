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

/** What turn `turn` takes out of the tank as it starts. */
const takes = (es: EncSim, turn: number): number => Math.max(0, turn - dataOf(es).thins + 1);
/** Whether there is not that much left. Where cards are paid for in gold the tank is no purse of his: it lasts as long as a full one would. */
function runsOut(es: EncSim, turn: number): boolean {
  const n = takes(es, turn);
  if (trial("air") && turn > 1 && es.enc.player.energy <= 0) return true;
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
    // Trial "air": a card laid down takes a breath too. With nothing left in the tank he is hauled up with what he has.
    turnEnd: (es) => { if (trial("air")) changeEnergy(es, -Math.min(es.enc.player.energy, (es as { laid?: number }).laid ?? 0)); },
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
  value: (es, s) => (s !== null ? -LEFT_BELOW * unseen(es) : A_BREATH * es.enc.player.energy),
  // The breaths left, for the picture (his bubbles, and the glass that fogs).
  observe: (es, s) => ({ short: s !== null ? "Going up" : leftNow(es), sign: { n: es.enc.player.energy }, air: { n: es.enc.player.energy, of: dataOf(es).energy } }),
};
