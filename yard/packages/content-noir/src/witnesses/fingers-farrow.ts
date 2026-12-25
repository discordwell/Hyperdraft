// Fingers Farrow has it all up his sleeve: a big first hand, every card for nothing, and three cards a turn after.

import { WITNESS_NAMES } from "./names.ts";
import type { Witness } from "./witness.ts";

const DRAWS = { first: 10, later: 3 } as const;

export const FINGERS_FARROW: Witness = {
  name: WITNESS_NAMES["fingers-farrow"],
  called: "Mr. Farrow",
  face: "bust/fingers_farrow",
  first: `Your cards cost nothing, and after these ${DRAWS.first} you draw only ${DRAWS.later} a turn.`,
  exactly: "No card is played twice in a turn: one that comes back to your hand can still be spent. What you hold that draws more still draws more. Cards and relics that only give energy, count it or ask for more of it are out of the run.",
  deal: {
    name: WITNESS_NAMES["fingers-farrow"],
    face: "You draw ten cards as a case starts, and three a turn after that. They cost nothing, and none is played twice in a turn.",
    sets: {},
    leaves: [
      "breakthrough", "jack_of_all_trades", "payday", "squeeze", "bourbon", "rotgut", "clear_your_head", "kickback", "bathtub_gin", "firewater", "rainy_day_fund", "switcheroo", "old_partner",
      "flashlight", "rap_sheet", "corkscrew", "pawn_ticket", "ashtray", "telephone_slug", "thermos", "gin_mill", "smoked_glasses", "retainer", "late_hours", "violin_case", "old_badge", "iron_liver",
    ],
    rules: { draws: DRAWS, playsFree: true },
  },
};
