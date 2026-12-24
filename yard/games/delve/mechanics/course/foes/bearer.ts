// The Shield-bearer (2026-12-22): once he has set his shield, half the course is under it until his next move is made. As
// asked on 2026-12-22: "nothing under his shield does anything but dig (no hit, no Guard, no wall, no light); what stands
// there stays, and works again when he turns the shield." The Work, the counts and the walls keep to it by `covers`
// (foes/index.ts `shieldOver`, `shade`). The halves are those of the course as Wren's turn started; the middle block of an
// odd one is under the shield on either side.
// One Work in three is under it (asked for by his question, not his numbers: "is there a turn in which he can be hurt that
// she can see coming and get ready for?"). With the shield up from his first move to his fall, a course she had filled
// with things that stand did half its work for the whole fight and had no free block for a new card: the strongest player
// lost 31 health to him and 15 fights of 44, and with it down after his next move 22 and 4, the same hands and his hits larger.
// On Hard two in three are (2026-12-23, as asked: "make what each already is weigh more, no new rule"): he keeps it up
// through his Bash. The strongest player's decks felled him in three turns, one of them under the shield, for 7 health.

import { rightOverLeft } from "../tally.ts";
import type { Foe, FoeCtx } from "./foe.ts";

/** The blocks of the right half of a course of `len`, or of the left, first and last. */
const half = (len: number, right: boolean): readonly [number, number] => (right ? [Math.floor(len / 2), len - 1] : [0, Math.ceil(len / 2) - 1]);

const onRight = ({ me }: FoeCtx): boolean => me.from !== 0;

function cover({ me, c }: FoeCtx, right: boolean): void {
  [me.from, me.to] = half(c.len, right);
  me.own = { len: c.len };
}

/** The move that sets the shield; any other lowers it, but on Hard the Bash. */
const SETS = "Set the Shield";
const BASH = "Bash";

export const bearer: Foe = {
  says: (hard) => `${SETS} covers the half of your blocks that hurt more, until ${hard ? "his Shove" : "he moves again"}. Cards under it only dig.`,
  brief: (hard) => `${SETS} covers the half of your blocks that hurt more: cards under it only dig, until ${hard ? "his Shove" : "he moves again"}.`,
  more: [
    "He comes in without his shield up, so your first Work has every block. After that one Work in three is under it, the one before his Bash; on Hard two in three, since he keeps it up through his Bash and lowers it with his Shove. If neither half did more harm, he covers the right one.",
    "What counts is the harm the two halves did in the Work before he sets it, to any foe, by hits or by the Cracks they laid.",
    "A card laid under it does not activate, unless it digs there: then it digs, and does nothing else. A card that stands is not built.",
    "What stands there already stays, and does nothing while the shield is over it: it neither activates nor counts, a wall there takes no hit, and a light there is not lit. It works again once he lowers the shield. Things beside the blocks are not covered.",
    "A card partly under the shield is under it. With an odd number of blocks the middle one is under it on either side.",
    "If he loses his move, the shield stays as it is, up or down. It is gone when he falls.",
  ],
  has: ({ from, to }) => (from === undefined || to === undefined ? null : `His shield is over blocks ${from + 1} to ${to + 1}.`),
  enters: ({ me, c }) => void (me.own = { len: c.len }),
  readies: (x) => (x.me.from === undefined ? void (x.me.own = { len: x.c.len }) : cover(x, onRight(x))),
  covers: ({ from, to }) => (from === undefined || to === undefined ? null : [from, to]),
  counted: ({ me }, { tally }) => void (me.own = { ...me.own, right: rightOverLeft(tally, Number(me.own!["len"])) }),
  after: (x) => {
    const { from, to } = x.me;
    if (x.move === SETS) {
      const right = Number(x.me.own?.["right"] ?? 0) >= 0;
      const [block, last] = half(Number(x.me.own!["len"]), right);
      cover(x, right);
      if (block !== from) x.sign("turns", { block, to: last });
    } else if (from !== undefined && !(x.hard && x.move === BASH)) {
      delete x.me.from;
      delete x.me.to;
      x.sign("lowers", { block: from, to: to! });
    }
  },
};
