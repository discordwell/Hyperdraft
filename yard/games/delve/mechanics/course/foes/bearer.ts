// The Shield-bearer (2026-12-22): from his first move, Set the Shield, half the course is under his shield. As asked on 2026-12-22: "nothing under his shield
// does anything but dig (no hit, no Guard, no wall, no light); what stands there stays, and works again when he turns the
// shield." The Work, the counts and the walls keep to it by `covers` (foes/index.ts `shieldOver`, `shade`). The halves are
// those of the course as Wren's turn started; the middle block of an odd one is under the shield on either side.
// He comes in without it, so her first Work has the whole course: with the shield up from the start the strongest player
// lost 42 health to him, and 24 without, over the same seven decks.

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
  says: () => "Once he has moved, his shield covers half your course. Nothing under it does anything but dig. He turns it to the half that hurt more.",
  more: [
    "He comes in without his shield up, so your first Work has the whole course. He sets it at the end of his first move, over the half of the course that did more harm that Work, or over the right half if neither did.",
    "A card laid under it does not fire, unless it digs there: then it digs, and does nothing else. A card that stands is not built.",
    "What stands there already stays, and does nothing while the shield is over it: it neither fires nor counts, a wall there takes no hit, and a light there is not lit. It works again once he turns the shield away. Things beside the course are not covered.",
    "A card partly under the shield is under it. On a course of an odd length the middle block is under it on either side.",
    "After his move he turns the shield to the half that did more harm that Work, to any foe, by hits or by the Cracks it laid. If neither did more, or he has lost his move, it stays. It is gone when he falls.",
  ],
  has: ({ from, to }) => (from === undefined || to === undefined ? null : `His shield is over blocks ${from + 1} to ${to + 1}.`),
  enters: ({ me, c }) => void (me.own = { len: c.len }),
  readies: (x) => (x.me.from === undefined ? void (x.me.own = { len: x.c.len }) : cover(x, onRight(x))),
  covers: ({ from, to }) => (from === undefined || to === undefined ? null : [from, to]),
  counted: ({ me }, { tally }) => void (me.own = { ...me.own, right: rightOverLeft(tally, Number(me.own!["len"])) }),
  after: (x) => {
    const more = Number(x.me.own?.["right"] ?? 0);
    if (x.me.from !== undefined && (more === 0 || more > 0 === onRight(x))) return;
    const [block, to] = half(Number(x.me.own!["len"]), more >= 0);
    cover(x, more >= 0);
    x.sign("turns", { block, to });
  },
};
