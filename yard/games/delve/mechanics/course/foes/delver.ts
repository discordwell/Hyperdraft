// The Great Digger (2026-12-22): it Heaves and goes under the ground, where no hit finds it, and on its next turn it breaks
// out through the block it cracked: what stands there is thrown down, a stone is left there, and it strikes past walls.

import type { Foe, FoeCtx } from "./foe.ts";

const HEAVE = "Heave";
const BREAK_GROUND = "Break Ground";
/** The block it cracks first, from 0; each time after, the one to its right, and after the last block 1. */
const FIRST = 1;
/** The block it cracks as it next goes under. */
const next = ({ me, c, nth }: FoeCtx): number => Math.min(Number(me.own?.["next"] ?? FIRST + nth), c.len - 1);

const isUnder = ({ me }: Pick<FoeCtx, "me">): boolean => me.under === true;

export const delver: Foe = {
  // 2026-12-23, as asked: "when he comes up, at which block, and that the card on it works first".
  says: (_hard, _n, at) =>
    at === undefined ? "Every second turn it is under the ground, out of reach. On its next move it comes up through a block." : `It is under block ${at + 1}, out of reach. On its next move it comes up there, after your Work, so a card you lay there activates first.`,
  brief: (_hard, _n, at) =>
    at === undefined ? "Every second turn it is under the ground, out of reach, and then comes up through a block." : `Under block ${at + 1} it is out of reach; it comes up there after your Work, so a card you lay there activates first.`,
  more: [
    "It Heaves, then goes under. While it is under no hit reaches it, not even one on every foe: a hit meant for it goes to the next foe in the line, and with none there it is lost. Cracks still bite it.",
    "On its next turn the block it is under breaks open. It comes up there after your Work, so a card you lay on that block activates first, and it strikes past your walls. What stands there is thrown down to your discard pile, and a stone is left on the block.",
    "The first time it is block 2, the next time block 3, and so on, and after the last block it is block 1. A wall that is down there stays, and then no stone is left. What lies beside the blocks is safe.",
    "If it loses its move it stays as it is, up or under, and does that on its next turn.",
  ],
  seen: [BREAK_GROUND],
  readies: ({ me, c }) => {
    if (me.at !== undefined) me.at = Math.min(me.at, c.len - 1);
  },
  shows: (x) => (isUnder(x) ? BREAK_GROUND : HEAVE),
  line: (x, line) => (isUnder(x) ? line.filter((f) => f !== x.foe) : line),
  lets: (x, hit) => (isUnder(x) ? 0 : hit.amount),
  acts: (x) => {
    if (!isUnder(x)) return;
    const at = x.me.at!;
    x.sign("bursts", { block: at });
    const there = x.c.built.find((b) => !b.flat && b.at <= at && at < b.at + b.width);
    if (there !== undefined) x.throwDown(there.uid);
    x.stone(at);
  },
  after: (x) => {
    const { me, c } = x;
    if (isUnder(x)) {
      me.own = { next: (me.at! + 1) % c.len };
      delete me.at;
      delete me.under;
      return;
    }
    me.at = next(x);
    me.under = true;
    x.sign("cracks", { block: me.at });
  },
  works: (x, thing) => {
    const at = isUnder(x) ? x.me.at! : next(x);
    return thing.at <= at && at < thing.at + thing.width ? (isUnder(x) ? 1 : 2) : Infinity;
  },
};
