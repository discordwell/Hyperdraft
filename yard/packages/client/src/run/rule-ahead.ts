// What a room asks of how you play your cards, said before you are in it (mechanics `Says.ahead`): on the card of the lead
// that goes there, and wherever the map names a day's own case.

import type { CaseId, Content, Difficulty } from "@yard/core";
import type { CaseRules } from "@yard/mechanics";
import { roomAt } from "@yard/mechanics";

type Says = NonNullable<CaseRules["says"]>;

/** The rule of the case on this difficulty, where it is one to choose a road by; null for any other. */
export function ruleAhead(content: Content, id: CaseId, difficulty: Difficulty): Says | null {
  const says = roomAt(content, id, difficulty).says;
  return says?.ahead === true ? says : null;
}

/** The same in a sentence after another, or nothing. */
export function aheadSentence(content: Content, id: CaseId | null, difficulty: Difficulty | undefined): string {
  const says = id === null || difficulty === undefined ? null : ruleAhead(content, id, difficulty);
  return says === null ? "" : ` There ${says.short.charAt(0).toLowerCase()}${says.short.slice(1)}.`;
}
