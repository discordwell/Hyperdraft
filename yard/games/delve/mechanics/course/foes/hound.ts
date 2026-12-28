// The Stone Hound (2026-12-22): it stands over one block of the course and bites as the Work comes to it, laid on or
// not, unless it has fallen or lost its move by then. The bite is its whole move, so it makes none in the foes' turn.
// Then it runs a block nearer, so each turn it is left it bites before more of her row has fired, and past more of the
// walls that stood between them: over blocks 3 to 5 for good, three were felled in a turn and a half and cost nothing in
// 13 fights of 18, and a wall from turn one met every bite wherever it stood.
//
// Where one of the fight's own stands with a Miner, it goes in after him (2026-12-23, asked of Miner, Hound and Mender: "a
// question of whom to fell first and where to stand"): the turn he digs under her thickest wall it bites there too, and
// that wall meets neither. Until then nothing but his pick took health in that room from the strongest decks, on Hard. It
// bites harder there, so of the two it is the one to fell first where she cannot stand clear of them.

import type { Foe, FoeCtx } from "./foe.ts";
import { struckInWork } from "./foe.ts";
import { go, ready } from "./place.ts";

/** The blocks the fight's own Hounds stand over, in the line's order; one the noise brings takes the first of `BROUGHT` that is free. From 0. */
const FIRST: readonly number[] = [2, 3, 4];
const BROUGHT: readonly number[] = [1, 2, 3, 4, 5];

/** The move it opens on where a fight says so (content/act3/fights.ts `turnOne`), by name: it bites from the turn after. */
const GROWLS = "Growl";

/**
 * What a player knows of it over block 1 the turn before. Regression (a player on Hard, 2026-12-28): it stood over block 1, a Rampart, a Brace and a
 * Double Shift laid there changed nothing of a bite that felled her, and nothing on the page had said so while something could be done.
 */
export const NONE_BEFORE = "No card activates before block 1, so only a wall that stands there by then meets the bite.";

/** What its bite is more by from under a wall of hers, all its hits together. */
const FROM_UNDER = 12;

/**
 * The block a Miner digs in under a wall of hers this turn, and that wall; undefined while none does, or while another
 * Hound is over that block. He stands in front of it, so he has dug before it is asked.
 */
function holeOf({ c, me }: FoeCtx): { readonly at: number; readonly mines: number } | undefined {
  const all = Object.values(c.foes ?? {});
  for (const { ask, at, mines } of all)
    if (ask === "household" && at !== undefined && typeof mines === "number" && !all.some((m) => m !== me && m.ask === me.ask && m.at === at)) return { at, mines };
  return undefined;
}

export const hound: Foe = {
  says: () => "It bites as your Work comes to its block, past any wall right of it. Then it runs a block nearer.",
  brief: () => "It bites as your Work comes to its block, past any wall right of it, then runs a block nearer.",
  more: [
    "The first to stand has block 3, the next block 4, the next block 5. One the noise brings bites from your next Work, and takes the first block from 2 to 6 that no Hound has.",
    "In the foes' turn it runs one block nearer to you, and from block 1 back to the last. No two are over one block: the second takes the next one nearer. If it loses its move it stays.",
    "It bites just before that block activates, with a card on it or none. Your Guard so far meets the bite, then the walls standing on its block or left of it.",
    NONE_BEFORE,
    `In the King's Country, on the turn a King's Miner digs under a wall of yours, a Hound of the fight's own that stands with him goes in there too. It bites as the Work comes to that block, for ${FROM_UNDER} more, and that wall does not meet the bite. One the noise brings keeps to its own block.`,
    "The bite is its move for the turn. Felled or stilled before the Work comes to its block, it does not bite.",
    `Of two who open a fight together the second opens on ${GROWLS}, and bites from the next turn on.`,
  ],
  has: ({ mines }, thing) => (typeof mines === "number" ? `It has gone in under your ${thing(mines)}, which does not meet its bite, and bites for ${FROM_UNDER} more.` : null),
  seen: true,
  enters: (x) => {
    const taken = new Set(Object.values(x.c.foes ?? {}).flatMap((m) => (m.ask === x.me.ask && m.at !== undefined ? [m.at] : [])));
    const at = (x.written ? [...FIRST, ...BROUGHT] : BROUGHT).find((b) => b < x.c.len && !taken.has(b));
    // A sixth Hound has no block of its own, and bites in the foes' turn as any foe does.
    if (at !== undefined) x.me.at = at;
  },
  readies: (x) => {
    const { me } = x;
    delete me.mines;
    if (me.at === undefined) return;
    const hole = x.written ? holeOf(x) : undefined;
    if (hole !== undefined) Object.assign(me, hole);
    ready(x);
  },
  before: (x, at) => {
    if (at.block !== x.me.at || x.move === GROWLS) return;
    x.sign("bite", { block: at.block }, x.lands());
    const over = x.c.built.find((b) => b.uid === x.me.mines);
    if (over !== undefined) x.sign("past", { card: over.uid });
    x.make(undefined, x.c.built.flatMap((b) => (b.at > at.block || b === over ? [b.uid] : [])));
  },
  past: (x) => x.me.at !== undefined,
  acts: (x) => struckInWork(x) !== undefined,
  after: (x) => {
    if (x.me.at !== undefined) x.sign("nears", { block: go(x) });
  },
  blow: (x, as) => ({ amount: as.amount + (x.me.mines === undefined ? 0 : FROM_UNDER / as.times), times: as.times }),
};
