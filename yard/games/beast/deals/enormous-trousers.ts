// Written from beast-deals 1 and its critic's reading (2026-12-22). The rule, what a turn draws and what stays played
// between fights, is mechanics/cage/deals.ts.

import type { DealFile } from "../../../packages/core/src/index.ts";
import { trophyId } from "../content/keys.ts";
import { kindId } from "../mechanics/cage/cards.ts";

/** Cards a turn: the number to turn. Too strong, 4; too weak, 6; the face says it. */
const PLAYS = 5;

export const ENORMOUS_TROUSERS: DealFile = {
  name: "Enormous Trousers",
  face: "Your whole deck is your hand, and you can play five cards a turn. What you play comes back only when the rest is gone, even if that is in the next fight.",
  sets: {
    "economy.playsPerTurn.limit": PLAYS,
    "economy.playsPerTurn.shownFrom": 0,
    // What only draws, or counts what is drawn, finds nothing here; Wait For It would be free every turn.
    "economy.notOffered": [
      ...(["read_rules", "previously_on", "head_count", "check_locks", "give_away", "sneak_peek", "night_shift", "cardboard_box", "encore", "triple_dog", "wait_for_it"] as const).map(kindId),
      ...(["clipboard", "prize_wheel", "popper", "commentary", "teleprompter", "turnstile", "sticky_note", "must_go", "prize_budget"] as const).map(trophyId),
    ],
  },
};
