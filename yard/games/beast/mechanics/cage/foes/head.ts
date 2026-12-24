// Dr. Gears (2026-12-22): he takes one point at a time. No room deals him since 2026-12-24 (SCP-9404 has his rule); he is here for the
// runs saved with him in them.

import type { Foe } from "./foe.ts";
import { notTwoAimed } from "./hider.ts";

export const NOT_TWICE = "Dr. Gears takes one thing at a time: play a card you don't aim first";

export const head: Foe = {
  says: () => "One thing at a time: while he's loose, you can't aim two cards in a row.",
  more: [
    "After a card you aim, play one you don't, and then you can aim again.",
    "Your turn's first card can be either.",
    "Once he's in the cage you can aim any card.",
  ],
  ...notTwoAimed(NOT_TWICE),
};
