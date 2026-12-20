// The words a player reads, read cold, as a gate (B5.21, the owner 2026-12-09: "my guy these words are absolutely
// insane"; docs/yard/harness/WORDS.md). Every line of the sample (words-stage.ts `sampleOf`) must be passed by two
// trusted readers who saw only what a player had seen before it. It gates at the integration, the one stage that holds
// the finished game at one head: its pages and its telling. The slice, the acts and the words stage read the same
// answers through `words.cold-read-list`, which lists and blocks nothing.

import type { Check } from "../types.ts";
import { wordsVerdict } from "./verdict.ts";

const check: Check = {
  id: "words.cold-read",
  rows: ["B5.21-words", "B5.22-period-talk"],
  level: "reader",
  cls: "gate",
  holds: { stage: false, why: "a reader's reading of the words" },
  stages: ["F6"],
  plants: ["words.cold-read-owner-line", "words.cold-read-period-button", "words.cold-read-unread"],
  reads: ["facts"],
  least: () => 1,
  run: (game, ctx) => wordsVerdict(check.id, game, ctx, true),
};

export default check;
