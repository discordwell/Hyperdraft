// The Judge's Private Bottle (fights.md 37): what one step asks is less by your Drunk as you stand, and he pours.

import type { EncSim, StepKey } from "@yard/core";
import { openSteps } from "@yard/core";
import { rewriteStep } from "../../progress.ts";
import { roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** The step, and what it asks of a sober man. */
type Data = { readonly step: StepKey; readonly asks: number };
const dataOf = (es: EncSim): Data => roomOf(es).rule as unknown as Data;

/** The step asks what your Drunk leaves of it, and fills if that much is there already. */
function askNow(es: EncSim): void {
  const { step, asks } = dataOf(es);
  const goal = openSteps(es.enc.progress).find((s) => s.key === step)?.def.goals.find((g) => g.goal === "symbols");
  if (goal === undefined || goal.goal !== "symbols") return;
  const more = Math.max(1, asks - es.enc.player.drunk) - goal.count;
  if (more !== 0) rewriteStep(es, { step: "key", key: step }, { grow: more }, null);
}

export const byTheDrunkRule: RoomRule = {
  id: "by_the_drunk",
  hooks: { turnStart: askNow, afterDraw: askNow, cardDone: askNow },
  tries: (es, _s, pool) => {
    askNow(es);
    return pool;
  },
};
