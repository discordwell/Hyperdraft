// SCP-1048, the bear that builds bears (2026-12-23): its bears are tied to it, so the whole family goes in at one door, or
// the little ones first. Before, a hand that could shut it in alone never had to look at them. Only where it comes in by the
// door of a room of the Yard on Hard: its own room is Act 1's, which stays as it is.

import type { Foe } from "./foe.ts";
import { IS_OUT, WORN_OUT } from "./words.ts";

export const scp1048: Foe = {
  says: () => "No door holds it while a bear of its is loose: the bear lets it out again.",
  onlySlips: true,
  more: [
    "It does this in the Yard on Hard, and nowhere else.",
    "With no Little Bear loose, a door shuts on it like anything else.",
    "A door you hold doesn't stop it, but A Hundred Days does.",
    IS_OUT,
    WORN_OUT,
    "Whatever else is in there is shut in, and the door uses up the bars.",
  ],
  slips: (x) => (x.kit.loose().some((th) => x.s.foes?.[th.uid]?.ask === "bear") ? "letOut" : null),
};
