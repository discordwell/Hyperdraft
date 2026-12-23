// Which of a card's words are set bold on its face.

import { BLINDED, CRACKS, RAVENOUS, RISE, UNDERMINED } from "../content/statuses.ts";

/**
 * The terms (wiki/terms.ts, by id) whose words are bold on a card's face: the rule words alone (as asked, 2026-12-23). Any
 * other term found there ("dig", "the next card", "to its right", "throw down") is set plain, and has its tip all the same.
 */
export const RULE_WORDS: ReadonlySet<string> = new Set(["guard", "wall", "cairn", "light", "level", "tool", "noise", "night-thing", RISE, RAVENOUS, CRACKS, UNDERMINED, BLINDED]);
