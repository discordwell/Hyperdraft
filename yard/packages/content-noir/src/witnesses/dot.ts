// Dot Pruitt has nobody hurt: the people Augie beats get up, and only the steps of a case close it.

import { WITNESS_NAMES } from "./names.ts";
import type { Witness } from "./witness.ts";

const UP = { after: 2, healthBps: 5000 } as const;
const STEPS = 15000;
const SPEND = 10;

export const DOT: Witness = {
  name: WITNESS_NAMES.dot,
  called: "Miss Pruitt",
  face: "bust/dot",
  first: `Anybody you beat gets up again: only the steps close a case, and you can spend ${SPEND} cards a turn on them.`,
  exactly: `Whoever you beat lies still for your next ${UP.after} turns, then stands with ${UP.healthBps / 100}% of their health. A step that asks for two or more asks for ${STEPS / 100 - 100}% more. You can spend up to ${SPEND} cards a turn, and cards and relics that would only raise that are out of the run. A case with no steps closes as it always did.`,
  deal: {
    name: WITNESS_NAMES.dot,
    face: `Anybody you beat gets up again. Only the steps close a case. They're longer, and you can spend ${SPEND} cards a turn on them.`,
    sets: { "tuning.spendLimit": SPEND },
    // A hand holds ten, so more than ten to spend is nothing, and for these it was all they gave.
    leaves: ["big_score", "chaser", "typewriter", "skeleton_key", "loaded_dice", "desk_sergeants_ledger", "blank_check"],
    rules: { everybodyGetsUp: UP, stepsAsk: STEPS },
  },
};
