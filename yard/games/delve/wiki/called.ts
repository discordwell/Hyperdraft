// When the moves come that only a fight itself has a foe make, as what opens the sentence of the foe's page that names
// them (packages/wiki/src/behaviour.ts `Called`), by the move's id in core. 2026-12-22, as asked: "say in each case who
// calls whom and when, as the fight does it", since nine foes' pages said "When the fight calls for it" and never when.
// A move a foe's rule puts in once her Work is done says it beside that rule (mechanics/course/foes/foe.ts `puts`), where
// the wiki's check plays it. These are the rest.

import type { Called } from "../../../packages/wiki/src/behaviour.ts";

/** The last move of a foe's old order, kept so that a fight saved on it goes on. No new fight makes it. */
const OLD_SAVE = "In an older saved fight, instead: ";

export const CALLED: Readonly<Record<string, string>> = {
  // mechanics/course/foes/household.ts: he shows it on every turn his pick lies on the course.
  household_4: "While his pick lies on your blocks, instead: ",
  // mechanics/course/foes/gnawer.ts `moveFor`. It has no `puts`: the wiki's check takes the second of the two for a fault.
  gnawer_2: "If something of yours stands on the blocks as your Work ends, instead: ",
  gnawer_3: "Once the dark has drawn in, until a foe is nearer to falling, both: ",
  // mechanics/course/foes/badger.ts `moveFor`.
  badger_2: OLD_SAVE,
  badger_3: "While he is asleep, instead: ",
  badger_4: "In the turn your Work wakes him, instead: ",
  // mechanics/course/foes/toad.ts `moveFor`.
  toad_4: "While its gas lies over two blocks or more as your turn starts, instead: ",
  delver_3: OLD_SAVE,
  shell_1: OLD_SAVE,
  foreman_1: OLD_SAVE,
  stowe_4: OLD_SAVE,
};

export const called: Called = (_enemy, move) => CALLED[move];
