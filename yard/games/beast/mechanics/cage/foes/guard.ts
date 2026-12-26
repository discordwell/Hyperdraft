// The Site Security (2026-12-23): he has the cage's door in his hand, so bars first and scares after. He shuts it after
// each card that leaves anything in the cage, and with too few bars up whatever is in there walks out past him. Before
// that he cut 2 bars for each thing that ran in, 3 on Hard, and a player who scared first and built last lost none.

import { ajarNow } from "../ops/build.ts";
import type { Foe } from "./foe.ts";
import { IS_OUT, WORN_OUT } from "./words.ts";

export const guard: Foe = {
  says: () => "He shuts your cage's door the moment anybody else runs in: too few bars up, and they walk straight out.",
  more: [
    "Nobody shuts it behind him when he runs in himself: that door is yours, at the end of your turn.",
    "He waits until your card is done, so the bars it puts up count, and everything it ran in is in there together.",
    "It's a door like any you shut in the middle of your turn, and the cell takes every bar. A prize doesn't stop him.",
    IS_OUT,
    "Your bars stay up when something walks out, and it's no burst.",
    WORN_OUT,
    "In the cage he shuts nothing, so once the last of them is in there, the door is yours again.",
  ],
  done: (x) => {
    const caged = x.kit.caged().map((th) => th.uid);
    // Nor with a foot in the door (2026-12-24).
    if (x.inside || caged.length === 0 || ajarNow(x.s)) return;
    const short = x.kit.short();
    if (short > 0) {
      for (const uid of caged) x.kit.getOut(uid, { foe: x.uid, kind: "walksOut", n: short });
      return;
    }
    x.sign("shutsDoor", { bars: x.s.bars });
    x.kit.door(caged, { held: false, mid: true });
  },
};
