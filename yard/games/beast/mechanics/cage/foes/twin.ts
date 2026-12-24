// The Same Thing (2026-12-22): one thing in two doorways, so a door has to shut on both of them at once.

import type { Foe } from "./foe.ts";
import { IS_OUT, WORN_OUT } from "./words.ts";

export const twin: Foe = {
  says: () => "Shut only one of them in and it steps back out of the other doorway.",
  more: [
    "With both in the cage as the door shuts, both stay in.",
    "A door you hold doesn't stop it. A Hundred Days does, and with one of them shut in, the other stays in like anything else.",
    IS_OUT,
    WORN_OUT,
    "The door uses up the bars even if nobody stays in.",
  ],
  slips: (x) => (x.kit.loose().some((th) => x.s.foes?.[th.uid]?.ask === x.me.ask) ? "stepsOut" : null),
};
