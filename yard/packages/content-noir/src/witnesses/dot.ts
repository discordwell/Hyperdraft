// Dot Pruitt has nobody hurt: the people Augie beats get up, and only the steps of a case close it.

import { WITNESS_NAMES } from "./names.ts";
import type { Witness } from "./witness.ts";

const UP = { after: 2, healthBps: 5000 } as const;
const STEPS = 12500;
const SPEND = 6;

export const DOT: Witness = {
  name: WITNESS_NAMES.dot,
  called: "Miss Pruitt",
  face: "bust/dot",
  first: `Anybody you beat gets up again: only the steps close a case. Spend more than ${SPEND} cards in a turn, and for each one more somebody goes first.`,
  // 2026-12-24, room-turns.md 9: these words and the next.
  exactly: `Whoever you beat lies still for your next ${UP.after} turns, then stands with ${UP.healthBps / 100}% of their health. A step that asks for two or more asks for ${STEPS / 100 - 100}% more. Your spend limit is ${SPEND}, and you can go past it: for each card more, the first of them who hasn't moved makes his move before your cards land, on turn 1 the one he shows for the next, and he has no other that turn. With nobody left to move it costs nothing. A case with no steps closes as it always did.`,
  deal: {
    name: WITNESS_NAMES.dot,
    face: `Anybody you beat gets up again. Only the steps close a case. Spend more than ${SPEND} cards in a turn, and for each one more somebody goes first.`,
    sets: { "tuning.spendLimit": SPEND },
    rules: { everybodyGetsUp: UP, stepsAsk: STEPS, oneGoesFirst: true },
  },
};
