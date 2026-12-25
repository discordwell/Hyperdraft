// The Women at the Gate on Hard: you stand in the line with them, and the car leans on it as each of your turns ends. It
// hits you for every card you are still holding, for that is a hand you have not got for the line. Stop the car, and it is over.

import type { EncSim, StepKey } from "@yard/core";
import { dealHit, defOf, progressSteps } from "@yard/core";
import { roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** What the car hits you for with each card you keep, and the step that stops it. */
type Data = { readonly each: number; readonly until: StepKey };
const dataOf = (es: EncSim): Data => roomOf(es).rule as unknown as Data;
const rolls = (es: EncSim): boolean => progressSteps(es.enc.progress).some((x) => x.key === dataOf(es).until && !x.filled);

/** What it hits you for if the turn ends with this hand. Junk is nothing you chose to hold on to. */
const leans = (es: EncSim): number => (rolls(es) ? dataOf(es).each * es.enc.piles.hand.filter((h) => defOf(es.game, es.run, h.uid).type !== "junk").length : 0);

export const handsFullRule: RoomRule = {
  id: "hands_full",
  hooks: {
    turnEnd: (es) => {
      const n = leans(es);
      if (n > 0) dealHit(es, { src: "case" }, null, { unit: "player" }, n, true);
    },
  },
  observe: (es) => (rolls(es) ? { sign: { n: leans(es) } } : { short: "The car stands still", sign: { off: true } }),
};
