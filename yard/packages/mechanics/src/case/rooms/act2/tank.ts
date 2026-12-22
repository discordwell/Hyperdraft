// Air (fights.md 47): one store of energy for the whole dive. Nothing refills it but what gives you energy anywhere, and
// from the first deck down you may come up as any turn ends.

import type { EncSim, StepKey } from "@yard/core";
import { caseDef, changeEnergy, progressSteps } from "@yard/core";
import { roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** What the tank holds, and the step that must be done before the way up is open. */
type Data = { readonly energy: number; readonly up: StepKey };
const dataOf = (es: EncSim): Data => roomOf(es).rule as unknown as Data;

/** What a breath left is worth to a test player, in health: about what a card of that cost does. */
const A_BREATH = 2;
/** And each deck you came up without seeing: a card, or a relic. */
const LEFT_BELOW = 8;

export const tankRule: RoomRule = {
  id: "tank",
  keepsEnergy: () => true,
  hooks: {
    turnStart: (es) => {
      if (es.enc.turn !== 1) return;
      changeEnergy(es, dataOf(es).energy);
      es.enc.progress.optional = null;
    },
  },
  stepFilled: (es, _s, step) => {
    const def = caseDef(es.game.content, es.enc.caseId).optional;
    if (step === dataOf(es).up && def !== null) es.enc.progress.optional = { def, placed: 0, filled: false };
  },
  value: (es) => (es.enc.outcome === "victory" ? -LEFT_BELOW * progressSteps(es.enc.progress).filter((x) => !x.filled).length : A_BREATH * es.enc.player.energy),
  observe: (es) => ({ short: `${es.enc.player.energy} energy for the rest of the dive` }),
};
