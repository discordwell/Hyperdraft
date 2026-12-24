// Stop the Presses (fights.md 6): the paper prints what you did as your turn ends, and the League reads it. Hit anybody,
// and one more of them comes in to see; hit nobody, or with nobody left to send, and they set more type: the step that is
// open asks 1 more. The foreman stops it, once he is asked.

import type { EncSim, StepKey } from "@yard/core";
import { callWave, emitMech, openSteps, progressSteps } from "@yard/core";
import { rewriteStep } from "../../progress.ts";
import { keep, roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** Whose step it is that stops the paper, and the two things it prints. */
type Data = { readonly foreman: StepKey; readonly loud: string; readonly quiet: string };
const dataOf = (es: EncSim): Data => roomOf(es).rule as unknown as Data;

const ours = (es: EncSim): boolean => progressSteps(es.enc.progress).some((x) => x.key === dataOf(es).foreman && x.filled);
/** The step they set more type on: the first open one that is not the foreman's. */
const theirs = (es: EncSim): StepKey | undefined => openSteps(es.enc.progress).find((x) => !x.filled && x.key !== dataOf(es).foreman)?.key;
const more = (es: EncSim): boolean => es.enc.waves.some((w) => w.came === 0);

/** Whether a hit of yours has met anybody this turn. */
type Seen = { readonly hit: boolean };
const brings = (es: EncSim, s: Seen | null): boolean => s?.hit === true && more(es);

export const headlineRule: RoomRule<Seen | null> = {
  id: "headline",
  hooks: {
    turnStart: (es) => keep(es, { hit: false }),
    turnEnd: (es, s) => {
      if (ours(es)) return;
      const { loud, quiet } = dataOf(es);
      if (brings(es, s)) {
        emitMech(es, "case", "headline", 1, () => `The paper says ${loud}. A man who read it comes in.`);
        callWave(es);
        return;
      }
      const step = theirs(es);
      if (step === undefined) return;
      emitMech(es, "case", "headline", 1, () => `The paper says ${quiet}. They set another line of it.`);
      rewriteStep(es, { step: "key", key: step }, { grow: 1 }, null);
    },
  },
  foes: { struck: (es, s) => { if (s?.hit !== true) keep(es, { hit: true }); } },
  observe: (es, s) => {
    const { loud, quiet } = dataOf(es);
    return ours(es) ? { short: "The foreman stopped the paper", sign: { off: true } } : brings(es, s) ? { short: `${loud}: 1 more man`, sign: { pic: "arrive", n: "+1" } } : { short: `${quiet}: asks 1 more`, sign: { n: "+1" } };
  },
};
