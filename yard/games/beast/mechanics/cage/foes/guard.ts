// The Night Guard (2026-12-23): he has the cage's door in his hand, so bars first and scares after. He shuts it after
// each card that leaves anything in the cage, and with too few bars up whatever is in there walks out past him. Before
// that he cut 2 bars for each thing that ran in, 3 on Hard, and a player who scared first and built last lost none.

import type { Foe } from "./foe.ts";
import { IS_OUT, WORN_OUT } from "./words.ts";

export const guard: Foe = {
  says: () => "He shuts your cage's door the moment anything runs in: too few bars up, and it walks straight out.",
  more: [
    "He waits until your card is done, so the bars it puts up count, and everything it ran in is in there together.",
    "It's a door like any you shut in the middle of your turn, and the cell takes every bar. A prize doesn't stop him.",
    IS_OUT,
    "Your bars stay up when something walks out, and it's no burst.",
    WORN_OUT,
    "In the cage he shuts nothing, so once the last guard is in there, the door is yours again.",
  ],
  done: (x) => {
    const caged = x.kit.caged().map((th) => th.uid);
    // One asleep in a room of one hand has his hand on nothing.
    const sleeps = x.s.oneHand !== undefined && !x.s.oneHand.woken.includes(x.uid);
    if (x.inside || sleeps || caged.length === 0) return;
    const short = x.kit.short();
    if (short > 0) {
      for (const uid of caged) x.kit.getOut(uid, { foe: x.uid, kind: "walksOut", n: short });
      return;
    }
    x.sign("shutsDoor", { bars: x.s.bars });
    x.kit.door(caged, { held: false, mid: true });
  },
};
