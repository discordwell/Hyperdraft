// The Toll-taker (2026-12-22): as each Work ends he takes the best card left in Wren's hand, and keeps all he took until
// he falls. He is the one foe who asks about the cards she does not lay.

import { rowPort } from "../ops/row.ts";
import type { Foe } from "./foe.ts";
import { giveBack, holdCard } from "./holds.ts";

export const toll: Foe = {
  says: () => "Each turn he takes the best card you left in your hand. Fell him, and they are yours again.",
  brief: () => "Each turn he takes the best card you left in your hand; fell him, and they are yours again.",
  more: [
    "The best card is the one of the highest level, and of two alike the one further right. He takes it as your Work ends, a card that would have stayed for next turn too. With no card left he takes nothing.",
    "He keeps every card he took while he stands. Fell him, by any means, and they are all in your hand as your next turn starts, beside that turn's whole draw.",
    "If he has lost his move he takes nothing that turn, and neither does he in the turn he comes in.",
  ],
  has: ({ holds = [] }, thing) => (holds.length === 0 ? null : `He has ${holds.map(thing).join(", ")}.`),
  counted: (x, { laid }) => {
    const left = rowPort(x.es).hand().filter((h) => !laid.some((l) => l.uid === h.uid));
    const best = left.reduce<(typeof left)[number] | null>((top, h) => (top === null || h.tier >= top.tier ? h : top), null);
    if (best === null) return;
    holdCard(x, best.uid);
    x.me.holds = [...(x.me.holds ?? []), best.uid];
  },
  falls: giveBack,
};
