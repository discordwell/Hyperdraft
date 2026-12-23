// Fingers Farrow has it all up his sleeve: a big first hand, every card for nothing, and three cards a turn after.

import type { Witness } from "./witness.ts";

const DRAWS = { first: 10, later: 3 } as const;

export const FINGERS_FARROW: Witness = {
  name: "Fingers Farrow",
  called: "Mr. Farrow",
  face: "bust/fingers_farrow",
  says: "He had it all up his sleeve.",
  last: "Nobody ever asks about the other sleeve.",
  exactly: "No card is played twice in a turn: one that comes back to your hand can still be spent. What you hold that draws more still draws more. Cards and relics that only give energy, count it or ask for more of it are out of the run.",
  deal: {
    name: "Fingers Farrow",
    face: "You draw ten cards as a case starts, and three a turn after that. They all cost nothing.",
    sets: {},
    leaves: [
      "breakthrough", "jack_of_all_trades", "payday", "squeeze", "bourbon", "rotgut", "last_call", "clear_your_head", "kickback", "bathtub_gin", "firewater", "rainy_day_fund", "spare_no_expense", "old_partner",
      "flashlight", "rap_sheet", "corkscrew", "pawn_ticket", "ashtray", "telephone_slug", "thermos", "gin_mill", "smoked_glasses", "retainer", "late_hours", "violin_case", "iron_liver",
    ],
    rules: { draws: DRAWS, playsFree: true },
  },
};
