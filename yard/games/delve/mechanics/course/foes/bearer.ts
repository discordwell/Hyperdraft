// The Shield-bearer (2026-12-22): half the course is under his shield, and nothing on it strikes any foe. The halves are
// those of the course as Wren's turn started; the middle block of an odd one is under the shield on either side.

import { rightOverLeft } from "../tally.ts";
import type { Foe, FoeCtx } from "./foe.ts";

/** The blocks of the right half of a course of `len`, or of the left, first and last. */
const half = (len: number, right: boolean): readonly [number, number] => (right ? [Math.floor(len / 2), len - 1] : [0, Math.ceil(len / 2) - 1]);

const onRight = ({ me }: FoeCtx): boolean => me.from !== 0;

function cover({ me, c }: FoeCtx, right: boolean): void {
  [me.from, me.to] = half(c.len, right);
  me.own = { len: c.len };
}

export const bearer: Foe = {
  says: () => "Nothing strikes from the half of your course his shield covers. He turns it to the half that hurt more.",
  more: [
    "His shield covers the right half of the course as the fight opens. A hit from a covered block is stopped, whichever foe it was for: it does no harm, strikes off no Guard, and gives the foe nothing that rides on the hit.",
    "The card has still fired. Its digging, Guard, walls and lights work as ever, and so do Cracks it leaves without a hit. Things beside the course are not covered.",
    "A card partly under the shield is under it. On a course of an odd length the middle block is under it on either side.",
    "After his move he turns the shield to the half that did more harm that Work, to any foe, by hits or by the Cracks it laid. If neither did more, or he has lost his move, it stays. It is gone when he falls.",
  ],
  enters: (x) => cover(x, true),
  readies: (x) => cover(x, onRight(x)),
  stops: (x, { card, block, width }) => {
    const { me } = x;
    if (block < 0 || block > me.to! || block + width <= me.from!) return false;
    // Said once a card, however many hits of it he stops.
    const said = `stopped${card}`;
    if (me.own?.[said] === undefined) {
      me.own = { ...me.own, [said]: 1 };
      x.sign("stops", { card }, 0);
    }
    return true;
  },
  counted: ({ me }, { tally }) => void (me.own = { ...me.own, right: rightOverLeft(tally, Number(me.own!["len"])) }),
  after: (x) => {
    const more = Number(x.me.own?.["right"] ?? 0);
    if (more === 0 || more > 0 === onRight(x)) return;
    const [block, to] = half(Number(x.me.own!["len"]), more > 0);
    cover(x, more > 0);
    x.sign("turns", { block, to });
  },
};
