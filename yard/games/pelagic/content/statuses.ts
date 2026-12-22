// The marks a foe carries where all can see them. Core holds each as a status only to carry its number: what Stung and
// Dazzled do is the fall's (mechanics/fall/verbs/mark.ts, round.ts), and core's own rule for them changes no hit, since
// the pack holds `takesMore` at no change (content/index.ts `exposedBps`). Grown is core's bonus to a foe's strikes, so a
// strike shows the number that lands. The fall takes each off itself, so none ticks.

import type { StatusDef, StatusTable } from "../../../packages/core/src/index.ts";
import { STATUS } from "./keys.ts";

const mark = (id: string, name: string, note: string): StatusDef => ({ id, behaviour: "takesMore", ticks: "never", name, note });

export const STATUSES: StatusTable = [
  { id: STATUS.grown, behaviour: "hitBonus", ticks: "never", name: "Grown", note: "It has eaten, or Grown by itself: a kin is that much bigger, and each strike of the hunter's hits for that much more, until the fight ends." },
  mark(STATUS.stung, "Stung", "It takes this much as the hunt's turn starts, and then this falls by 1."),
  mark(STATUS.dazzled, "Dazzled", "A kin does nothing and blocks nothing this round. The hunter's next strike is halved, once for each Dazzle."),
];
