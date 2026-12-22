// The marks a foe carries where all can see them. Core holds each as a status only to carry its number: what Stung and
// Dazzled do is the fall's (mechanics/fall/verbs/mark.ts, round.ts), and core's own rule for them changes no hit, since
// the pack holds `takesMore` at no change (content/index.ts `exposedBps`). Grown is core's bonus to a foe's strikes, so a
// strike shows the number that lands. The fall takes each off itself, so none ticks.

import type { StatusDef, StatusTable } from "../../../packages/core/src/index.ts";
import { STATUS } from "./keys.ts";

/** What each mark does, said in one place: a foe's hover, the text game and the word's page (content/terms.ts) all read it here. */
export const MARK_SAID = {
  grown: "It is this much bigger than it was, a kin in its body and the hunter in each of its strikes, until the fight ends.",
  stung: "It takes N as its own side's turn starts, and then N falls by 1.",
  dazzled: "A kin does nothing and blocks nothing this round. The hunter's next strike is halved, and the one after it too if you Dazzle it twice.",
} as const;

const mark = (id: string, name: string, note: string): StatusDef => ({ id, behaviour: "takesMore", ticks: "never", name, note });

export const STATUSES: StatusTable = [
  { id: STATUS.grown, behaviour: "hitBonus", ticks: "never", name: "Grown", note: MARK_SAID.grown },
  mark(STATUS.stung, "Stung", MARK_SAID.stung),
  mark(STATUS.dazzled, "Dazzled", MARK_SAID.dazzled),
];
