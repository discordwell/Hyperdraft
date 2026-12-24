// The Undertaker (fights.md 55): on Hard the first thing he nails up is your best card. The box gives it back.

import { dearestFirst, takeCard } from "@yard/core";
import type { RoomRule } from "../rule.ts";
import { worth } from "./wake.ts";

export const boxedRule: RoomRule = {
  id: "boxed",
  hears: {
    boxed: {
      apply: (es, _s, _n, by) => {
        const { hand, window, unseen, discard } = es.enc.piles;
        const cards = [...hand.map((h) => h.uid), ...window, ...unseen, ...discard].sort((a, b) => a - b);
        const card = dearestFirst(es, cards).sort((a, b) => worth(es, b) - worth(es, a))[0];
        if (card !== undefined && by !== null) takeCard(es, card, by);
      },
      text: () => "your best card goes in the box",
    },
  },
};
