// The Thing in the Old Wing (2026-12-22): it asks for the bars a turn ahead of the scare.
//
// `own.old`: the bars that stood as his turn began, those the turn's start put up among them.

import type { Foe } from "./foe.ts";

export const oldWing: Foe = {
  says: () => "It's older than the Site, and only bars that stood before this turn hold it.",
  more: [
    "With it in the cage, the bars you put up this turn don't count at the door, and next turn they do.",
    "Bars that go up as your turn starts count at once. If fewer stand now than did then, those are what counts.",
    "You can hold a door that's short of old bars. The cell takes all the bars, old and new.",
  ],
  starts: (x) => {
    x.me.own = { old: x.s.bars };
  },
  counts: (x) => x.me.own?.["old"] ?? x.s.bars,
};
