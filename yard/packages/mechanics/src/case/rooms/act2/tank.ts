// Air (fights.md 47): one store of energy for the whole dive. Nothing refills it but what gives you energy anywhere, and
// from the first deck down you may start up as any turn ends. You are at the top as the next one starts, so whoever is down
// there has one more go at you, with the trunk in your arms or without.

import type { EncSim, StepKey } from "@yard/core";
import { caseDef, changeEnergy, paysGold, progressSteps } from "@yard/core";
import { closeNow } from "../../steps.ts";
import { keep, roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** What the tank holds, and the step that must be done before the way up is open. */
type Data = { readonly energy: number; readonly up: StepKey };
const dataOf = (es: EncSim): Data => roomOf(es).rule as unknown as Data;

/** You are on your way up. */
type Up = { readonly up: true };
const unseen = (es: EncSim): number => progressSteps(es.enc.progress).filter((x) => !x.filled || x.over === true).length;

/** What a breath left is worth to a test player, in health: about what a card of that cost does. */
const A_BREATH = 2;
/** And each deck you came up without seeing: a card, or a relic. */
const LEFT_BELOW = 8;

export const tankRule: RoomRule<Up | null> = {
  id: "tank",
  keepsEnergy: () => true,
  holds: () => true,
  hears: { goes_up: { apply: (es) => keep(es, { up: true }), text: () => "you go up with what you have" } },
  hooks: {
    turnStart: (es, s) => {
      if (s !== null) closeNow(es);
      if (es.enc.turn !== 1) return;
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
  observe: (es, s) => ({ short: s !== null ? "Going up" : `${es.enc.player.energy} ${paysGold(es.game) ? "gold" : "energy"} for the rest of the dive`, air: { n: es.enc.player.energy, of: dataOf(es).energy } }),
};
