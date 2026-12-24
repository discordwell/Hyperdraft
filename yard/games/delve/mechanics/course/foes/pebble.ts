// The Fieldstone (2026-12-22): each Roll comes down one marked block of the course. A wall there takes it, any other
// thing there is thrown down, and with nothing there it goes on past every wall to Wren.

import type { Foe } from "./foe.ts";

const ROLL = "Roll";

export const pebble: Foe = {
  says: () => "It rolls down the marked block. What stands there stops it; with nothing there, it hits you past your walls.",
  brief: () => "It rolls down the marked block past your walls; only what stands on that block stops it.",
  more: [
    "The first rock faces the last block, the next the block before it, and so on. After each Roll its mark moves one block nearer to Wren, and from block 1 back to the last.",
    "A wall on that block takes the whole Roll, even if it falls. Anything else that stands there is thrown down to the discard pile, and the Roll is over. The Roll meets your Guard only when it comes for you.",
    "Only what still stands after your Work stops it: a card that was just laid and activated is gone by then, and a wall that is down stops nothing.",
  ],
  seen: [ROLL],
  enters: ({ me, c, nth }) => void (me.at = c.len - 1 - (nth % c.len)),
  readies: ({ me, c }) => void (me.at = Math.min(me.at!, c.len - 1)),
  acts: (x) => {
    if (x.move !== ROLL) return;
    const { me, c } = x;
    const at = me.at!;
    me.at = at === 0 ? c.len - 1 : at - 1;
    const there = c.built.find((b) => !b.flat && b.at <= at && at < b.at + b.width);
    if (there === undefined) {
      x.sign("rolls", { block: at }, x.lands());
      return;
    }
    const wall = there.health > 0 && x.data(there.card).wall !== undefined;
    x.sign("rolls", { card: there.uid }, wall ? x.lands() : undefined);
    if (wall) x.strikeWall(there.uid);
    else x.throwDown(there.uid);
    return true;
  },
};
