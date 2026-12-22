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
  // LN120 (harness HT, asks T5-take-partial and T5-status-zero): a hit says what reached health, and a status at 0 is over.
  hits: "reached",
  statusEnds: "ends",
  // "Choose a starting card" (the maintainer's page, 2026-12-13) is a pair since each comes with a partner (2026-12-22).
  opening: "Choose a pair of starting cards",
  // A3 r1 (the integrator, 2026-12-12): the pack holds keepsakes, and the game's word for a relic is keepsake.
  relic: "keepsake",
  // LN227 (ask A1-foe-hit-words): a hit nothing stopped is said once ("Starving Wolf 1 takes 5.").
  hitOnce: true,
  // LN157 (ask T5-unless-held): the King's intent says what lands, then the part a held piece of the kit stops.
  heldParts: "stopped",
};
