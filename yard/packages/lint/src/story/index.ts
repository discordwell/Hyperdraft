// The fifteen story checks of DESIGN 6.2, as data checks over a `Story` (BUILD.md D2).
//
// Five are gates for any story, of the kinds in DESIGN 1.5 (the content is whole, and the game says nothing false):
// rules 1, 2, 9, 10's words and 12's facts. Ten are defaults of this story's method: a bible takes each or drops it with
// a reason (`Story.method`), and its check is advisory. `kind` holds the difference here; the harness registers the
// any-story checks as gates and the method checks as advisory (harness/checks/story/), and a test holds the two lists
// equal (harness/checks/story/test/story.test.ts).

import { castWants } from "./cast.ts";
import { collectible } from "./collectible.ts";
import { datesAgree } from "./dates.ts";
import { hookObject } from "./hook.ts";
import { optionalStepPays } from "./optional.ts";
import { oneFaceOnePerson } from "./pictures.ts";
import { pieces } from "./pieces.ts";
import type { StoryRule } from "./rule.ts";
import { seams } from "./seams.ts";
import { bossReasonFelt, spineMust, turnOnSpine, villainGraph } from "./spine.ts";
import { turnTeased } from "./tease.ts";
import { noTextSaysNoEffect, refrains } from "./words.ts";

export const RULES: readonly StoryRule[] = [
  pieces,
  spineMust,
  oneFaceOnePerson,
  noTextSaysNoEffect,
  datesAgree,
  turnOnSpine,
  bossReasonFelt,
  villainGraph,
  castWants,
  collectible,
  turnTeased,
  seams,
  optionalStepPays,
  hookObject,
  refrains,
];

export const ruleById = (id: string): StoryRule => {
  const r = RULES.find((x) => x.id === id);
  if (r === undefined) throw new Error(`no story rule '${id}'`);
  return r;
};

export type { Finding, Reading, StoryRule } from "./rule.ts";
export type * from "./types.ts";
export { ALL_PARTS, METHOD, fromBible, isSpine } from "./types.ts";
export { dealRun, everyRun, linesOf, sampleRuns } from "./runs.ts";
export { introductions } from "./pieces.ts";
export { looksOf, norm } from "./pictures.ts";
export { viewOfGame } from "./content.ts";
export type { ContentExtras } from "./content.ts";
