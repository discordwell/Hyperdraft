// Written from beast-deals 1 and its critic's reading (2026-12-22). The rule, what a turn draws and when what is played
// comes back, is mechanics/cage/deals.ts.

import type { DealFile } from "../../../packages/core/src/index.ts";
import { trophyId } from "../content/keys.ts";
import { kindId } from "../mechanics/cage/cards.ts";

/**
 * Cards a turn: the number to turn, and the face says it. 5 at first: 10 of the careful player's 12 Hard runs ended in Act 1,
 * against 4 with no deal and 5 at 6 (2026-12-22). Too strong, 5.
 */
export const PLAYS = 6;

export const ENORMOUS_TROUSERS: DealFile = {
  name: "Enormous Trousers",
  // As asked, 2026-12-24: it ends here, and every fight starts with the whole deck. While what he played stayed played in the
  // next fight, a fight already won was best held open until his hand was played out.
  face: "Your whole deck is your hand, and you can play six cards a turn. What you play comes back only when the rest is gone.",
  sets: {
    "economy.playsPerTurn.limit": PLAYS,
    "economy.playsPerTurn.shownFrom": 0,
  },
  // What only draws, or counts what is drawn, finds nothing here; Wait For It would be free every turn, and what Just a
  // Rehearsal took back could not be played again. The Big Reveal has no draw pile to look through, and the six before
  // it but Just a Rehearsal are better upgraded by what they draw alone. Six cards a turn empty no such hand for Nothing
  // Up My Sleeve.
  leaves: [
    ...(["read_rules", "previously_on", "head_count", "give_away", "sneak_peek", "night_shift", "cardboard_box", "encore", "triple_dog", "nothing_up", "wait_for_it", "trick_or_treat", "going_live", "jumble_sale", "megaphone", "just_a_rehearsal", "got_your_nose", "big_reveal"] as const).map(kindId),
    ...(["clipboard", "prize_wheel", "popper", "commentary", "teleprompter", "turnstile", "sticky_note", "sticky_fingers", "top_hat"] as const).map(trophyId),
  ],
};
