// Written from beast-critic's tenth, the one that took Follow That Moth's place (2026-12-22). The rule, one card held at
// a time and what Buffering does as it comes up, is mechanics/cage/deals.ts.

import type { DealFile } from "../../../packages/core/src/index.ts";
import { PREFIX, trophyId } from "../content/keys.ts";
import { kindId } from "../mechanics/cage/cards.ts";
import { CRISP } from "../mechanics/cage/tuning.ts";
import { numberWord } from "../mechanics/cage/words.ts";

export const ONE_MORE_CRISP: DealFile = {
  name: "One More Crisp",
  face: "You hold one card. Play it and the next comes up, for as long as you dare. If Buffering comes up, your turn is over and the cage bursts.",
  sets: { [`cards.${PREFIX}buffering.says`]: `When this comes up your turn is over, and the cage bursts whatever your bars. It is never one of the first ${numberWord(CRISP.safe)} cards of a turn.` },
  // What is worth its draw alone, keeps a card for later or asks for the others in his hand: the next card comes up
  // anyway, a card draws nothing past it, and there are no others. Got Your Nose! and Trick or Treat are better upgraded by their draw alone,
  // Hold It In has no other card to save up from, a card he picks from a page would be a second one in his hand, and a hand
  // the next card always fills is never empty for Nothing Up My Sleeve.
  leaves: [
    ...(["read_rules", "previously_on", "head_count", "give_away", "sneak_peek", "night_shift", "cardboard_box", "encore", "triple_dog", "nothing_up", "wait_for_it", "trick_or_treat", "going_live", "jumble_sale", "megaphone", "clear_shelves", "warehouse", "got_your_nose", "hold_it_in", "just_a_rehearsal", "big_reveal", "bury_tape", "free_samples"] as const).map(kindId),
    ...(["clipboard", "prize_wheel", "popper", "commentary", "teleprompter", "turnstile", "sticky_note", "sticky_fingers", "top_hat"] as const).map(trophyId),
  ],
};
