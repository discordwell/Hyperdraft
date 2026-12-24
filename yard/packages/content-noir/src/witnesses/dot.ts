// Dot Pruitt has nobody hurt: the people Augie beats get up, and only the steps of a case close it.

import type { Witness } from "./witness.ts";

const UP = { after: 2, healthBps: 5000 } as const;
const STEPS = 15000;
// TRIAL think:hers: HERS=over:4 gives her a spend limit of 4 that the whole hand may go past, at a price (mechanics hers-try.ts).
const OVER = /(?:^|,)over:(\d+)/.exec((globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env["HERS"] ?? "")?.[1];
const SPEND = OVER === undefined ? 10 : Number(OVER);

export const DOT: Witness = {
  name: "Dot Pruitt",
  called: "Miss Pruitt",
  face: "bust/dot",
  exactly: `Whoever you beat lies still for your next ${UP.after} turns, then stands with ${UP.healthBps / 100}% of their health. A step that asks for two or more asks for ${STEPS / 100 - 100}% more. You can spend up to ${SPEND} cards a turn. A case with no steps closes as it always did.`,
  deal: {
    name: "Dot Pruitt",
    face: "Anybody you beat gets up again. Only the steps close a case. They're longer, and you can spend your whole hand on them.",
    sets: { "tuning.spendLimit": SPEND },
    rules: { everybodyGetsUp: UP, stepsAsk: STEPS },
  },
};
