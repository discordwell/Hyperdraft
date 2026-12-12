// The chassis's sentences in delve's words (core `Words`), apart from the pack so the words unit of A1 owns them
// (LN34, LN38, LN40, LN120, LN122: hesitates, health, foeNumbers, notesOnIntent, storyStarts, hits, statusEnds, opening).

import type { Words } from "../../../packages/core/src/index.ts";

/** The chassis's sentences in delve's words: every fight is won by clearing the room, so "fighting through" says nothing. */
// A hit meets Guard first, then the walls (fork walls, T5 r1): the walls' share is told after Guard. Guard is the one
// word for Block on every screen of this game (T5 r3, LN32 (3)), and Incoming's second number is what passes both.
export const words: Partial<Words> = {
  hero: "Wren", fightPassed: "Fight won", eliteLead: "elite", takenAfterBlock: "taken by your walls",
  block: "Guard", incomingAfter: "after your Guard and walls",
  junkRefused: "Rubble is never laid",
  // LN38 (harness HG): a foe that loses its next move is said so, as the course's own words say it, never "Hesitate".
  hesitates: "loses its next move",
  // LN40 (harness HH): the cards and the noise say "health" ("a Starving Wolf (20 health)"), so the screens do too.
  health: "health",
  // LN40: a lone foe is named without a number ("The Great Tor", not "The Great Tor 1"); two wolves keep theirs.
  foeNumbers: "twins",
  // LN40: a foe's intent names Rise or Ravenous before either stands on anyone, so its note is printed from the intent.
  notesOnIntent: true,
  // LN40: the story between fights first speaks halfway down the first act's map, as the run comes to its middle row
  // (map.ts SCENES, `a1.mid`): the act's call is the intro's last picture, so no row above it has a scene.
  storyStarts: "halfway through the first act",
  // LN120 (harness HT, asks T5-take-partial and T5-status-zero): a hit says what reached health, and a status at 0 is over.
  hits: "reached",
  statusEnds: "ends",
  // LN122 (harness HT, ask T5-first-morning): the run's own first choice, after the intro's last screen (the king's
  // things coming down the hill toward your door) and before the first night's fight at that door.
  opening: "Take one before they reach your door:",
  // A3 r1 (the integrator, 2026-12-12): the pack holds keepsakes, and the game's word for a relic is keepsake.
  relic: "keepsake",
};
