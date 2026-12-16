// The words a player reads, read cold, as a list (B5.21; docs/yard/harness/WORDS.md): the lines the trusted readers do
// not pass, those with no verdict yet, those they would cut and the owner's kept, at every stage that puts words on a
// screen or writes them before the integration gates them (`words.cold-read`). Advisory: its entries are the list the
// stage's fixer works from and the stop page counts; it blocks nothing.

import type { Check } from "../types.ts";
import { wordsVerdict } from "./verdict.ts";

const check: Check = {
  id: "words.cold-read-list",
  rows: ["B5.21-words", "B5.22-period-talk"],
  level: "reader",
  cls: "advisory",
  holds: { stage: false, why: "a list for readers" },
  stages: ["T7", "A4", "G4", "J1", "F1", "F5"],
  plants: ["words.cold-read-owner-line", "words.cold-read-period-button"],
  reads: ["facts"],
  least: () => 1,
  run: (game, ctx) => wordsVerdict(check.id, game, ctx, false),
};

export default check;
