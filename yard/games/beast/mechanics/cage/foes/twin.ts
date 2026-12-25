// SCP-303 (2026-12-22, 2026-12-25): it stands in two doorways at once, so a door that shuts on it alone has another one open. There
// were two of it in a room until a run was to meet it once, and both had to be behind one door; now somebody else has to be in
// there with it, which asks the same of him.

import type { Foe } from "./foe.ts";
import { IS_OUT, WORN_OUT } from "./words.ts";

export const twin: Foe = {
  says: () => "Shut it in by itself and it steps back out of the other doorway, unless nobody else is loose.",
  more: [
    "With anybody else in the cage as the door shuts, both stay in.",
    "A door you hold doesn't stop it, but A Hundred Days does.",
    IS_OUT,
    WORN_OUT,
    "The door uses up the bars even if nobody stays in.",
  ],
  slips: (x) => (x.s.inCage.length === 1 && x.kit.loose().length > 0 ? "stepsOut" : null),
};
