// The Thaw (2026-12-22): each block Wren strikes it from freezes for her next turn. The strikes she makes now are paid for
// in the row after, so she strikes from few blocks, or saves up for one great turn.

import type { Foe } from "./foe.ts";
import { freeze } from "./frost.ts";

export const thaw: Foe = {
  says: () => "Every block that strikes it freezes for your next turn.",
  more: [
    "They freeze as its turn comes, and thaw as your next Work ends. A wide card freezes every block it lay on, and a hit that only takes its Guard counts.",
    "A block where something stands does not freeze, and the last free block never does: if every free block struck it, the leftmost stays open.",
    "Cracks freeze nothing, and neither do the blows of things that stand on your course. If it loses its turn, nothing freezes.",
  ],
  readies: ({ me }) => {
    delete me.own;
  },
  landed: ({ me }, { block, width, laid }) => {
    if (!laid || block < 0) return;
    const struck = new Set([...struckOf(me), ...Array.from({ length: width }, (_, i) => block + i)]);
    me.own = { struck: [...struck] };
  },
  acts: (x) => freeze(x, struckOf(x.me)),
};

/** The blocks a laid card has struck it from this Work. */
const struckOf = (me: { readonly own?: { readonly [key: string]: unknown } }): readonly number[] => (me.own?.["struck"] as readonly number[] | undefined) ?? [];
