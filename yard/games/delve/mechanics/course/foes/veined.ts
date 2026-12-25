// The rocks of Bluesilver (2026-12-23): Fieldstones with the vein in them. One felled from the block it faces splits
// along the vein, and its ore is Wren's; felled from any other it falls to dust. The two were dead in two turns and
// nobody looked at the block they faced: the strongest row, laid every turn, lost 2 health to them where the best play lost 1.

import { emitAbout } from "../port.ts";
import { oreBeyondOf } from "../ops/dig.ts";
import type { Foe } from "./foe.ts";
import { ranOff } from "./foe.ts";
import { pebble } from "./pebble.ts";

/** The ore in each. */
export const VEIN = 3;

export const veined: Foe = {
  ...pebble,
  says: () => `Fell it from the block it faces, and the ${VEIN} ore in it are yours.`,
  more: [
    "The card or thing whose hit fells it has to lie on the block it faces, with any of its blocks. One hit on every foe from there counts.",
    "Felled from any other block, by Cracks or in the foes' turn, it falls to dust with its ore.",
    "The ore is beyond the seam's own, and makes no noise.",
  ],
  has: (me) => ((me.n ?? 0) === 0 ? null : pebble.brief!(false)),
  enters: (x) => {
    pebble.enters!(x);
    x.me.n = VEIN;
  },
  lets: ({ me }, hit) => {
    me.own = { by: hit.card, from: hit.block, to: hit.block + hit.width - 1 };
    return hit.amount;
  },
  // It stands yet, so what fells it is no hit of this one.
  landed: ({ me }) => void delete me.own,
  falls: (x) => {
    const { es, c, me, foe } = x;
    const { by = -1, from = -1, to = -1 } = (me.own ?? {}) as { by?: number; from?: number; to?: number };
    const n = me.n ?? 0;
    // One that drops down a hole (See You Downstairs, 2026-12-24) takes its ore with it, and has it in her next fight.
    if (n === 0 || ranOff(es)) return;
    if (es.enc.phase !== "player" || me.at === undefined || me.at < from || me.at > to) {
      x.sign("crumbles", { foe }, n);
      return;
    }
    x.sign("opens", { card: by }, n);
    c.loose += n;
    c.beyond = oreBeyondOf(c) + n;
    emitAbout(es, "packed", n, { foe });
  },
};
