// The Stone Hound (2026-12-22): it stands over one block of the course and bites as the Work comes to it, laid on or
// not, unless it has fallen or lost its move by then. The bite is its whole move, so it makes none in the foes' turn.
// Then it runs a block nearer, so each turn it is left it bites before more of her row has fired, and past more of the
// walls that stood between them: over blocks 3 to 5 for good, three were felled in a turn and a half and cost nothing in
// 13 fights of 18, and a wall from turn one met every bite wherever it stood.

import type { Foe, FoeCtx } from "./foe.ts";
import { go, ready } from "./place.ts";

/** The blocks the fight's own Hounds stand over, in the line's order; one the noise brings takes the first of `BROUGHT` that is free. From 0. */
const FIRST: readonly number[] = [2, 3, 4];
const BROUGHT: readonly number[] = [1, 2, 3, 4, 5];

/** The move it opens on where a fight says so (content/act3/fights.ts `turnOne`), by name: it bites from the turn after. */
const GROWLS = "Growl";

const bitten = (x: FoeCtx): boolean => x.me.own?.["bit"] === x.es.enc.turn;

export const hound: Foe = {
  says: () => "It bites as your Work comes to its block, past any wall right of it, unless it falls first. Then it runs a block nearer.",
  more: [
    "The first to stand has block 3, the next block 4, the next block 5. One the noise brings bites from your next Work, and takes the first block from 2 to 6 that no Hound has.",
    "In the foes' turn it runs one block nearer to you, and from block 1 back to the last. No two are over one block: the second takes the next one nearer. If it loses its move it stays.",
    "It bites just before that block fires, with a card on it or none. Your Guard so far meets the bite, then the walls standing on its block or left of it.",
    "The bite is its move for the turn. Felled or stilled before the Work comes to its block, it does not bite.",
    `Of two who open a fight together the second opens on ${GROWLS}, and bites from the next turn on.`,
  ],
  seen: true,
  enters: (x) => {
    const taken = new Set(Object.values(x.c.foes ?? {}).flatMap((m) => (m.ask === x.me.ask && m.at !== undefined ? [m.at] : [])));
    const at = (x.written ? [...FIRST, ...BROUGHT] : BROUGHT).find((b) => b < x.c.len && !taken.has(b));
    // A sixth Hound has no block of its own, and bites in the foes' turn as any foe does.
    if (at !== undefined) x.me.at = at;
  },
  readies: (x) => {
    if (x.me.at !== undefined) ready(x);
  },
  before: (x, at) => {
    if (at.block !== x.me.at || x.move === GROWLS) return;
    x.me.own = { bit: x.es.enc.turn, rise: x.rise };
    x.sign("bite", { block: at.block }, x.lands());
    x.make(undefined, x.c.built.flatMap((b) => (b.at > at.block ? [b.uid] : [])));
  },
  past: (x) => x.me.at !== undefined,
  acts: bitten,
  after: (x) => {
    if (x.me.at !== undefined) x.sign("nears", { block: go(x) });
  },
  // Its head goes on saying what it bit for, though Bay raised it as it bit.
  blow: (x, as) => (bitten(x) ? { amount: as.amount - (x.rise - Number(x.me.own!["rise"])), times: as.times } : null),
};
